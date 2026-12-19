import test from 'node:test';
import assert from 'node:assert/strict';
import { createInitialStudioState } from '../data/seedState.ts';
import {
  applyAddNotebook,
  applyMergeGuestState,
  applyPredict,
  applyRecordSafetyAlert,
  applyVerifyHardwareSilicon,
} from '../lib/studioReducer.ts';
import {
  ClassroomDb,
  DEFAULT_COHORT_CODE,
  DEFAULT_TEACHER_ACCESS_CODE,
} from './classroomDb.ts';

test('ClassroomDb isolates StudioState per student and cohort in SQLite', () => {
  const db = new ClassroomDb({ dbPath: ':memory:' });
  try {
    const health = db.healthCheck();
    assert.equal(health.ok, true);
    assert.ok(health.cohorts >= 1);

    const s1 = db.joinStudent({ displayName: 'Noor Al-Kindi', joinCode: DEFAULT_COHORT_CODE });
    const s2 = db.joinStudent({ displayName: 'Faisal Al-Zadjali', joinCode: DEFAULT_COHORT_CODE });
    assert.equal(s1.ok, true);
    assert.equal(s2.ok, true);
    if (!s1.ok || !s2.ok) return;

    assert.notEqual(s1.session.userId, s2.session.userId);
    assert.notEqual(s1.session.token, s2.session.token);

    // Mutate only student 1 state and verify student 2 stays untouched
    const pred = applyPredict(s1.state, { q1: 'a', q2: 'b', q3: 'a' });
    assert.ok(pred.ok);
    if (!pred.ok) return;
    db.saveUserState(s1.session.userId, s1.session.cohortId, pred.state);

    assert.equal(db.getUserState(s1.session.userId).primm.predictSubmitted, true);
    assert.equal(db.getUserState(s2.session.userId).primm.predictSubmitted, false);

    // Magic token login restores exact session
    const restored = db.loginWithMagicToken(s1.session.token);
    assert.ok(restored.ok);
    if (restored.ok) {
      assert.equal(restored.session.userId, s1.session.userId);
      assert.equal(restored.state.primm.predictSubmitted, true);
    }
  } finally {
    db.close();
  }
});

test('Teacher login creates isolated cohort, controls strict Predict gate, and reviews notebooks', () => {
  const db = new ClassroomDb({ dbPath: ':memory:' });
  try {
    const badAuth = db.loginTeacher({
      displayName: 'Teacher',
      accessCode: 'WRONG-CODE',
    });
    assert.equal(badAuth.ok, false);

    const teacher = db.loginTeacher({
      displayName: 'Eng. Osama Al-Sharif',
      accessCode: DEFAULT_TEACHER_ACCESS_CODE,
      createCohort: true,
      joinCode: 'SOHAR-12A',
      cohortNameEn: 'Grade 12 IoT Lab · Sohar',
      cohortNameAr: 'مختبر إنترنت الأشياء · صحار',
    });
    assert.ok(teacher.ok);
    if (!teacher.ok) return;
    assert.equal(teacher.session.role, 'teacher');
    assert.equal(teacher.session.cohortCode, 'SOHAR-12A');

    // Update pacing settings: enable strict Predict gate
    const settings = db.updateCohortSettings(teacher.session.cohortId, {
      assignedModule: 'esp32_mqtt',
      strictPredictGate: true,
    });
    assert.ok(settings);
    assert.equal(settings?.strictPredictGate, true);
    assert.equal(settings?.assignedModule, 'esp32_mqtt');

    // Student joins new cohort, fails Predict twice -> flagged as stuck
    const student = db.joinStudent({ displayName: 'Aisha Al-Siyabi', joinCode: 'SOHAR-12A' });
    assert.ok(student.ok);
    if (!student.ok) return;

    let st = student.state;
    const p1 = applyPredict(st, { q1: 'b', q2: 'b', q3: 'a' }, { strictPredictGate: true });
    assert.ok(p1.ok && p1.gateBlocked === true && p1.state.primm.predictSubmitted === false);
    if (p1.ok) st = p1.state;
    const p2 = applyPredict(st, { q1: 'c', q2: 'b', q3: 'a' }, { strictPredictGate: true });
    assert.ok(p2.ok && p2.state.primm.predictFailedAttempts === 2);
    if (p2.ok) st = p2.state;

    // Student submits notebook and triggers a safety alert
    const nb = applyAddNotebook(st, {
      lessonId: 'L3-01',
      title: 'ESP32 ADC1 Voltage Divider Test',
      hypothesis: 'Using 1k and 2k resistors limits 5V ECHO to 3.33V.',
      observations: 'Multimeter read 3.31V at GPIO19; ADC1 GPIO34 stable during Wi-Fi.',
      reflection: 'ADC2 failed during Wi-Fi so moving to GPIO34 fixed telemetry.',
      rubricScores: { circuit: 4, code: 3, testing: 4, reflection: 3 },
    });
    assert.ok(nb.ok);
    if (nb.ok) st = nb.state;

    const sa = applyRecordSafetyAlert(st, {
      ruleTag: '3V3_ONLY',
      labModule: 'esp32_mqtt',
      summary: { en: '5V applied to 3.3V GPIO', ar: 'جهد 5V على منفذ 3.3V' },
    });
    if (sa.ok) st = sa.state;
    db.saveUserState(student.session.userId, student.session.cohortId, st);

    const dash = db.getCohortDashboard(teacher.session.cohortId);
    assert.ok(dash);
    assert.equal(dash?.students.length, 1);
    assert.equal(dash?.students[0].stuckAtPredict, true);
    assert.equal(dash?.students[0].safetyAlerts.length, 1);

    // Teacher reviews notebook with bilingual feedback
    const nbId = dash!.students[0].notebooks[0].id;
    const review = db.reviewStudentNotebook(
      teacher.session.cohortId,
      student.session.userId,
      nbId,
      {
        teacherName: teacher.session.displayName,
        feedbackEn: 'Excellent divider math and ADC1 pin selection.',
        feedbackAr: 'حساب ممتاز لمقسم الجهد واختيار موفق لمنفذ ADC1.',
        confirmedScores: { circuit: 4, code: 4, testing: 4, reflection: 4 },
      },
    );
    assert.ok(review.ok);
    if (review.ok) {
      assert.equal(review.entry.teacherReview?.confirmedTotal, 16);
    }
  } finally {
    db.close();
  }
});

