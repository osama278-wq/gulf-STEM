/**
 * Arab Gulf STEM Lab — pure studio-state reducer.
 * Shared by the Express server (file store) and the browser guest mode
 * (localStorage fallback) so both enforce identical PRIMM, rubric and
 * validation rules.
 */
import { calculateRubricTotal, validateModifiedLampCode } from './circuitSim';
import type {
  BilingualText,
  EncyclopediaRuleTag,
  ModifyValidationResult,
  NotebookEntry,
  PrimmStage,
  SafetyAlertEvent,
  StudioState,
  TeacherNotebookReview,
} from '../types';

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
  if (!Array.isArray(s.safetyAlerts)) s.safetyAlerts = [];
  if (typeof s.mentorTier3Count !== 'number' || !Number.isFinite(s.mentorTier3Count)) {
    s.mentorTier3Count = 0;
  }
  if (!Array.isArray(s.verifiedHardwareModules)) s.verifiedHardwareModules = [];
  if (!Array.isArray(s.wiringChecksPassed)) s.wiringChecksPassed = [];
  if (typeof s.primm.predictAttempts !== 'number') {
    s.primm.predictAttempts = s.primm.predictSubmitted ? 1 : 0;
  }
  if (typeof s.primm.predictFailedAttempts !== 'number') {
    s.primm.predictFailedAttempts = 0;
  }
  if (typeof s.primm.modifyUsedSolutionShortcut !== 'boolean') {
    s.primm.modifyUsedSolutionShortcut = false;
  }
  if (typeof s.primm.modifyFailedAttempts !== 'number') {
    s.primm.modifyFailedAttempts = 0;
  }
  if (!s.trackPrimm || typeof s.trackPrimm !== 'object') {
    s.trackPrimm = {};
  }
  if (
    Array.isArray(s.badges) &&
    !s.badges.some((b) => b.id === 'verified_real_silicon')
  ) {
    s.badges.push({
      id: 'verified_real_silicon',
      title: { en: 'Verified on Real Silicon', ar: 'موثّق على العتاد الحقيقي' },
      criteria: {
        en: 'Stream live WebSerial telemetry from a physical Arduino Uno or ESP32 crossing real sensor thresholds.',
        ar: 'بث قراءات WebSerial حية من لوحة Arduino Uno أو ESP32 فعلية تتجاوز عتبات المستشعر الحقيقية.',
      },
      level: 2,
      earned: (s.verifiedHardwareModules ?? []).length > 0,
    });
  }
  return s;
}

export function getCurrentPrimmStage(state: StudioState): PrimmStage | 'completed' {
  const p = state.primm;
  if (!p.predictSubmitted) return 'predict';
  if (!p.runCompleted) return 'run';
  if (!p.investigateCompleted) return 'investigate';
  if (!p.modifyPassed) return 'modify';
  if (!p.makeCompleted) return 'make';
  return 'completed';
}

export function applyPredict(
  prev: StudioState,
  answers: unknown,
  opts?: { strictPredictGate?: boolean },
): ReducerResult<{ score: number; total: number; gateBlocked?: boolean }> {
  if (!answers || typeof answers !== 'object') {
    return { ok: false, status: 400, error: 'Invalid answers payload.' };
  }
  const sanitized: Record<string, string> = {};
  const total = Object.keys(PREDICT_ANSWER_KEY).length;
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
  state.primm.predictAttempts = (state.primm.predictAttempts ?? 0) + 1;
  const failedAttempt = score < total;
  if (failedAttempt) {
    state.primm.predictFailedAttempts = (state.primm.predictFailedAttempts ?? 0) + 1;
  }
  state.primm.predictAnswers = sanitized;
  state.primm.predictScore = score;

  const gateBlocked = Boolean(opts?.strictPredictGate && score < total);
  if (!gateBlocked) {
    state.primm.predictSubmitted = true;
    if (firstTime) {
      boostSkills(state, { decomposition: 4, pattern_recognition: 5, data_representation: 5 });
    }
  }
  return { ok: true, state, score, total, gateBlocked };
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
  opts?: { usedSolutionShortcut?: boolean },
): ReducerResult<{ validation: ModifyValidationResult; usedSolutionShortcut: boolean }> {
  if (typeof code !== 'string' || code.trim().length < 20 || code.length > 8000) {
    return { ok: false, status: 400, error: 'Code must be between 20 and 8000 characters.' };
  }
  const validation = validateModifiedLampCode(code);
  const state = clone(prev);
  state.primm.modifyCode = code;
  const usedShortcut = Boolean(opts?.usedSolutionShortcut);
  const previouslyEarnedCleanly = Boolean(
    state.primm.modifyPassed && !state.primm.modifyUsedSolutionShortcut,
  );

  if (!validation.passed) {
    state.primm.modifyFailedAttempts = (state.primm.modifyFailedAttempts ?? 0) + 1;
    return { ok: true, state, validation, usedSolutionShortcut: usedShortcut };
  }

  state.primm.modifyPassed = true;
  if (usedShortcut && !previouslyEarnedCleanly) {
    // Allow inspection and progression to Make, but award 0 XP and do NOT unlock the badge.
    state.primm.modifyUsedSolutionShortcut = true;
  } else if (!usedShortcut) {
    state.primm.modifyUsedSolutionShortcut = false;
    if (!previouslyEarnedCleanly) {
      boostSkills(state, { algorithmic_thinking: 7, debugging: 8, calibration: 8, control_logic: 6 });
      unlockBadge(state, 'serial_diagnostician');
    }
  }
  return { ok: true, state, validation, usedSolutionShortcut: Boolean(state.primm.modifyUsedSolutionShortcut) };
}

