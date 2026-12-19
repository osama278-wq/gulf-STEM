/**
 * Curriculum Studio checks: hardware-tier gating, ESP32 3.3V pin safety,
 * standards coverage map and bill-of-materials roll-up.
 */
import { gradeBandFor } from '../data/k12Curriculum';
import {
  HARDWARE_TIER_ORDER,
  type CurriculumProject,
  type HardwareTier,
  type TwsStrand,
} from '../data/k12CurriculumTypes';
import type { BilingualText } from '../types';

export type IssueSeverity = 'error' | 'warning';

export interface CurriculumIssue {
  projectId: string;
  severity: IssueSeverity;
  code: 'tier_above_grade' | 'esp32_5v_input' | 'esp32_below_tier' | 'missing_simulation' | 'no_objectives';
  message: BilingualText;
}

const tierIndex = (tier: HardwareTier) => HARDWARE_TIER_ORDER.indexOf(tier);

/** Objective 3: a project may not use hardware above its grade band's tier. */
export function checkTier(project: CurriculumProject): CurriculumIssue[] {
  const band = gradeBandFor(project.grade);
  const issues: CurriculumIssue[] = [];
  if (!band) return issues;

  if (tierIndex(project.tier) > tierIndex(band.tier)) {
    issues.push({
      projectId: project.id,
      severity: 'warning',
      code: 'tier_above_grade',
      message: {
        en: `Uses ${project.tier}, above the Grade ${project.grade} tier (${band.tier}).`,
        ar: `يستخدم المستوى ${project.tier} وهو أعلى من مستوى الصف ${project.grade} (${band.tier}).`,
      },
    });
  }
  if (project.board === 'esp32_devkit' && tierIndex(project.tier) < tierIndex('T6_esp32_iot')) {
    issues.push({
      projectId: project.id,
      severity: 'warning',
      code: 'esp32_below_tier',
      message: {
        en: 'ESP32 boards are introduced from tier T6 (Grade 6). Use an Arduino Uno at this level.',
        ar: 'تُقدَّم لوحات ESP32 بدءاً من المستوى T6 (الصف السادس). استخدم Arduino Uno في هذا المستوى.',
      },
    });
  }
  return issues;
}

/** Objective 5: no unprotected 5V signal may enter a 3.3V ESP32 pin. */
export function checkPinSafety(project: CurriculumProject): CurriculumIssue[] {
  if (project.board !== 'esp32_devkit') return [];
  return project.pinMap
    .filter(
      (entry) =>
        (entry.direction === 'in' || entry.direction === 'bus') &&
        entry.signalVoltage === 5 &&
        !entry.protection,
    )
    .map((entry) => ({
      projectId: project.id,
      severity: 'error' as const,
      code: 'esp32_5v_input' as const,
      message: {
        en: `${entry.pin} receives a 5V signal from "${entry.connectsTo}". Add a voltage divider or level shifter.`,
        ar: `المنفذ ${entry.pin} يستقبل إشارة 5V من "${entry.connectsTo}". أضف مقسم جهد أو محوّل مستوى.`,
      },
    }));
}

/** Objective 4: simulate first from Grade 2 upward; objective 2: every project is aligned. */
export function checkDelivery(project: CurriculumProject): CurriculumIssue[] {
  const issues: CurriculumIssue[] = [];
  if (project.grade >= 2 && project.simulation.tool === 'none') {
    issues.push({
      projectId: project.id,
      severity: 'warning',
      code: 'missing_simulation',
      message: {
        en: 'Grades 2 and up should simulate in Tinkercad or Wokwi before building.',
        ar: 'يجب أن تبدأ الصفوف من الثاني فما فوق بالمحاكاة في Tinkercad أو Wokwi قبل البناء.',
      },
    });
  }
  if (!project.objectives.some((o) => o.codes.length > 0)) {
    issues.push({
      projectId: project.id,
      severity: 'error',
      code: 'no_objectives',
      message: {
        en: 'No curriculum objective codes are linked to this project.',
        ar: 'لا توجد رموز أهداف منهجية مرتبطة بهذا المشروع.',
      },
    });
  }
  return issues;
}

export function checkProject(project: CurriculumProject): CurriculumIssue[] {
  return [...checkTier(project), ...checkPinSafety(project), ...checkDelivery(project)];
}

export function checkLibrary(projects: CurriculumProject[]): CurriculumIssue[] {
  return projects.flatMap(checkProject);
}

// ---------------------------------------------------------------------------
// Coverage map (objective 2)
// ---------------------------------------------------------------------------

export interface CoverageRow {
  grade: number;
  unit: BilingualText;
  codes: string[];
  projectIds: string[];
}

/** Units and objective codes taught per grade, with the projects that teach them. */
export function buildCoverageMap(projects: CurriculumProject[]): CoverageRow[] {
  const rows = new Map<string, CoverageRow>();
  for (const project of projects) {
    for (const obj of project.objectives) {
      const key = `${project.grade}|${obj.framework}|${obj.unit.en}`;
      const row = rows.get(key) ?? { grade: project.grade, unit: obj.unit, codes: [], projectIds: [] };
      for (const code of obj.codes) if (!row.codes.includes(code)) row.codes.push(code);
      if (!row.projectIds.includes(project.id)) row.projectIds.push(project.id);
      rows.set(key, row);
    }
  }
  return [...rows.values()]
    .map((row) => ({ ...row, codes: [...row.codes].sort((a, c) => parseFloat(a) - parseFloat(c)) }))
    .sort((a, c) => a.grade - c.grade || a.unit.en.localeCompare(c.unit.en));
}

export function twsCoverage(projects: CurriculumProject[]): Record<TwsStrand, number> {
  const counts: Record<TwsStrand, number> = {
    models_representations: 0,
    enquiry_purpose_planning: 0,
    carrying_out_enquiry: 0,
    analysis_evaluation_conclusions: 0,
  };
  for (const p of projects) for (const s of p.twsStrands) counts[s] += 1;
  return counts;
}

// ---------------------------------------------------------------------------
// Bill of materials roll-up (budgeting)
// ---------------------------------------------------------------------------

export interface BomLine {
  name: string;
  qtyPerTeam: number;
  /** Total for the given number of teams. */
  total: number;
  projectIds: string[];
}

/**
 * Components needed for a set of projects. Projects in the same grade run in different
 * semesters, so kits are reused: per component we take the MAX per-team quantity across
 * projects, not the sum.
 */
export function buildBillOfMaterials(projects: CurriculumProject[], teams: number): BomLine[] {
  const lines = new Map<string, BomLine>();
  for (const p of projects) {
    for (const c of p.components) {
      const line = lines.get(c.name) ?? { name: c.name, qtyPerTeam: 0, total: 0, projectIds: [] };
      line.qtyPerTeam = Math.max(line.qtyPerTeam, c.qtyPerTeam);
      if (!line.projectIds.includes(p.id)) line.projectIds.push(p.id);
      lines.set(c.name, line);
    }
  }
  const safeTeams = Math.max(0, Math.floor(teams));
  return [...lines.values()]
    .map((line) => ({ ...line, total: line.qtyPerTeam * safeTeams }))
    .sort((a, c) => a.name.localeCompare(c.name));
}

export function totalLessonMinutes(project: CurriculumProject): number {
  return project.lessons.reduce((sum, l) => sum + l.minutes, 0);
}
