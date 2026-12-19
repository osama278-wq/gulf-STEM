import type { BilingualText, StudioState, TrackGateStatus } from '../types';

export type AcademyTrackId =
  | 'track-1-physics'
  | 'track-2-robotics'
  | 'track-3-esp32-iot'
  | 'track-4-gulf-capstones';

export interface TrackGateInfo {
  trackId: AcademyTrackId;
  unlocked: boolean;
  completed: boolean;
  status: TrackGateStatus;
  prerequisiteTrackId?: AcademyTrackId;
  requirementHint: BilingualText;
}

export function hasStudentAuthoredNotebook(state: StudioState): boolean {
  return state.notebooks.some((n) => n.id !== 'nb-seed-1');
}

/**
 * Pure mastery-gating evaluation for the 4 Learning Tracks.
 * Ensures the seed notebook (`nb-seed-1`) never falsely unlocks Track 4,
 * and marks the learner's immediate next frontier as `recommended_next`.
 */
export function computeTrackGates(state: StudioState): Record<AcademyTrackId, TrackGateInfo> {
  const wiring = state.wiringChecksPassed ?? [];
  const owaspCount = (state.securityChecklistIds ?? []).length;
  const roverPrimm = state.trackPrimm?.rover;
  const esp32Primm = state.trackPrimm?.esp32;

  const t1Unlocked = true;
  const t1Completed = Boolean(state.primm.predictSubmitted && state.primm.runCompleted);

  const t2Unlocked = t1Completed;
  const t2Completed = Boolean(
    roverPrimm?.modifyPassed ||
      wiring.includes('rover') ||
      (state.primm.modifyPassed && !state.primm.modifyUsedSolutionShortcut),
  );

  const t3Unlocked = Boolean(
    t2Unlocked &&
      (state.primm.modifyPassed ||
        wiring.includes('rover') ||
        wiring.includes('esp32_mqtt') ||
        roverPrimm?.predictSubmitted),
  );
  const t3Completed = Boolean(
    esp32Primm?.modifyPassed || (owaspCount >= 4 && wiring.includes('esp32_mqtt')),
  );

  const t4Unlocked = Boolean(
    owaspCount >= 4 && (state.primm.makeCompleted || hasStudentAuthoredNotebook(state)),
  );
  const t4Completed = Boolean(
    state.notebooks.some((n) => n.lessonId.startsWith('L4-')),
  );

  const raw: Array<{
    trackId: AcademyTrackId;
    unlocked: boolean;
    completed: boolean;
    prerequisiteTrackId?: AcademyTrackId;
    requirementHint: BilingualText;
  }> = [
    {
      trackId: 'track-1-physics',
      unlocked: t1Unlocked,
      completed: t1Completed,
      requirementHint: {
        en: 'Open entry — complete Level 1 Predict & Run to unlock Track 2.',
        ar: 'مفتوح للبدء — أكمل مرحلتي التوقّع والتشغيل في المستوى 1 لفتح المسار 2.',
      },
    },
    {
      trackId: 'track-2-robotics',
      unlocked: t2Unlocked,
      completed: t2Completed,
      prerequisiteTrackId: 'track-1-physics',
      requirementHint: {
        en: 'Complete Track 1 (Level 1) Predict & Run stages first.',
        ar: 'أكمل مرحلتي التوقّع والتشغيل في المسار 1 (المستوى 1) أولاً.',
      },
    },
    {
      trackId: 'track-3-esp32-iot',
      unlocked: t3Unlocked,
      completed: t3Completed,
      prerequisiteTrackId: 'track-2-robotics',
      requirementHint: {
        en: 'Finish Level 1 Modify, Level 2 Rover Predict, or the Pre-Run Wiring Check.',
        ar: 'أكمل تعديل المستوى 1 أو توقّع روبوت المستوى 2 أو فحص التوصيل المسبق.',
      },
    },
    {
      trackId: 'track-4-gulf-capstones',
      unlocked: t4Unlocked,
      completed: t4Completed,
      prerequisiteTrackId: 'track-3-esp32-iot',
      requirementHint: {
        en: 'Verify at least 4 OWASP IoT security items and save 1 Lab Notebook.',
        ar: 'تحقق من 4 بنود على الأقل في قائمة أمن OWASP IoT واحفظ دفتر مختبر واحد.',
      },
    },
  ];

  // Assign status: first unlocked & uncompleted track is `recommended_next`
  let assignedRecommended = false;
  const result = {} as Record<AcademyTrackId, TrackGateInfo>;

  for (const item of raw) {
    let status: TrackGateStatus;
    if (!item.unlocked) {
      status = 'prerequisite_pending';
    } else if (!item.completed && !assignedRecommended) {
      status = 'recommended_next';
      assignedRecommended = true;
    } else {
      status = 'unlocked';
    }
    result[item.trackId] = {
      ...item,
      status,
    };
  }

  return result;
}