export function applyTrackPrimmStage(
  prev: StudioState,
  payload: {
    track?: unknown;
    stage?: unknown;
    score?: unknown;
    usedSolutionShortcut?: unknown;
  },
  now = new Date(),
): ReducerResult {
  const track = payload.track;
  const stage = payload.stage;
  if (track !== 'rover' && track !== 'esp32') {
    return { ok: false, status: 400, error: 'Invalid PRIMM track.' };
  }
  if (stage !== 'predict' && stage !== 'modify' && stage !== 'make') {
    return { ok: false, status: 400, error: 'Invalid PRIMM track stage.' };
  }

  const state = clone(prev);
  if (!state.trackPrimm) state.trackPrimm = {};
  const current = state.trackPrimm[track] ?? {
    predictSubmitted: false,
    predictScore: 0,
    modifyPassed: false,
    modifyUsedSolutionShortcut: false,
    makeCompleted: false,
  };

  if (stage === 'predict') {
    const score = Number.isFinite(Number(payload.score))
      ? Math.max(0, Math.min(3, Math.round(Number(payload.score))))
      : 0;
    const firstTime = !current.predictSubmitted;
    current.predictSubmitted = true;
    current.predictScore = Math.max(current.predictScore, score);
    if (firstTime) {
      boostSkills(state, { decomposition: 3, pattern_recognition: 4 });
    }
  } else if (stage === 'modify') {
    const usedShortcut = Boolean(payload.usedSolutionShortcut);
    const previouslyClean = current.modifyPassed && !current.modifyUsedSolutionShortcut;
    current.modifyPassed = true;
    if (usedShortcut && !previouslyClean) {
      current.modifyUsedSolutionShortcut = true;
    } else if (!usedShortcut) {
      current.modifyUsedSolutionShortcut = false;
      if (!previouslyClean) {
        if (track === 'rover') {
          boostSkills(state, { control_logic: 6, hw_sw_interface: 6, debugging: 5 });
          unlockBadge(state, 'actuator_control', now);
        } else {
          boostSkills(state, { abstraction: 6, data_representation: 6, hw_sw_interface: 5 });
          unlockBadge(state, 'esp32_3v3_architect', now);
        }
      }
    }
  } else if (stage === 'make') {
    current.makeCompleted = true;
  }

  state.trackPrimm[track] = current;
  return { ok: true, state };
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

const VALID_RULE_TAGS = new Set<EncyclopediaRuleTag>([
  '5V_TTL',
  '3V3_ONLY',
  'ADC1_WIFI',
  'ISOLATED_POWER',
  'LAB_SAFETY',
]);

export function applyRecordSafetyAlert(
  prev: StudioState,
  payload: { ruleTag?: unknown; labModule?: unknown; summary?: unknown },
  now = new Date(),
): ReducerResult<{ alert: SafetyAlertEvent }> {
  const tag = payload.ruleTag as EncyclopediaRuleTag;
  if (!VALID_RULE_TAGS.has(tag)) {
    return { ok: false, status: 400, error: 'Invalid electrical safety rule tag.' };
  }
  const labModule =
    typeof payload.labModule === 'string' && payload.labModule.trim().length > 0
      ? payload.labModule.trim().slice(0, 48)
      : 'lab';
  const rawSummary = payload.summary as Partial<BilingualText> | undefined;
  const en = typeof rawSummary?.en === 'string' ? rawSummary.en.trim().slice(0, 260) : '';
  const ar = typeof rawSummary?.ar === 'string' ? rawSummary.ar.trim().slice(0, 260) : en;
  if (!en) {
    return { ok: false, status: 400, error: 'Safety alert summary is required.' };
  }
  const alert: SafetyAlertEvent = {
    id: `sa-${now.getTime()}-${Math.random().toString(36).slice(2, 6)}`,
    ruleTag: tag,
    labModule,
    summary: { en, ar: ar || en },
    createdAt: now.toISOString(),
  };
  const state = clone(prev);
  const prevAlerts = Array.isArray(state.safetyAlerts) ? state.safetyAlerts : [];
  state.safetyAlerts = [alert, ...prevAlerts].slice(0, 40);
  return { ok: true, state, alert };
}

export function applyRecordMentorEscalation(
  prev: StudioState,
  tier: unknown,
): ReducerResult<{ mentorTier3Count: number }> {
  const num = Number(tier);
  if (!Number.isInteger(num) || num < 1 || num > 3) {
    return { ok: false, status: 400, error: 'Invalid mentor tier.' };
  }
  const state = clone(prev);
  const current = typeof state.mentorTier3Count === 'number' ? state.mentorTier3Count : 0;
  if (num === 3) {
    state.mentorTier3Count = current + 1;
  }
  return { ok: true, state, mentorTier3Count: state.mentorTier3Count ?? current };
}

export function applyVerifyHardwareSilicon(
  prev: StudioState,
  moduleId: unknown,
  now = new Date(),
): ReducerResult<{ newlyVerified: boolean }> {
  if (typeof moduleId !== 'string' || !/^[a-z0-9_-]{2,48}$/i.test(moduleId)) {
    return { ok: false, status: 400, error: 'Invalid hardware module id.' };
  }
  const state = clone(prev);
  const list = Array.isArray(state.verifiedHardwareModules)
    ? [...state.verifiedHardwareModules]
    : [];
  const newlyVerified = !list.includes(moduleId);
  if (newlyVerified) {
    list.push(moduleId);
    state.verifiedHardwareModules = list;
    boostSkills(state, { hw_sw_interface: 8, calibration: 6, iterative_testing: 6 });
  }
  if (!state.badges.some((b) => b.id === 'verified_real_silicon')) {
    state.badges.push({
      id: 'verified_real_silicon',
      title: { en: 'Verified on Real Silicon', ar: 'موثّق على العتاد الحقيقي' },
      criteria: {
        en: 'Stream live WebSerial telemetry from a physical Arduino Uno or ESP32 crossing real sensor thresholds.',
        ar: 'بث قراءات WebSerial حية من لوحة Arduino Uno أو ESP32 فعلية تتجاوز عتبات المستشعر الحقيقية.',
      },
      level: 2,
      earned: false,
    });
  }
  unlockBadge(state, 'verified_real_silicon', now);
  return { ok: true, state, newlyVerified };
}

export function applyMarkWiringPassed(
  prev: StudioState,
  moduleId: unknown,
): ReducerResult<{ wiringChecksPassed: string[] }> {
  if (typeof moduleId !== 'string' || !/^[a-z0-9_-]{2,48}$/i.test(moduleId)) {
    return { ok: false, status: 400, error: 'Invalid lab module id.' };
  }
  const state = clone(prev);
  const passed = Array.isArray(state.wiringChecksPassed) ? [...state.wiringChecksPassed] : [];
  if (!passed.includes(moduleId)) {
    passed.push(moduleId);
    state.wiringChecksPassed = passed;
    boostSkills(state, { hw_sw_interface: 4, debugging: 3 });
  }
  return { ok: true, state, wiringChecksPassed: state.wiringChecksPassed ?? passed };
}

export function applyTeacherReviewNotebook(
  prev: StudioState,
  notebookId: unknown,
  payload: {
    teacherName?: unknown;
    feedbackEn?: unknown;
    feedbackAr?: unknown;
    confirmedScores?: unknown;
  },
  now = new Date(),
): ReducerResult<{ entry: NotebookEntry }> {
  if (typeof notebookId !== 'string' || !notebookId || notebookId.length > 64) {
    return { ok: false, status: 400, error: 'Invalid notebook id.' };
  }
  const target = prev.notebooks.find((n) => n.id === notebookId);
  if (!target) {
    return { ok: false, status: 404, error: 'Notebook not found.' };
  }
  const teacherName =
    typeof payload.teacherName === 'string' && payload.teacherName.trim().length >= 2
      ? payload.teacherName.trim().slice(0, 80)
      : 'Lab Supervisor';
  const feedbackEn =
    typeof payload.feedbackEn === 'string' ? payload.feedbackEn.trim().slice(0, 1000) : '';
  const feedbackAr =
    typeof payload.feedbackAr === 'string' ? payload.feedbackAr.trim().slice(0, 1000) : '';
  if (!feedbackEn && !feedbackAr) {
    return { ok: false, status: 400, error: 'Provide mentor feedback in English or Arabic.' };
  }

  const requiredCriteria = ['circuit', 'code', 'testing', 'reflection'];
  const rawScores =
    payload.confirmedScores && typeof payload.confirmedScores === 'object'
      ? (payload.confirmedScores as Record<string, unknown>)
      : target.rubricScores;
  const cleanScores: Record<string, 1 | 2 | 3 | 4> = {};
  for (const c of requiredCriteria) {
    const val = Number(rawScores[c] ?? target.rubricScores[c] ?? 3);
    if (!Number.isInteger(val) || val < 1 || val > 4) {
      return { ok: false, status: 400, error: `Invalid confirmed score for ${c}.` };
    }
    cleanScores[c] = val as 1 | 2 | 3 | 4;
  }
  const tally = calculateRubricTotal(cleanScores);
  const review: TeacherNotebookReview = {
    teacherName,
    feedbackEn: feedbackEn || feedbackAr,
    feedbackAr: feedbackAr || feedbackEn,
    confirmedScores: cleanScores,
    confirmedTotal: tally.total,
    reviewedAt: now.toISOString(),
  };

  const state = clone(prev);
  let updatedEntry: NotebookEntry | null = null;
  state.notebooks = state.notebooks.map((nb) => {
    if (nb.id !== notebookId) return nb;
    updatedEntry = { ...nb, teacherReview: review };
    return updatedEntry;
  });
  return { ok: true, state, entry: updatedEntry! };
}

/**
 * Merges offline/browser Guest Mode progress into an authenticated student's account
 * without losing higher progress, earned badges, notebooks, or hardware verifications.
 */
export function applyMergeGuestState(
  accountState: StudioState,
  guestRaw: unknown,
): ReducerResult<{ mergedNotebooks: number }> {
  const guest = normaliseState(guestRaw);
  if (!guest) {
    return { ok: false, status: 400, error: 'Invalid guest state payload.' };
  }
  const state = clone(accountState);

  // Merge PRIMM progress monotonically
  const gP = guest.primm;
  state.primm.predictSubmitted = state.primm.predictSubmitted || gP.predictSubmitted;
  state.primm.predictScore = Math.max(state.primm.predictScore, gP.predictScore);
  state.primm.predictAttempts = Math.max(
    state.primm.predictAttempts ?? 0,
    gP.predictAttempts ?? 0,
  );
  state.primm.predictFailedAttempts = Math.max(
    state.primm.predictFailedAttempts ?? 0,
    gP.predictFailedAttempts ?? 0,
  );
  if (Object.keys(gP.predictAnswers).length > Object.keys(state.primm.predictAnswers).length) {
    state.primm.predictAnswers = { ...gP.predictAnswers };
  }
  state.primm.runCompleted = state.primm.runCompleted || gP.runCompleted;
  state.primm.investigateVisitedIds = Array.from(
    new Set([...state.primm.investigateVisitedIds, ...gP.investigateVisitedIds]),
  );
  state.primm.investigateCompleted = state.primm.investigateCompleted || gP.investigateCompleted;
  if (gP.modifyPassed && (!state.primm.modifyPassed || (state.primm.modifyUsedSolutionShortcut && !gP.modifyUsedSolutionShortcut))) {
    state.primm.modifyPassed = true;
    state.primm.modifyCode = gP.modifyCode;
    state.primm.modifyUsedSolutionShortcut = Boolean(gP.modifyUsedSolutionShortcut);
  }
  state.primm.modifyFailedAttempts = Math.max(
    state.primm.modifyFailedAttempts ?? 0,
    gP.modifyFailedAttempts ?? 0,
  );
  state.primm.makeCompleted = state.primm.makeCompleted || gP.makeCompleted;

  // Merge Level 2 / Level 3 trackPrimm monotonically
  if (guest.trackPrimm) {
    if (!state.trackPrimm) state.trackPrimm = {};
    for (const key of ['rover', 'esp32'] as const) {
      const gRec = guest.trackPrimm[key];
      if (!gRec) continue;
      const aRec = state.trackPrimm[key];
      if (!aRec) {
        state.trackPrimm[key] = { ...gRec };
      } else {
        const cleanAccount = aRec.modifyPassed && !aRec.modifyUsedSolutionShortcut;
        const cleanGuest = gRec.modifyPassed && !gRec.modifyUsedSolutionShortcut;
        state.trackPrimm[key] = {
          predictSubmitted: aRec.predictSubmitted || gRec.predictSubmitted,
          predictScore: Math.max(aRec.predictScore, gRec.predictScore),
          modifyPassed: aRec.modifyPassed || gRec.modifyPassed,
          modifyUsedSolutionShortcut:
            cleanAccount || cleanGuest
              ? false
              : Boolean(aRec.modifyUsedSolutionShortcut || gRec.modifyUsedSolutionShortcut),
          makeCompleted: aRec.makeCompleted || gRec.makeCompleted,
        };
      }
    }
  }

  // Keep highest CT skill mastery
  const guestSkillMap = new Map(guest.ctSkills.map((sk) => [sk.id, sk.mastery]));
  state.ctSkills = state.ctSkills.map((sk) => ({
    ...sk,
    mastery: Math.max(sk.mastery, guestSkillMap.get(sk.id) ?? 0),
  }));

  // Union earned badges
  const guestBadgeMap = new Map(guest.badges.map((b) => [b.id, b]));
  state.badges = state.badges.map((b) => {
    const gb = guestBadgeMap.get(b.id);
    if (!b.earned && gb?.earned) {
      return { ...b, earned: true, earnedAt: gb.earnedAt ?? new Date().toISOString().slice(0, 10) };
    }
    return b;
  });

  // Deduplicate notebooks by id (ignore identical seed notebook)
  const existingIds = new Set(state.notebooks.map((n) => n.id));
  let mergedNotebooks = 0;
  for (const nb of guest.notebooks) {
    if (!existingIds.has(nb.id)) {
      state.notebooks.unshift(nb);
      existingIds.add(nb.id);
      mergedNotebooks += 1;
    }
  }
  state.notebooks = state.notebooks.slice(0, 30);

  state.bookmarkedProjectIds = Array.from(
    new Set([...state.bookmarkedProjectIds, ...guest.bookmarkedProjectIds]),
  );
  state.securityChecklistIds = Array.from(
    new Set([...(state.securityChecklistIds ?? []), ...(guest.securityChecklistIds ?? [])]),
  );
  state.verifiedHardwareModules = Array.from(
    new Set([...(state.verifiedHardwareModules ?? []), ...(guest.verifiedHardwareModules ?? [])]),
  );
  state.wiringChecksPassed = Array.from(
    new Set([...(state.wiringChecksPassed ?? []), ...(guest.wiringChecksPassed ?? [])]),
  );
  state.mentorTier3Count = Math.max(state.mentorTier3Count ?? 0, guest.mentorTier3Count ?? 0);

  const existingAlerts = new Set((state.safetyAlerts ?? []).map((a) => a.id));
  const mergedAlerts = [...(state.safetyAlerts ?? [])];
  for (const al of guest.safetyAlerts ?? []) {
    if (!existingAlerts.has(al.id)) {
      mergedAlerts.push(al);
      existingAlerts.add(al.id);
    }
  }
  state.safetyAlerts = mergedAlerts.slice(0, 40);

  return { ok: true, state, mergedNotebooks };
}
