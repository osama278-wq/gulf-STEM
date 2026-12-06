import 'dotenv/config';
import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer as createViteServer } from 'vite';
import { createInitialStudioState } from './src/data/seedState.ts';
import { validateMentorRequest } from './src/lib/hardwareBridge.ts';
import {
  applyAddNotebook,
  applyDeleteNotebook,
  applyModify,
  applyPredict,
  applyStage,
  applyToggleBookmark,
  applyToggleSecurity,
  normaliseState,
  type ReducerResult,
} from './src/lib/studioReducer.ts';
import { generateMentorHint } from './src/server/mentorService.ts';
import type { StudioState } from './src/types.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DATA_DIR = path.resolve(__dirname, '.data');
const STORE_PATH = path.resolve(DATA_DIR, 'studio-store.json');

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
    const parsed = normaliseState(JSON.parse(fs.readFileSync(STORE_PATH, 'utf8')));
    if (!parsed) {
      const seed = createInitialStudioState();
      writeStore(seed);
      return seed;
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

/** Run a pure reducer against the file store and send the HTTP response. */
function commit<T extends object>(
  res: express.Response,
  result: ReducerResult<T>,
  okStatus = 200,
): void {
  if (!result.ok) {
    res.status(result.status).json({ error: result.error });
    return;
  }
  writeStore(result.state);
  const { ok: _ok, ...payload } = result;
  res.status(okStatus).json(payload);
}

async function startServer() {
  const app = express();
  const PORT = Number(process.env.PORT) || 3000; // Render / Cloud Run inject PORT

  app.use(express.json({ limit: '100kb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  app.get('/api/state', (_req, res) => {
    const state = ensureStore();
    res.json(state);
  });

  app.post('/api/primm/predict', (req, res) => {
    commit(res, applyPredict(ensureStore(), req.body?.answers));
  });

  app.post('/api/primm/stage', (req, res) => {
    commit(res, applyStage(ensureStore(), req.body ?? {}));
  });

  app.post('/api/primm/modify', (req, res) => {
    commit(res, applyModify(ensureStore(), req.body?.code));
  });

  app.post('/api/notebooks', (req, res) => {
    commit(res, applyAddNotebook(ensureStore(), req.body), 201);
  });

  app.delete('/api/notebooks/:id', (req, res) => {
    commit(res, applyDeleteNotebook(ensureStore(), req.params.id));
  });

  app.post('/api/projects/:id/bookmark', (req, res) => {
    commit(res, applyToggleBookmark(ensureStore(), req.params.id));
  });

  app.post('/api/security-checklist', (req, res) => {
    commit(res, applyToggleSecurity(ensureStore(), req.body?.itemId));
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
    console.log(`Arab Gulf STEM Lab server running on http://localhost:${PORT}`);
  });
}

startServer();
