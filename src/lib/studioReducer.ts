/**
 * Arab Gulf STEM Lab — pure studio-state reducer.
 * Shared by the Express server (file store) and the browser guest mode
 * (localStorage fallback) so both enforce identical PRIMM, rubric and
 * validation rules.
 */
import { calculateRubricTotal, validateModifiedLampCode } from './circuitSim';
import type { ModifyValidationResult, NotebookEntry, StudioState } from '../types';

export const PREDICT_ANSWER_KEY: Record<string, string> = {
  q1: 'a',
  q2: 'b',
  q3: 'a',
};

export type ReducerResult<T = object> =
  | ({ ok: true; state: StudioState } & T)
  | { ok: false; status: number; error: string };

const clone = (s: StudioState): StudioState => JSON.parse(JSON.stringify(s)) as StudioState;

export function boostSkills(state: StudioState, boosts: Record<string, number>): void {
  state.ctSkills = state.ctSkills.map((skill) => {
    const delta = boosts[skill.id];
    if (!delta) return skill;
    return { ...skill, mastery: Math.min(100, Math.max(0, skill.mastery + delta)) };
  });
}

export function unlockBadge(state: StudioState, badgeId: string, today = new Date()): void {
  const day = today.toISOString().slice(0, 10);
  state.badges = state.badges.map((badge) =>
    badge.id === badgeId && !badge.earned ? { ...badge, earned: true, earnedAt: day } : badge,
  );
}

export function normaliseState(parsed: unknown): StudioState | null {
  const s = parsed as StudioState | null;
  if (!s || !s.primm || !Array.isArray(s.ctSkills)) return null;
  if (!Array.isArray(s.securityChecklistIds)) s.securityChecklistIds = ['owasp-1', 'owasp-4'];
  if (!Array.isArray(s.bookmarkedProjectIds)) s.bookmarkedProjectIds = [];
  if (!Array.isArray(s.notebooks)) s.notebooks = [];
  return s;
}

export function applyPredict(
  prev: StudioState,
  answers: unknown,
): ReducerResult<{ score: number; total: number }> {
  if (!answers || typeof answers !== 'object') {
    return { ok: false, status: 400, error: 'Invalid answers payload.' };
  }
  const sanitized: Record<string, string> = {};
  for (const key of Object.keys(PREDICT_ANSWER_KEY)) {
    const val = (answers as Record<string, unknown>)[key];
    if (typeof val !== 'string' || !['a', 'b', 'c'].includes(val)) {
      return { ok: false, status: 400, error: `Missing or invalid answer for ${key}.` };
    }
    sanitized[key] = val;
  }
  let score = 0;
  for (const [qId, correctId] of Object.entries(PREDICT_ANSWER_KEY)) {
    if (sanitized[qId] === correctId) score += 1;
  }
  const state = clone(prev);
  const firstTime = !state.primm.predictSubmitted;
  state.primm.predictSubmitted = true;
  state.primm.predictAnswers = sanitized;
  state.primm.predictScore = score;
  if (firstTime) {
    boostSkills(state, { decomposition: 4, pattern_recognition: 5, data_representation: 5 });
  }
  return { ok: true, state, score, total: Object.keys(PREDICT_ANSWER_KEY).length };
}

export function applyStage(
  prev: StudioState,
  body: { stage?: unknown; hotspotId?: unknown; complete?: unknown },
): ReducerResult {
  const { stage, hotspotId } = body;
  if (stage !== 'run' && stage !== 'investigate') {
    return { ok: false, status: 400, error: 'Invalid stage.' };
  }
  if (!prev.primm.predictSubmitted) {
    return { ok: false, status: 400, error: 'Complete Predict stage first.' };
  }
  const state = clone(prev);
  if (stage === 'run' && !state.primm.runCompleted) {
    state.primm.runCompleted = true;
    boostSkills(state, { simulation: 8, hw_sw_interface: 6, calibration: 5 });
  }
  if (stage === 'investigate') {
    if (typeof hotspotId === 'string' && hotspotId.length <= 40) {
      if (!state.primm.investigateVisitedIds.includes(hotspotId)) {
        state.primm.investigateVisitedIds.push(hotspotId);
      }
    }
    if (body.complete === true || state.primm.investigateVisitedIds.length >= 3) {
      if (!state.primm.investigateCompleted) {
        state.primm.investigateCompleted = true;
        boostSkills(state, { abstraction: 7, modularity: 6, control_logic: 6 });
      }
    }
  }
  return { ok: true, state };
}

