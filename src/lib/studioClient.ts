/**
 * Arab Gulf STEM Lab — client persistence with multi-user classroom accounts
 * and instant offline guest access.
 * Authenticated mode: Express SQLite API scoped to (userId, cohortId).
 * Guest mode: the same pure reducer runs in the browser and saves to localStorage,
 * with one-click "Sync Guest Progress to Class Account" on sign-in.
 */
import { createInitialStudioState } from '../data/seedState';
import { normaliseState, type ReducerResult } from './studioReducer';
import type {
  AuthSession,
  BilingualText,
  CohortSettings,
  CohortStudentSummary,
  NotebookEntry,
  StudioState,
} from '../types';

export type StudioMode = 'server' | 'guest';

export const LOCAL_STATE_KEY = 'arab-gulf-stem-lab:studio-state:v1';
export const LOCAL_GUEST_BACKUP_KEY = 'arab-gulf-stem-lab:guest-backup:v1';
export const AUTH_SESSION_KEY = 'arab-gulf-stem-lab:auth-session:v1';

export function createFreshGuestState(): StudioState {
  const fresh = createInitialStudioState();
  fresh.studentName = { en: 'Guest Explorer', ar: 'زائر المختبر' };
  return fresh;
}

export function resetGuestState(): StudioState {
  const fresh = createFreshGuestState();
  writeLocalState(fresh);
  writeGuestBackupState(fresh);
  return fresh;
}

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

export function readGuestBackupState(): StudioState | null {
  try {
    const raw = window.localStorage.getItem(LOCAL_GUEST_BACKUP_KEY);
    return raw ? normaliseState(JSON.parse(raw)) : null;
  } catch {
    return null;
  }
}

export function writeGuestBackupState(state: StudioState): void {
  try {
    window.localStorage.setItem(LOCAL_GUEST_BACKUP_KEY, JSON.stringify(state));
  } catch {
    /* ignore */
  }
}

export function clearGuestBackupState(): void {
  try {
    window.localStorage.removeItem(LOCAL_GUEST_BACKUP_KEY);
  } catch {
    /* ignore */
  }
}

