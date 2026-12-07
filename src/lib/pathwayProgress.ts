/**
 * Learner self-check progress for the Foundation Pathway stage gates.
 * Kept in browser storage only (per-learner convenience); failures degrade silently.
 */
import { PATHWAY_STAGES, PROGRESSION_GATES, type StageId } from '../data/foundationPathway';

export type GateId = (typeof PROGRESSION_GATES)[number]['id'];
export type PathwayProgress = Partial<Record<StageId, GateId[]>>;

const STORAGE_KEY = 'gulf-stem:foundation-pathway:v1';
const VALID_GATES = new Set<string>(PROGRESSION_GATES.map((g) => g.id));
const VALID_STAGES = new Set<string>(PATHWAY_STAGES.map((s) => s.id));

export function sanitizeProgress(raw: unknown): PathwayProgress {
  const out: PathwayProgress = {};
  if (!raw || typeof raw !== 'object') return out;
  for (const [stage, gates] of Object.entries(raw as Record<string, unknown>)) {
    if (!VALID_STAGES.has(stage) || !Array.isArray(gates)) continue;
    const clean = [...new Set(gates.filter((g): g is GateId => typeof g === 'string' && VALID_GATES.has(g)))];
    if (clean.length) out[stage as StageId] = clean;
  }
  return out;
}

export function loadPathwayProgress(): PathwayProgress {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw ? sanitizeProgress(JSON.parse(raw)) : {};
  } catch {
    return {};
  }
}

export function savePathwayProgress(progress: PathwayProgress): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    /* storage unavailable (private mode, iframe) — keep in memory only */
  }
}

export function toggleGate(progress: PathwayProgress, stage: StageId, gate: GateId): PathwayProgress {
  const current = progress[stage] ?? [];
  const next = current.includes(gate) ? current.filter((g) => g !== gate) : [...current, gate];
  const updated: PathwayProgress = { ...progress };
  if (next.length) updated[stage] = next;
  else delete updated[stage];
  return updated;
}

export function isStagePassed(progress: PathwayProgress, stage: StageId): boolean {
  return (progress[stage]?.length ?? 0) === PROGRESSION_GATES.length;
}

/** A stage is open when every prerequisite stage has passed all three gates. S9 needs S6 and/or S8. */
export function isStageOpen(progress: PathwayProgress, stage: StageId): boolean {
  const def = PATHWAY_STAGES.find((s) => s.id === stage);
  if (!def || def.prerequisites.length === 0) return true;
  if (stage === 'S9') return def.prerequisites.some((p) => isStagePassed(progress, p));
  return def.prerequisites.every((p) => isStagePassed(progress, p));
}

export function pathwaySummary(progress: PathwayProgress): { passedStages: number; hoursCompleted: number } {
  let passedStages = 0;
  let hoursCompleted = 0;
  for (const s of PATHWAY_STAGES) {
    if (isStagePassed(progress, s.id)) {
      passedStages += 1;
      hoursCompleted += s.hours;
    }
  }
  return { passedStages, hoursCompleted };
}
