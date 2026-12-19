import test from 'node:test';
import assert from 'node:assert/strict';
import {
  GRADE_BANDS,
  K12_PROJECTS,
  PJBL_STEPS,
  getProjectsForGrade,
  getRubric,
  gradeBandFor,
} from './k12Curriculum.ts';
import type { CurriculumProject } from './k12CurriculumTypes.ts';
import {
  buildBillOfMaterials,
  buildCoverageMap,
  checkLibrary,
  checkPinSafety,
  checkTier,
  twsCoverage,
} from '../lib/curriculumChecks.ts';

test('Seed library holds the 12 school projects: two per grade, one per semester, Grades 1–6', () => {
  assert.equal(K12_PROJECTS.length, 12);
  for (let grade = 1; grade <= 6; grade++) {
    const projects = getProjectsForGrade(grade);
    assert.equal(projects.length, 2, `Grade ${grade} must have 2 projects`);
    assert.deepEqual(projects.map((p) => p.semester), [1, 2]);
  }
  const seq = K12_PROJECTS.map((p) => p.sequenceNo).sort((a, b) => a - b);
  assert.deepEqual(seq, [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
  assert.equal(new Set(K12_PROJECTS.map((p) => p.id)).size, 12, 'project ids must be unique');
});

test('Every project is fully bilingual and follows the 4-step PjBL cycle', () => {
  for (const p of K12_PROJECTS) {
    for (const text of [p.title, p.drivingQuestion, p.stemConcepts]) {
      assert.ok(text.en.length > 3 && text.ar.length > 3, `${p.id} missing bilingual text`);
    }
    assert.deepEqual(
      p.lessons.map((l) => l.step),
      PJBL_STEPS.map((s) => s.step),
      `${p.id} must follow Launch → Simulate → Build → Reflect`,
    );
    for (const l of p.lessons) {
      assert.ok(l.studentTask.ar.length > 3 && l.teacherNotes.ar.length > 3);
      assert.ok(l.minutes > 0);
    }
    assert.ok(getRubric(p.rubricId), `${p.id} rubric ${p.rubricId} must exist`);
    assert.ok(p.safetyChecks.length >= 2, `${p.id} needs a safety checklist`);
  }
});

test('Seed library passes all tier, pin-safety and delivery checks', () => {
  assert.deepEqual(checkLibrary(K12_PROJECTS), []);
});

test('Hardware progression: Arduino Uno through Grade 5, ESP32 from Grade 6', () => {
  for (const p of K12_PROJECTS) {
    assert.equal(p.board, p.grade >= 6 ? 'esp32_devkit' : 'arduino_uno', p.id);
    assert.equal(p.tier, gradeBandFor(p.grade)?.tier, `${p.id} tier must match its grade band`);
  }
  assert.ok(GRADE_BANDS.some((band) => band.grades.includes(0)), 'KG band exists');
  assert.ok(GRADE_BANDS.some((band) => band.grades.includes(12)), 'Grade 12 band exists');
});

test('Tier check flags ESP32 Wi-Fi in Grade 2', () => {
  const wrong: CurriculumProject = { ...getProjectsForGrade(2)[0], tier: 'T6_esp32_iot', board: 'esp32_devkit' };
  const codes = checkTier(wrong).map((i) => i.code);
  assert.ok(codes.includes('tier_above_grade'));
});

test('Pin-safety check flags an unprotected 5V input on an ESP32 and accepts a divider', () => {
  const base = getProjectsForGrade(6)[0];
  const unsafe: CurriculumProject = {
    ...base,
    pinMap: [{ pin: 'GPIO35', connectsTo: 'HC-SR04 Echo', direction: 'in', signalVoltage: 5 }],
  };
  assert.equal(checkPinSafety(unsafe)[0]?.code, 'esp32_5v_input');
  const safe: CurriculumProject = {
    ...unsafe,
    pinMap: [{ ...unsafe.pinMap[0], protection: 'divider' }],
  };
  assert.deepEqual(checkPinSafety(safe), []);
});

test('Coverage map traces every unit and code to the project that teaches it', () => {
  const map = buildCoverageMap(K12_PROJECTS);
  const g3Magnetism = map.find((r) => r.grade === 3 && r.unit.en.includes('Magnetism'));
  assert.deepEqual(g3Magnetism?.codes, ['5.1', '5.2', '5.3']);
  assert.deepEqual(g3Magnetism?.projectIds, ['g3-s2-magnetic-gate']);
  const tws = twsCoverage(K12_PROJECTS);
  for (const count of Object.values(tws)) assert.equal(count, 12);
});

test('Bill of materials reuses kits across semesters and scales by team count', () => {
  const bom = buildBillOfMaterials(getProjectsForGrade(5), 6);
  const uno = bom.find((l) => l.name === 'Arduino Uno');
  assert.equal(uno?.qtyPerTeam, 1, 'one Uno per team serves both semesters');
  assert.equal(uno?.total, 6);
  assert.equal(uno?.projectIds.length, 2);
});

test('Content fixes from the curriculum review are applied', () => {
  const p3 = K12_PROJECTS.find((p) => p.sequenceNo === 3)!;
  assert.match(p3.drivingQuestion.en, /air/);
  const p10 = K12_PROJECTS.find((p) => p.sequenceNo === 10)!;
  assert.ok(p10.components.some((c) => c.name.includes('MQ-135')), 'P10 needs an air-quality sensor');
  const p12 = K12_PROJECTS.find((p) => p.sequenceNo === 12)!;
  assert.ok(p12.safetyChecks.some((s) => s.en.includes('Mains')), 'P12 must forbid mains wiring');
});