export function readAuthSession(): AuthSession | null {
  try {
    const raw = window.localStorage.getItem(AUTH_SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<AuthSession>;
    if (!parsed.token || !parsed.userId || !parsed.cohortId || !parsed.role) return null;
    return parsed as AuthSession;
  } catch {
    return null;
  }
}

export function writeAuthSession(session: AuthSession | null): void {
  try {
    if (!session) {
      window.localStorage.removeItem(AUTH_SESSION_KEY);
    } else {
      window.localStorage.setItem(AUTH_SESSION_KEY, JSON.stringify(session));
    }
  } catch {
    /* ignore */
  }
}

export function hasUnsyncedGuestProgress(guest: StudioState | null): boolean {
  if (!guest) return false;
  return (
    guest.primm.predictSubmitted ||
    guest.primm.runCompleted ||
    guest.primm.investigateCompleted ||
    guest.primm.modifyPassed ||
    guest.primm.makeCompleted ||
    Boolean(guest.trackPrimm?.rover?.predictSubmitted) ||
    Boolean(guest.trackPrimm?.esp32?.predictSubmitted) ||
    guest.notebooks.some((n) => n.id !== 'nb-seed-1') ||
    (guest.verifiedHardwareModules ?? []).length > 0
  );
}

function authHeaders(token?: string | null, hasJsonBody = false): Record<string, string> {
  const headers: Record<string, string> = {};
  if (hasJsonBody) headers['Content-Type'] = 'application/json';
  const activeToken = token ?? readAuthSession()?.token;
  if (activeToken) headers['Authorization'] = `Bearer ${activeToken}`;
  return headers;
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

export async function loadStudioState(): Promise<{
  state: StudioState;
  mode: StudioMode;
  session: AuthSession | null;
  cohortSettings: CohortSettings | null;
}> {
  const storedSession = readAuthSession();
  if (storedSession) {
    try {
      const meRes = await fetchWithTimeout('/api/auth/me', {
        headers: authHeaders(storedSession.token),
      });
      if (meRes.ok) {
        const data = (await meRes.json()) as {
          session: AuthSession;
          state: StudioState;
          cohortSettings: CohortSettings;
        };
        const state = normaliseState(data.state);
        if (state) {
          writeAuthSession(data.session);
          writeLocalState(state);
          return {
            state,
            mode: 'server',
            session: data.session,
            cohortSettings: data.cohortSettings,
          };
        }
      } else if (meRes.status === 401) {
        writeAuthSession(null);
      }
    } catch {
      const fallback = readLocalState() ?? createFreshGuestState();
      writeLocalState(fallback);
      return { state: fallback, mode: 'guest', session: storedSession, cohortSettings: null };
    }
  }

  // Unsigned visitors run in an isolated browser-scoped Guest Mode (never overwriting shared server state).
  const guestState = readGuestBackupState() ?? readLocalState() ?? createFreshGuestState();
  // Ensure legacy cached default demo name does not masquerade as shared server profile
  if (guestState.studentName.en === 'Tariq Al-Mansoori') {
    guestState.studentName = { en: 'Guest Explorer', ar: 'زائر المختبر' };
  }
  writeLocalState(guestState);
  writeGuestBackupState(guestState);
  return { state: guestState, mode: 'guest', session: null, cohortSettings: null };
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
    if (!readAuthSession()) {
      writeGuestBackupState(result.state);
    }
    const { ok: _ok, ...rest } = result;
    return { ok: true, ...(rest as T & { state: StudioState }), mode: 'guest' };
  };

  if (mode === 'guest') return runLocal();

  try {
    const res = await fetchWithTimeout(request.url, {
      method: request.method ?? 'POST',
      headers: authHeaders(undefined, request.body !== undefined),
      body: request.body !== undefined ? JSON.stringify(request.body) : undefined,
    });
    if (res.status >= 500) return runLocal();
    const data = (await res.json()) as { state?: StudioState; error?: string } & T;
    if (!res.ok || !data.state) return { ok: false, error: data.error ?? `HTTP ${res.status}`, mode };
    writeLocalState(data.state);
    if (!readAuthSession()) {
      writeGuestBackupState(data.state);
    }
    return { ok: true, ...data, state: data.state, mode };
  } catch {
    return runLocal();
  }
}

export type AuthClientOutcome =
  | {
      ok: true;
      session: AuthSession;
      state: StudioState;
      cohortSettings: CohortSettings;
    }
  | { ok: false; error: string };

async function postAuth(url: string, body: unknown): Promise<AuthClientOutcome> {
  try {
    const res = await fetchWithTimeout(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    const data = (await res.json()) as {
      ok?: boolean;
      error?: string;
      session?: AuthSession;
      state?: StudioState;
      cohortSettings?: CohortSettings;
    };
    if (!res.ok || !data.session || !data.state || !data.cohortSettings) {
      return { ok: false, error: data.error ?? `HTTP ${res.status}` };
    }
    const norm = normaliseState(data.state) ?? data.state;
    writeAuthSession(data.session);
    writeLocalState(norm);
    return {
      ok: true,
      session: data.session,
      state: norm,
      cohortSettings: data.cohortSettings,
    };
  } catch {
    return { ok: false, error: 'Unable to reach lab server. Guest Mode remains active offline.' };
  }
}

export function joinAsStudent(displayName: string, joinCode: string): Promise<AuthClientOutcome> {
  return postAuth('/api/auth/student', { displayName, joinCode });
}

export function loginWithMagicToken(token: string): Promise<AuthClientOutcome> {
  return postAuth('/api/auth/token', { token });
}

export function loginAsTeacher(params: {
  displayName: string;
  accessCode: string;
  joinCode?: string;
  createCohort?: boolean;
  cohortNameEn?: string;
  cohortNameAr?: string;
}): Promise<AuthClientOutcome> {
  return postAuth('/api/auth/teacher', params);
}

export async function syncGuestProgressToAccount(
  guestState: StudioState,
): Promise<{ ok: true; state: StudioState; mergedNotebooks: number } | { ok: false; error: string }> {
  try {
    const res = await fetchWithTimeout('/api/auth/sync-guest', {
      method: 'POST',
      headers: authHeaders(undefined, true),
      body: JSON.stringify({ guestState }),
    });
    const data = (await res.json()) as {
      state?: StudioState;
      mergedNotebooks?: number;
      error?: string;
    };
    if (!res.ok || !data.state) {
      return { ok: false, error: data.error ?? `HTTP ${res.status}` };
    }
    const norm = normaliseState(data.state) ?? data.state;
    writeLocalState(norm);
    clearGuestBackupState();
    return { ok: true, state: norm, mergedNotebooks: data.mergedNotebooks ?? 0 };
  } catch {
    return { ok: false, error: 'Could not sync guest progress while offline.' };
  }
}

export interface SupervisorCohortPayload {
  cohort: {
    id: string;
    joinCode: string;
    name: BilingualText;
    settings: CohortSettings;
    createdAt: string;
  };
  students: CohortStudentSummary[];
}

export async function fetchSupervisorCohort(): Promise<
  { ok: true; data: SupervisorCohortPayload } | { ok: false; error: string }
> {
  try {
    const res = await fetchWithTimeout('/api/supervisor/cohort', {
      headers: authHeaders(),
    });
    const data = (await res.json()) as SupervisorCohortPayload & { error?: string };
    if (!res.ok || !data.cohort) {
      return { ok: false, error: data.error ?? `HTTP ${res.status}` };
    }
    return { ok: true, data };
  } catch {
    return { ok: false, error: 'Unable to load cohort dashboard from server.' };
  }
}

export async function updateSupervisorSettings(
  patch: Partial<CohortSettings>,
): Promise<{ ok: true; settings: CohortSettings } | { ok: false; error: string }> {
  try {
    const res = await fetchWithTimeout('/api/supervisor/settings', {
      method: 'PATCH',
      headers: authHeaders(undefined, true),
      body: JSON.stringify(patch),
    });
    const data = (await res.json()) as { settings?: CohortSettings; error?: string };
    if (!res.ok || !data.settings) {
      return { ok: false, error: data.error ?? `HTTP ${res.status}` };
    }
    return { ok: true, settings: data.settings };
  } catch {
    return { ok: false, error: 'Unable to update session pacing settings.' };
  }
}

export async function submitTeacherNotebookReview(
  studentUserId: string,
  notebookId: string,
  payload: {
    feedbackEn: string;
    feedbackAr: string;
    confirmedScores: Record<string, 1 | 2 | 3 | 4>;
  },
): Promise<{ ok: true; entry: NotebookEntry } | { ok: false; error: string }> {
  try {
    const res = await fetchWithTimeout(
      `/api/supervisor/students/${encodeURIComponent(studentUserId)}/notebooks/${encodeURIComponent(notebookId)}/review`,
      {
        method: 'POST',
        headers: authHeaders(undefined, true),
        body: JSON.stringify(payload),
      },
    );
    const data = (await res.json()) as { entry?: NotebookEntry; error?: string };
    if (!res.ok || !data.entry) {
      return { ok: false, error: data.error ?? `HTTP ${res.status}` };
    }
    return { ok: true, entry: data.entry };
  } catch {
    return { ok: false, error: 'Unable to save teacher notebook review.' };
  }
}

export async function resetCohortStudent(
  studentUserId: string,
): Promise<{ ok: true; userId: string; displayName?: string } | { ok: false; error: string }> {
  try {
    const res = await fetchWithTimeout(
      `/api/supervisor/students/${encodeURIComponent(studentUserId)}/reset`,
      {
        method: 'POST',
        headers: authHeaders(undefined, true),
      },
    );
    const data = (await res.json()) as { ok?: boolean; userId?: string; displayName?: string; error?: string };
    if (!res.ok || !data.ok) {
      return { ok: false, error: data.error ?? `HTTP ${res.status}` };
    }
    return { ok: true, userId: data.userId ?? studentUserId, displayName: data.displayName };
  } catch {
    return { ok: false, error: 'Unable to reset student progress on server.' };
  }
}
