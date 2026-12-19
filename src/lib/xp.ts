/**
 * Arab Gulf STEM Lab — XP & milestone engine (spec §3.2: "XP milestones").
 * XP is derived from evidence already stored in StudioState, so it can never
 * drift from real progress and needs no extra persistence.
 */
import type { BilingualText, StudioState } from '../types';

export interface XpMilestone {
  xp: number;
  title: BilingualText;
}

export const XP_MILESTONES: XpMilestone[] = [
  { xp: 0, title: { en: 'Lab Explorer', ar: 'مستكشف المختبر' } },
  { xp: 250, title: { en: 'Circuit Apprentice', ar: 'متدرّب الدوائر' } },
  { xp: 600, title: { en: 'Robotics Builder', ar: 'باني الروبوتات' } },
  { xp: 1000, title: { en: 'IoT Engineer', ar: 'مهندس إنترنت الأشياء' } },
  { xp: 1500, title: { en: 'Gulf Innovator', ar: 'مبتكر الخليج' } },
];

export const XP_RULES = {
  predict: 50,
  predictPerCorrect: 10,
  run: 50,
  investigate: 75,
  modify: 100,
  make: 150,
  notebook: 40,
  notebookCap: 10,
  badge: 100,
  securityItem: 10,
  hardwareVerified: 100,
} as const;

export interface XpSummary {
  xp: number;
  milestoneIndex: number;
  current: XpMilestone;
  next: XpMilestone | null;
  progressPct: number;
  breakdown: Array<{ id: string; label: BilingualText; xp: number }>;
}

export function computeXp(state: StudioState): XpSummary {
  const p = state.primm;
  const notebooks = Math.min(state.notebooks.length, XP_RULES.notebookCap);
  const badges = state.badges.filter((b) => b.earned).length;
  const security = (state.securityChecklistIds ?? []).length;
  const hardwareVerified = (state.verifiedHardwareModules ?? []).length;

  const trackPrimmXp = (['rover', 'esp32'] as const).reduce((sum, key) => {
    const rec = state.trackPrimm?.[key];
    if (!rec) return sum;
    return (
      sum +
      (rec.predictSubmitted ? 40 + rec.predictScore * 10 : 0) +
      (rec.modifyPassed && !rec.modifyUsedSolutionShortcut ? 80 : 0)
    );
  }, 0);

  const breakdown = [
    {
      id: 'primm',
      label: { en: 'PRIMM stages', ar: 'مراحل PRIMM' },
      xp:
        (p.predictSubmitted ? XP_RULES.predict + p.predictScore * XP_RULES.predictPerCorrect : 0) +
        (p.runCompleted ? XP_RULES.run : 0) +
        (p.investigateCompleted ? XP_RULES.investigate : 0) +
        (p.modifyPassed && !p.modifyUsedSolutionShortcut ? XP_RULES.modify : 0) +
        (p.makeCompleted ? XP_RULES.make : 0) +
        trackPrimmXp,
    },
    { id: 'notebooks', label: { en: 'Lab notebooks', ar: 'دفاتر المختبر' }, xp: notebooks * XP_RULES.notebook },
    { id: 'badges', label: { en: 'Competence badges', ar: 'شارات الكفاءة' }, xp: badges * XP_RULES.badge },
    { id: 'security', label: { en: 'OWASP checklist', ar: 'قائمة OWASP' }, xp: security * XP_RULES.securityItem },
    ...(hardwareVerified > 0
      ? [
          {
            id: 'hardware',
            label: { en: 'Verified on Real Silicon', ar: 'موثّق على العتاد الحقيقي' },
            xp: hardwareVerified * XP_RULES.hardwareVerified,
          },
        ]
      : []),
  ];
  const xp = breakdown.reduce((sum, b) => sum + b.xp, 0);

  let milestoneIndex = 0;
  for (let i = 0; i < XP_MILESTONES.length; i++) if (xp >= XP_MILESTONES[i].xp) milestoneIndex = i;
  const current = XP_MILESTONES[milestoneIndex];
  const next = XP_MILESTONES[milestoneIndex + 1] ?? null;
  const progressPct = next
    ? Math.round(((xp - current.xp) / (next.xp - current.xp)) * 100)
    : 100;

  return { xp, milestoneIndex, current, next, progressPct, breakdown };
}
