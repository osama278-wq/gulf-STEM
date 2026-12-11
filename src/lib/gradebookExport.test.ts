import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildCohortGradebookCsv,
  buildCohortGradebookHtml,
} from './gradebookExport.ts';
import type { CohortStudentSummary } from '../types.ts';

const SAMPLE_STUDENTS: CohortStudentSummary[] = [
  {
    userId: 'stu-1',
    displayName: 'Salim Al-Harthy',
    role: 'student',
    lastSeenAt: '2026-12-11T09:00:00Z',
    updatedAt: '2026-12-11T09:00:00Z',
    currentStage: 'predict',
    predictSubmitted: false,
    predictScore: 1,
    predictAttempts: 2,
    predictFailedAttempts: 2,
    stuckAtPredict: true,
    xp: 120,
    avgCtMastery: 67,
    safetyAlerts: [
      {
        id: 'sa-1',
        ruleTag: '3V3_ONLY',
        labModule: 'esp32_mqtt',
        summary: { en: '5V on ESP32 GPIO', ar: '5V على منفذ ESP32' },
        createdAt: '2026-12-11T09:00:00Z',
      },
    ],
    mentorTier3Count: 1,
    verifiedHardwareModules: [],
    notebooks: [
      {
        id: 'nb-1',
        lessonId: 'L1-02',
        title: 'Lamp Test',
        hypothesis: 'Darkness reduces A0 voltage.',
        observations: 'ADC=95, PWM=215',
        reflection: 'Added MIN_PWM=35, worked well.',
        rubricScores: { circuit: 4, code: 3, testing: 3, reflection: 4 },
        totalScore: 14,
        maxScore: 16,
        createdAt: '2026-12-11T09:00:00Z',
        teacherReview: {
          teacherName: 'Eng. Osama',
          feedbackEn: 'Good calibration, check 3.3V divider.',
          feedbackAr: 'معايرة جيدة، راجع مقسم الجهد 3.3V.',
          confirmedScores: { circuit: 4, code: 4, testing: 3, reflection: 4 },
          confirmedTotal: 15,
          reviewedAt: '2026-12-11T09:10:00Z',
        },
      },
    ],
  },
];

test('buildCohortGradebookCsv escapes commas, includes UTF-8 BOM, and exports rubric totals', () => {
  const csv = buildCohortGradebookCsv('OMAN-STEM-11A', 'Grade 11 Lab', SAMPLE_STUDENTS);
  assert.ok(csv.startsWith('\uFEFF'));
  assert.ok(csv.includes('Salim Al-Harthy'));
  assert.ok(csv.includes('14/16'));
  assert.ok(csv.includes('15/16'));
  assert.ok(csv.includes('"Good calibration, check 3.3V divider."'));
});

test('buildCohortGradebookHtml produces RTL Arabic and LTR English printable reports', () => {
  const arHtml = buildCohortGradebookHtml(
    'OMAN-STEM-11A',
    { en: 'Grade 11 Lab', ar: 'مختبر الصف 11' },
    SAMPLE_STUDENTS,
    'ar',
  );
  assert.ok(arHtml.includes('dir="rtl"'));
  assert.ok(arHtml.includes('مختبر الصف 11'));
  assert.ok(arHtml.includes('window.print()'));

  const enHtml = buildCohortGradebookHtml(
    'OMAN-STEM-11A',
    { en: 'Grade 11 Lab', ar: 'مختبر الصف 11' },
    SAMPLE_STUDENTS,
    'en',
  );
  assert.ok(enHtml.includes('dir="ltr"'));
  assert.ok(enHtml.includes('Salim Al-Harthy'));
});
