/**
 * Arab Gulf STEM Lab — client persistence with instant guest access.
 * Server mode: Express API (file store). Guest mode: the same pure reducer
 * runs in the browser and saves to localStorage, so students can keep
 * learning when the server is asleep, offline, or the app is hosted statically.
 */
import { createInitialStudioState } from '../data/seedState';
import { normaliseState, type ReducerResult } from './studioReducer';
import type { StudioState } from '../types';

export type StudioMode = 'server' | 'guest';

export const LOCAL_STATE_KEY = 'arab-gulf-stem-lab:studio-state:v1';

export function readLocalState(): StudioState | null {
  try {
    const raw = window.localStorage.getItem(LOCAL_STATE_KEY);
    return raw ? normaliseState(JSON.parse(raw)) : null;
  } catch {
    return null;
  }
}

export function writeLocalState(state: StudioState): void {
  try {
    window.localStorage.setItem(LOCAL_STATE_KEY, JSON.stringify(state));
  } catch {
    /* storage full or blocked (private mode) — keep in memory only */
  }
}

async function fetchWithTimeout(input: string, init?: RequestInit, ms = 6000): Promise<Response> {
  const ctrl = new AbortController();
  const id = window.setTimeout(() => ctrl.abort(), ms);
  try {
    return await fetch(input, { ...init, signal: ctrl.signal });
  } finally {
    window.clearTimeout(id);
  }
}

export async function loadStudioState(): Promise<{ state: StudioState; mode: StudioMode }> {
  try {
    const res = await fetchWithTimeout('/api/state');
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const state = normaliseState(await res.json());
    if (!state) throw new Error('Invalid state');
    writeLocalState(state);
    return { state, mode: 'server' };
  } catch {
    const state = readLocalState() ?? createInitialStudioState();
    writeLocalState(state);
    return { state, mode: 'guest' };
  }
}

export type OpOutcome<T> =
  | ({ ok: true; state: StudioState; mode: StudioMode } & T)
  | { ok: false; error: string; mode: StudioMode };

/**
 * Run one studio operation. Validation errors (4xx) from the server are returned as-is;
 * network failures and 5xx responses fall back to the local reducer and switch to guest mode.
 */
export async function performOp<T extends object>(
  mode: StudioMode,
  current: StudioState,
  request: { url: string; method?: string; body?: unknown },
  local: (state: StudioState) => ReducerResult<T>,
): Promise<OpOutcome<T>> {
  const runLocal = (): OpOutcome<T> => {
    const result = local(current);
    if (!result.ok) return { ok: false, error: result.error, mode: 'guest' };
    writeLocalState(result.state);
    const { ok: _ok, ...rest } = result;
    return { ok: true, ...(rest as T & { state: StudioState }), mode: 'guest' };
  };

  if (mode === 'guest') return runLocal();

  try {
    const res = await fetchWithTimeout(request.url, {
      method: request.method ?? 'POST',
      headers: request.body !== undefined ? { 'Content-Type': 'application/json' } : undefined,
      body: request.body !== undefined ? JSON.stringify(request.body) : undefined,
    });
    if (res.status >= 500) return runLocal();
    const data = (await res.json()) as { state?: StudioState; error?: string } & T;
    if (!res.ok || !data.state) return { ok: false, error: data.error ?? `HTTP ${res.status}`, mode };
    writeLocalState(data.state);
    return { ok: true, ...data, state: data.state, mode };
  } catch {
    return runLocal();
  }
}
