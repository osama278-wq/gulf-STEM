import 'dotenv/config';
import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer as createViteServer } from 'vite';
import { createInitialStudioState } from './src/data/seedState.ts';
import { validateMentorRequest } from './src/lib/hardwareBridge.ts';
import {
  applyAddNotebook,
  applyDeleteNotebook,
  applyMarkWiringPassed,
  applyMergeGuestState,
  applyModify,
  applyPredict,
  applyRecordMentorEscalation,
  applyRecordSafetyAlert,
  applyStage,
  applyToggleBookmark,
  applyToggleSecurity,
  applyTrackPrimmStage,
  applyVerifyHardwareSilicon,
  type ReducerResult,
} from './src/lib/studioReducer.ts';
import { ClassroomDb, resolveDbPath } from './src/server/classroomDb.ts';
import { generateMentorHint } from './src/server/mentorService.ts';
import type { AuthSession, CohortSettings, StudioState } from './src/types.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const db = new ClassroomDb({ dbPath: resolveDbPath(__dirname) });

function extractToken(req: express.Request): string | null {
  const auth = req.headers.authorization;
  if (typeof auth === 'string' && auth.toLowerCase().startsWith('bearer ')) {
    const token = auth.slice(7).trim();
    if (token) return token;
  }
  const headerToken = req.headers['x-session-token'];
  if (typeof headerToken === 'string' && headerToken.trim()) {
    return headerToken.trim();
  }
  return null;
}

interface RequestContext {
  session: (AuthSession & { cohortSettings: CohortSettings }) | null;
  userId: string;
  cohortId: string;
  state: StudioState;
  cohortSettings: CohortSettings;
}

function resolveRequestContext(req: express.Request): RequestContext {
  const token = extractToken(req);
  const session = db.getSession(token);
  if (session) {
    return {
      session,
      userId: session.userId,
      cohortId: session.cohortId,
      state: db.getUserState(session.userId),
      cohortSettings: session.cohortSettings,
    };
  }
  const guest = db.getDefaultGuestContext();
  const defaultCohort = db.getCohortById(guest.cohortId);
  return {
    session: null,
    userId: guest.userId,
    cohortId: guest.cohortId,
    state: guest.state,
    cohortSettings: defaultCohort?.settings ?? {
      assignedModule: 'lamp',
      assignedProjectId: 'sig-flagship-irrigation',
      strictPredictGate: false,
    },
  };
}

/** Run a pure reducer against the authenticated SQLite user state and send the HTTP response. */
function commit<T extends object>(
  req: express.Request,
  res: express.Response,
  reducer: (ctx: RequestContext) => ReducerResult<T>,
  okStatus = 200,
): void {
  const ctx = resolveRequestContext(req);
  if (!ctx.session) {
    res.status(401).json({
      error: 'Guest Mode saves locally in your browser. Sign in with a class code to sync with the server.',
    });
    return;
  }
  const result = reducer(ctx);
  if (!result.ok) {
    res.status(result.status).json({ error: result.error });
    return;
  }
  db.saveUserState(ctx.userId, ctx.cohortId, result.state);
  const { ok: _ok, ...payload } = result;
  res.status(okStatus).json(payload);
}

function requireTeacher(
  req: express.Request,
  res: express.Response,
): (AuthSession & { cohortSettings: CohortSettings }) | null {
  const token = extractToken(req);
  const session = db.getSession(token);
  if (!session) {
    res.status(401).json({ error: 'Authentication required.' });
    return null;
  }
  if (session.role !== 'teacher') {
    res.status(403).json({ error: 'Teacher or Lab Supervisor role required.' });
    return null;
  }
  return session;
}

