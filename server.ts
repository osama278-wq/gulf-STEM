import 'dotenv/config';
import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer as createViteServer } from 'vite';
import { createInitialStudioState } from './src/data/seedState.ts';
import {
  calculateRubricTotal,
  validateModifiedLampCode,
} from './src/lib/circuitSim.ts';
import { validateMentorRequest } from './src/lib/hardwareBridge.ts';
import { generateMentorHint } from './src/server/mentorService.ts';
import type { NotebookEntry, StudioState } from './src/types.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DATA_DIR = path.resolve(__dirname, '.data');
const STORE_PATH = path.resolve(DATA_DIR, 'studio-store.json');

const PREDICT_ANSWER_KEY: Record<string, string> = {
  q1: 'a',
  q2: 'b',
  q3: 'a',
};

function ensureStore(): StudioState {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    if (!fs.existsSync(STORE_PATH)) {
      const seed = createInitialStudioState();
      writeStore(seed);
      return seed;
    }
    const raw = fs.readFileSync(STORE_PATH, 'utf8');
    const parsed = JSON.parse(raw) as StudioState;
    if (!parsed || !parsed.primm || !Array.isArray(parsed.ctSkills)) {
      const seed = createInitialStudioState();
      writeStore(seed);
      return seed;
    }
    if (!Array.isArray(parsed.securityChecklistIds)) {
      parsed.securityChecklistIds = ['owasp-1', 'owasp-4'];
    }
    return parsed;
  } catch {
    const seed = createInitialStudioState();
    writeStore(seed);
    return seed;
  }
}