export function applyModify(
  prev: StudioState,
  code: unknown,
): ReducerResult<{ validation: ModifyValidationResult }> {
  if (typeof code !== 'string' || code.trim().length < 20 || code.length > 8000) {
    return { ok: false, status: 400, error: 'Code must be between 20 and 8000 characters.' };
  }
  const validation = validateModifiedLampCode(code);
  const state = clone(prev);
  state.primm.modifyCode = code;
  if (validation.passed && !state.primm.modifyPassed) {
    state.primm.modifyPassed = true;
    boostSkills(state, { algorithmic_thinking: 7, debugging: 8, calibration: 8, control_logic: 6 });
    unlockBadge(state, 'serial_diagnostician');
  } else if (validation.passed) {
    state.primm.modifyPassed = true;
  }
  return { ok: true, state, validation };
}

export function applyAddNotebook(
  prev: StudioState,
  body: Record<string, unknown> | null | undefined,
  now = new Date(),
): ReducerResult<{ entry: NotebookEntry }> {
  const { lessonId, title, hypothesis, observations, reflection, rubricScores } = body ?? {};
  const textOk = (v: unknown, min: number, max: number) =>
    typeof v === 'string' && v.trim().length >= min && v.trim().length <= max;

  if (!textOk(title, 4, 140)) return { ok: false, status: 400, error: 'Title must be between 4 and 140 characters.' };
  if (!textOk(hypothesis, 10, 1200)) return { ok: false, status: 400, error: 'Hypothesis must be at least 10 characters.' };
  if (!textOk(observations, 10, 1500)) return { ok: false, status: 400, error: 'Observations must be at least 10 characters.' };
  if (!textOk(reflection, 10, 1200)) return { ok: false, status: 400, error: 'Reflection must be at least 10 characters.' };

  const requiredCriteria = ['circuit', 'code', 'testing', 'reflection'];
  if (!rubricScores || typeof rubricScores !== 'object') {
    return { ok: false, status: 400, error: 'All 4 rubric criteria must be scored.' };
  }
  const cleanRubric: Record<string, 1 | 2 | 3 | 4> = {};
  for (const c of requiredCriteria) {
    const val = Number((rubricScores as Record<string, unknown>)[c]);
    if (!Number.isInteger(val) || val < 1 || val > 4) {
      return { ok: false, status: 400, error: `Invalid rubric score for ${c}.` };
    }
    cleanRubric[c] = val as 1 | 2 | 3 | 4;
  }

  const tally = calculateRubricTotal(cleanRubric);
  const entry: NotebookEntry = {
    id: `nb-${now.getTime()}`,
    lessonId: typeof lessonId === 'string' && lessonId.length <= 24 ? lessonId : 'L1-02',
    title: (title as string).trim(),
    hypothesis: (hypothesis as string).trim(),
    observations: (observations as string).trim(),
    reflection: (reflection as string).trim(),
    rubricScores: cleanRubric,
    totalScore: tally.total,
    maxScore: tally.max,
    createdAt: now.toISOString(),
  };

  const state = clone(prev);
  state.notebooks = [entry, ...state.notebooks].slice(0, 30);
  if (!state.primm.makeCompleted) {
    state.primm.makeCompleted = true;
    boostSkills(state, { iterative_testing: 12, decomposition: 6, simulation: 6, data_representation: 6 });
  }
  unlockBadge(state, 'adaptive_lighting_engineer', now);
  return { ok: true, state, entry };
}

export function applyDeleteNotebook(prev: StudioState, id: unknown): ReducerResult {
  if (typeof id !== 'string' || !id || id.length > 64) {
    return { ok: false, status: 400, error: 'Invalid notebook id.' };
  }
  if (!prev.notebooks.some((n) => n.id === id)) {
    return { ok: false, status: 404, error: 'Notebook not found.' };
  }
  const state = clone(prev);
  state.notebooks = state.notebooks.filter((n) => n.id !== id);
  return { ok: true, state };
}

export function applyToggleBookmark(prev: StudioState, id: unknown): ReducerResult {
  if (typeof id !== 'string' || !id || id.length > 64) {
    return { ok: false, status: 400, error: 'Invalid project id.' };
  }
  const state = clone(prev);
  state.bookmarkedProjectIds = state.bookmarkedProjectIds.includes(id)
    ? state.bookmarkedProjectIds.filter((p) => p !== id)
    : [...state.bookmarkedProjectIds, id];
  return { ok: true, state };
}

export function applyToggleSecurity(prev: StudioState, itemId: unknown): ReducerResult {
  if (typeof itemId !== 'string' || !/^owasp-[1-8]$/.test(itemId)) {
    return { ok: false, status: 400, error: 'Invalid security checklist item id.' };
  }
  const state = clone(prev);
  const ids = Array.isArray(state.securityChecklistIds) ? state.securityChecklistIds : [];
  state.securityChecklistIds = ids.includes(itemId) ? ids.filter((x) => x !== itemId) : [...ids, itemId];
  return { ok: true, state };
}