async function startServer() {
  const app = express();
  const PORT = Number(process.env.PORT) || 3000; // Render / Cloud Run inject PORT

  app.use(express.json({ limit: '150kb' }));

  app.get('/api/health', (_req, res) => {
    try {
      const dbHealth = db.healthCheck();
      res.json({
        ok: true,
        service: 'arab-gulf-stem-lab',
        database: {
          ok: dbHealth.ok,
          engine: 'node:sqlite',
          cohorts: dbHealth.cohorts,
          users: dbHealth.users,
        },
        mentor: {
          configured: Boolean(process.env.GEMINI_API_KEY?.trim()),
        },
        timestamp: new Date().toISOString(),
      });
    } catch (err) {
      res.status(503).json({
        ok: false,
        error: err instanceof Error ? err.message : 'Database health check failed',
      });
    }
  });

  // -------- Multi-User Classroom Auth & Cohort Endpoints --------
  app.post('/api/auth/student', (req, res) => {
    const result = db.joinStudent({
      displayName: req.body?.displayName,
      joinCode: req.body?.joinCode,
    });
    if (!result.ok) {
      res.status(result.status).json({ error: result.error });
      return;
    }
    res.json(result);
  });

  app.post('/api/auth/token', (req, res) => {
    const result = db.loginWithMagicToken(req.body?.token);
    if (!result.ok) {
      res.status(result.status).json({ error: result.error });
      return;
    }
    res.json(result);
  });

  app.post('/api/auth/teacher', (req, res) => {
    const result = db.loginTeacher({
      displayName: req.body?.displayName,
      accessCode: req.body?.accessCode,
      joinCode: req.body?.joinCode,
      createCohort: req.body?.createCohort,
      cohortNameEn: req.body?.cohortNameEn,
      cohortNameAr: req.body?.cohortNameAr,
    });
    if (!result.ok) {
      res.status(result.status).json({ error: result.error });
      return;
    }
    res.json(result);
  });

  app.get('/api/auth/me', (req, res) => {
    const token = extractToken(req);
    const session = db.getSession(token);
    if (!session) {
      res.status(401).json({ error: 'Not authenticated.' });
      return;
    }
    const { cohortSettings, ...authSession } = session;
    res.json({
      session: authSession,
      state: db.getUserState(session.userId),
      cohortSettings,
    });
  });

  app.post('/api/auth/sync-guest', (req, res) => {
    const token = extractToken(req);
    const session = db.getSession(token);
    if (!session) {
      res.status(401).json({ error: 'Sign in to a class account before syncing guest progress.' });
      return;
    }
    const current = db.getUserState(session.userId);
    const merged = applyMergeGuestState(current, req.body?.guestState);
    if (!merged.ok) {
      res.status(merged.status).json({ error: merged.error });
      return;
    }
    db.saveUserState(session.userId, session.cohortId, merged.state);
    res.json({ state: merged.state, mergedNotebooks: merged.mergedNotebooks });
  });

  // -------- Scoped Studio State Endpoints --------
  app.get('/api/state', (req, res) => {
    const ctx = resolveRequestContext(req);
    if (!ctx.session) {
      // Return a fresh, isolated read-only demo state so unsigned visitors never share mutable server state
      const freshGuest = createInitialStudioState();
      freshGuest.studentName = { en: 'Guest Explorer', ar: 'زائر المختبر' };
      res.json(freshGuest);
      return;
    }
    res.json(ctx.state);
  });

  app.post('/api/primm/predict', (req, res) => {
    commit(req, res, (ctx) =>
      applyPredict(ctx.state, req.body?.answers, {
        strictPredictGate: ctx.cohortSettings.strictPredictGate,
      }),
    );
  });

  app.post('/api/primm/stage', (req, res) => {
    commit(req, res, (ctx) => applyStage(ctx.state, req.body ?? {}));
  });

  app.post('/api/primm/modify', (req, res) => {
    commit(req, res, (ctx) =>
      applyModify(ctx.state, req.body?.code, {
        usedSolutionShortcut: Boolean(req.body?.usedSolutionShortcut),
      }),
    );
  });

  app.post('/api/primm/track', (req, res) => {
    commit(req, res, (ctx) => applyTrackPrimmStage(ctx.state, req.body ?? {}));
  });

  app.post('/api/notebooks', (req, res) => {
    commit(req, res, (ctx) => applyAddNotebook(ctx.state, req.body), 201);
  });

  app.delete('/api/notebooks/:id', (req, res) => {
    commit(req, res, (ctx) => applyDeleteNotebook(ctx.state, req.params.id));
  });

  app.post('/api/projects/:id/bookmark', (req, res) => {
    commit(req, res, (ctx) => applyToggleBookmark(ctx.state, req.params.id));
  });

  app.post('/api/security-checklist', (req, res) => {
    commit(req, res, (ctx) => applyToggleSecurity(ctx.state, req.body?.itemId));
  });

  app.post('/api/telemetry/safety-alert', (req, res) => {
    commit(req, res, (ctx) => applyRecordSafetyAlert(ctx.state, req.body ?? {}));
  });

  app.post('/api/telemetry/wiring-pass', (req, res) => {
    commit(req, res, (ctx) => applyMarkWiringPassed(ctx.state, req.body?.moduleId));
  });

  app.post('/api/telemetry/hardware-verify', (req, res) => {
    commit(req, res, (ctx) => applyVerifyHardwareSilicon(ctx.state, req.body?.moduleId));
  });

  app.post('/api/mentor', async (req, res) => {
    const validated = validateMentorRequest(req.body);
    if (!validated.ok) {
      res.status(400).json({ error: validated.error, code: 'INVALID_REQUEST' });
      return;
    }

    const ctx = resolveRequestContext(req);
    if (ctx.session && validated.data.tier === 3) {
      const esc = applyRecordMentorEscalation(ctx.state, 3);
      if (esc.ok) {
        db.saveUserState(ctx.userId, ctx.cohortId, esc.state);
      }
    }

    try {
      const hint = await generateMentorHint(validated.data);
      if (ctx.session && hint.tier === 1 && hint.safetyAlert) {
        const latest = db.getUserState(ctx.userId);
        const sa = applyRecordSafetyAlert(latest, {
          ruleTag: /adc2/i.test(hint.safetyAlert)
            ? 'ADC1_WIFI'
            : /3\.3v|3v3|5v/i.test(hint.safetyAlert)
            ? '3V3_ONLY'
            : 'LAB_SAFETY',
          labModule: validated.data.contextTitle.slice(0, 40),
          summary: { en: hint.safetyAlert, ar: hint.safetyAlert },
        });
        if (sa.ok) {
          db.saveUserState(ctx.userId, ctx.cohortId, sa.state);
        }
      }
      res.json(hint);
    } catch (err) {
      const typed = err as Error & { statusCode?: number; code?: string };
      const status =
        typeof typed.statusCode === 'number' &&
        typed.statusCode >= 400 &&
        typed.statusCode < 600
          ? typed.statusCode
          : 502;
      res.status(status).json({
        error: typed.message || 'AI Engineering Mentor request failed.',
        code: typed.code || 'UPSTREAM_ERROR',
      });
    }
  });

  app.post('/api/reset', (req, res) => {
    const ctx = resolveRequestContext(req);
    if (!ctx.session) {
      const freshGuest = createInitialStudioState();
      freshGuest.studentName = { en: 'Guest Explorer', ar: 'زائر المختبر' };
      res.json({ state: freshGuest });
      return;
    }
    const fresh = createInitialStudioState();
    fresh.studentName = { en: ctx.session.displayName, ar: ctx.session.displayName };
    db.saveUserState(ctx.userId, ctx.cohortId, fresh);
    res.json({ state: fresh });
  });

  // -------- Teacher / Lab Supervisor Endpoints --------
  app.get('/api/supervisor/cohort', (req, res) => {
    const teacher = requireTeacher(req, res);
    if (!teacher) return;
    const dashboard = db.getCohortDashboard(teacher.cohortId);
    if (!dashboard) {
      res.status(404).json({ error: 'Cohort not found.' });
      return;
    }
    res.json(dashboard);
  });

  app.patch('/api/supervisor/settings', (req, res) => {
    const teacher = requireTeacher(req, res);
    if (!teacher) return;
    const updated = db.updateCohortSettings(teacher.cohortId, {
      assignedModule: req.body?.assignedModule,
      assignedProjectId: req.body?.assignedProjectId,
      strictPredictGate: req.body?.strictPredictGate,
    });
    if (!updated) {
      res.status(404).json({ error: 'Cohort not found.' });
      return;
    }
    res.json({ settings: updated });
  });

  app.post('/api/supervisor/students/:userId/notebooks/:notebookId/review', (req, res) => {
    const teacher = requireTeacher(req, res);
    if (!teacher) return;
    const result = db.reviewStudentNotebook(
      teacher.cohortId,
      req.params.userId,
      req.params.notebookId,
      {
        teacherName: teacher.displayName,
        feedbackEn: req.body?.feedbackEn,
        feedbackAr: req.body?.feedbackAr,
        confirmedScores: req.body?.confirmedScores,
      },
    );
    if (!result.ok) {
      res.status(result.status).json({ error: result.error });
      return;
    }
    res.json({ entry: result.entry });
  });

  app.post('/api/supervisor/students/:userId/reset', (req, res) => {
    const teacher = requireTeacher(req, res);
    if (!teacher) return;
    const result = db.resetStudent(teacher.cohortId, req.params.userId);
    if (!result.ok) {
      res.status(result.status).json({ error: result.error });
      return;
    }
    res.json({ ok: true, userId: req.params.userId, displayName: result.displayName });
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Arab Gulf STEM Lab server running on http://localhost:${PORT}`);
  });
}

startServer();