function writeStore(state: StudioState): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  const tmpPath = `${STORE_PATH}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(state, null, 2), 'utf8');
  fs.renameSync(tmpPath, STORE_PATH);
}

function boostSkills(state: StudioState, boosts: Record<string, number>): void {
  state.ctSkills = state.ctSkills.map((skill) => {
    const delta = boosts[skill.id];
    if (!delta) return skill;
    return {
      ...skill,
      mastery: Math.min(100, Math.max(0, skill.mastery + delta)),
    };
  });
}

function unlockBadge(state: StudioState, badgeId: string): void {
  const today = new Date().toISOString().slice(0, 10);
  state.badges = state.badges.map((badge) =>
    badge.id === badgeId && !badge.earned
      ? { ...badge, earned: true, earnedAt: today }
      : badge,
  );
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: '100kb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  app.get('/api/state', (_req, res) => {
    const state = ensureStore();
    res.json(state);
  });

  app.post('/api/primm/predict', (req, res) => {
    const answers = req.body?.answers;
    if (!answers || typeof answers !== 'object') {
      res.status(400).json({ error: 'Invalid answers payload.' });
      return;
    }

    const sanitized: Record<string, string> = {};
    for (const key of Object.keys(PREDICT_ANSWER_KEY)) {
      const val = (answers as Record<string, unknown>)[key];
      if (typeof val !== 'string' || !['a', 'b', 'c'].includes(val)) {
        res.status(400).json({ error: `Missing or invalid answer for ${key}.` });
        return;
      }
      sanitized[key] = val;
    }

    let score = 0;
    for (const [qId, correctId] of Object.entries(PREDICT_ANSWER_KEY)) {
      if (sanitized[qId] === correctId) score += 1;
    }

    const state = ensureStore();
    const firstTime = !state.primm.predictSubmitted;
    state.primm.predictSubmitted = true;
    state.primm.predictAnswers = sanitized;
    state.primm.predictScore = score;

    if (firstTime) {
      boostSkills(state, {
        decomposition: 4,
        pattern_recognition: 5,
        data_representation: 5,
      });
    }

    writeStore(state);
    res.json({ state, score, total: Object.keys(PREDICT_ANSWER_KEY).length });
  });

  app.post('/api/primm/stage', (req, res) => {
    const stage = req.body?.stage;
    const hotspotId = req.body?.hotspotId;
    if (stage !== 'run' && stage !== 'investigate') {
      res.status(400).json({ error: 'Invalid stage.' });
      return;
    }

    const state = ensureStore();
    if (!state.primm.predictSubmitted) {
      res.status(400).json({ error: 'Complete Predict stage first.' });
      return;
    }

    if (stage === 'run') {
      if (!state.primm.runCompleted) {
        state.primm.runCompleted = true;
        boostSkills(state, {
          simulation: 8,
          hw_sw_interface: 6,
          calibration: 5,
        });
      }
    }

    if (stage === 'investigate') {
      if (typeof hotspotId === 'string' && hotspotId.length <= 40) {
        if (!state.primm.investigateVisitedIds.includes(hotspotId)) {
          state.primm.investigateVisitedIds.push(hotspotId);
        }
      }
      if (
        req.body?.complete === true ||
        state.primm.investigateVisitedIds.length >= 3
      ) {
        if (!state.primm.investigateCompleted) {
          state.primm.investigateCompleted = true;
          boostSkills(state, {
            abstraction: 7,
            modularity: 6,
            control_logic: 6,
          });
        }
      }
    }

    writeStore(state);
    res.json({ state });
  });

  app.post('/api/primm/modify', (req, res) => {
    const code = req.body?.code;
    if (typeof code !== 'string' || code.trim().length < 20 || code.length > 8000) {
      res.status(400).json({ error: 'Code must be between 20 and 8000 characters.' });
      return;
    }

    const validation = validateModifiedLampCode(code);
    const state = ensureStore();
    state.primm.modifyCode = code;

    if (validation.passed && !state.primm.modifyPassed) {
      state.primm.modifyPassed = true;
      boostSkills(state, {
        algorithmic_thinking: 7,
        debugging: 8,
        calibration: 8,
        control_logic: 6,
      });
      unlockBadge(state, 'serial_diagnostician');
    } else if (validation.passed) {
      state.primm.modifyPassed = true;
    }

    writeStore(state);
    res.json({ state, validation });
  });

  app.post('/api/notebooks', (req, res) => {
    const { lessonId, title, hypothesis, observations, reflection, rubricScores } =
      req.body ?? {};

    if (
      typeof title !== 'string' ||
      title.trim().length < 4 ||
      title.trim().length > 140
    ) {
      res.status(400).json({ error: 'Title must be between 4 and 140 characters.' });
      return;
    }
    if (
      typeof hypothesis !== 'string' ||
      hypothesis.trim().length < 10 ||
      hypothesis.trim().length > 1200
    ) {
      res.status(400).json({ error: 'Hypothesis must be at least 10 characters.' });
      return;
    }
    if (
      typeof observations !== 'string' ||
      observations.trim().length < 10 ||
      observations.trim().length > 1500
    ) {
      res.status(400).json({ error: 'Observations must be at least 10 characters.' });
      return;
    }
    if (
      typeof reflection !== 'string' ||
      reflection.trim().length < 10 ||
      reflection.trim().length > 1200
    ) {
      res.status(400).json({ error: 'Reflection must be at least 10 characters.' });
      return;
    }

    const requiredCriteria = ['circuit', 'code', 'testing', 'reflection'];
    const cleanRubric: Record<string, 1 | 2 | 3 | 4> = {};
    if (!rubricScores || typeof rubricScores !== 'object') {
      res.status(400).json({ error: 'All 4 rubric criteria must be scored.' });
      return;
    }
    for (const c of requiredCriteria) {
      const val = Number((rubricScores as Record<string, unknown>)[c]);
      if (!Number.isInteger(val) || val < 1 || val > 4) {
        res.status(400).json({ error: `Invalid rubric score for ${c}.` });
        return;
      }
      cleanRubric[c] = val as 1 | 2 | 3 | 4;
    }

    const tally = calculateRubricTotal(cleanRubric);
    const entry: NotebookEntry = {
      id: `nb-${Date.now()}`,
      lessonId: typeof lessonId === 'string' && lessonId.length <= 24 ? lessonId : 'L1-02',
      title: title.trim(),
      hypothesis: hypothesis.trim(),
      observations: observations.trim(),
      reflection: reflection.trim(),
      rubricScores: cleanRubric,
      totalScore: tally.total,
      maxScore: tally.max,
      createdAt: new Date().toISOString(),
    };

    const state = ensureStore();
    state.notebooks = [entry, ...state.notebooks].slice(0, 30);
    if (!state.primm.makeCompleted) {
      state.primm.makeCompleted = true;
      boostSkills(state, {
        iterative_testing: 12,
        decomposition: 6,
        simulation: 6,
        data_representation: 6,
      });
    }
    unlockBadge(state, 'adaptive_lighting_engineer');
    writeStore(state);

    res.status(201).json({ state, entry });
  });

  app.delete('/api/notebooks/:id', (req, res) => {
    const id = req.params.id;
    if (!id || id.length > 64) {
      res.status(400).json({ error: 'Invalid notebook id.' });
      return;
    }
    const state = ensureStore();
    const before = state.notebooks.length;
    state.notebooks = state.notebooks.filter((n) => n.id !== id);
    if (state.notebooks.length === before) {
      res.status(404).json({ error: 'Notebook not found.' });
      return;
    }
    writeStore(state);
    res.json({ state });
  });

  app.post('/api/projects/:id/bookmark', (req, res) => {
    const id = req.params.id;
    if (!id || id.length > 64) {
      res.status(400).json({ error: 'Invalid project id.' });
      return;
    }
    const state = ensureStore();
    if (state.bookmarkedProjectIds.includes(id)) {
      state.bookmarkedProjectIds = state.bookmarkedProjectIds.filter((p) => p !== id);
    } else {
      state.bookmarkedProjectIds.push(id);
    }
    writeStore(state);
    res.json({ state });
  });

  app.post('/api/security-checklist', (req, res) => {
    const itemId = req.body?.itemId;
    if (typeof itemId !== 'string' || !/^owasp-[1-8]$/.test(itemId)) {
      res.status(400).json({ error: 'Invalid security checklist item id.' });
      return;
    }
    const state = ensureStore();
    if (!Array.isArray(state.securityChecklistIds)) {
      state.securityChecklistIds = [];
    }
    if (state.securityChecklistIds.includes(itemId)) {
      state.securityChecklistIds = state.securityChecklistIds.filter((x) => x !== itemId);
    } else {
      state.securityChecklistIds.push(itemId);
    }
    writeStore(state);
    res.json({ state });
  });

  app.post('/api/mentor', async (req, res) => {
    const validated = validateMentorRequest(req.body);
    if (!validated.ok) {
      res.status(400).json({ error: validated.error, code: 'INVALID_REQUEST' });
      return;
    }

    try {
      const hint = await generateMentorHint(validated.data);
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

  app.post('/api/reset', (_req, res) => {
    const fresh = createInitialStudioState();
    writeStore(fresh);
    res.json({ state: fresh });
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
    console.log(`Gulf STEM Studio server running on http://localhost:${PORT}`);
  });
}

startServer();