test('applyMergeGuestState syncs offline guest progress into class account without data loss', () => {
  const account = createInitialStudioState();
  let guest = createInitialStudioState();
  const p = applyPredict(guest, { q1: 'a', q2: 'b', q3: 'a' });
  assert.ok(p.ok);
  if (p.ok) guest = p.state;
  const nb = applyAddNotebook(guest, {
    lessonId: 'L1-02',
    title: 'Offline Corridor Lamp Test',
    hypothesis: 'Darkness increases LDR resistance and lowers A0 voltage.',
    observations: 'Measured 0.42V in darkness and PWM=230 on pin D9.',
    reflection: 'Adding MIN_PWM=35 kept safe corridor visibility.',
    rubricScores: { circuit: 4, code: 4, testing: 3, reflection: 4 },
  });
  assert.ok(nb.ok);
  if (nb.ok) guest = nb.state;
  const hw = applyVerifyHardwareSilicon(guest, 'lamp');
  assert.ok(hw.ok);
  if (hw.ok) guest = hw.state;

  const merged = applyMergeGuestState(account, guest);
  assert.ok(merged.ok);
  if (!merged.ok) return;
  assert.equal(merged.mergedNotebooks, 1);
  assert.equal(merged.state.primm.predictSubmitted, true);
  assert.ok(merged.state.verifiedHardwareModules?.includes('lamp'));
  assert.ok(merged.state.badges.some((b) => b.id === 'verified_real_silicon' && b.earned));
});

test('ClassroomDb.resetStudent resets progress strictly within the teacher cohort', () => {
  const db = new ClassroomDb({ dbPath: ':memory:' });
  try {
    const teacher = db.loginTeacher({
      displayName: 'Eng. Osama Al-Sharif',
      accessCode: DEFAULT_TEACHER_ACCESS_CODE,
      joinCode: DEFAULT_COHORT_CODE,
    });
    assert.ok(teacher.ok);
    if (!teacher.ok) return;

    const student = db.joinStudent({ displayName: 'Salim Al-Harthy', joinCode: DEFAULT_COHORT_CODE });
    assert.ok(student.ok);
    if (!student.ok) return;

    // Advance student state
    const pred = applyPredict(student.state, { q1: 'a', q2: 'b', q3: 'a' });
    assert.ok(pred.ok);
    if (pred.ok) {
      db.saveUserState(student.session.userId, student.session.cohortId, pred.state);
    }
    assert.equal(db.getUserState(student.session.userId).primm.predictSubmitted, true);

    // Cross-cohort reset must be rejected
    const wrongCohort = db.resetStudent('cohort-other', student.session.userId);
    assert.equal(wrongCohort.ok, false);

    // Valid cohort reset restores clean baseline while keeping display name
    const reset = db.resetStudent(teacher.session.cohortId, student.session.userId);
    assert.ok(reset.ok);
    if (!reset.ok) return;
    assert.equal(reset.state.primm.predictSubmitted, false);
    assert.equal(reset.state.studentName.en, 'Salim Al-Harthy');
    assert.equal(db.getUserState(student.session.userId).primm.predictSubmitted, false);
  } finally {
    db.close();
  }
});
