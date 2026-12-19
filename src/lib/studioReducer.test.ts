import test from 'node:test';
import assert from 'node:assert/strict';
import { createInitialStudioState } from '../data/seedState';
import {
  applyAddNotebook,
  applyDeleteNotebook,
  applyModify,
  applyPredict,
  applyStage,
  applyToggleBookmark,
  applyToggleSecurity,
  applyTrackPrimmStage,
} from './studioReducer';
import { computeXp } from './xp';

const VALID_CORRIDOR_CODE = `
const int LDR_PIN = A0;
const int LED_PIN = 9;
const int DARK_THRESHOLD = 620;
const int MIN_PWM = 38;
void setup() { pinMode(LED_PIN, OUTPUT); Serial.begin(9600); }
void loop() {
  int lightRaw = analogRead(LDR_PIN);
  int pwmOut = MIN_PWM;
  if (lightRaw < DARK_THRESHOLD) {
    pwmOut = map(lightRaw, 0, DARK_THRESHOLD, 255, MIN_PWM);
    pwmOut = constrain(pwmOut, MIN_PWM, 255);
  }
  analogWrite(LED_PIN, pwmOut);
  Serial.println("MODE=NIGHTLIGHT");
}
`;

test('predict scores answers and does not mutate the previous state', () => {
  const s0 = createInitialStudioState();
  const before = JSON.stringify(s0);
  const r = applyPredict(s0, { q1: 'a', q2: 'b', q3: 'c' });
  assert.ok(r.ok);
  if (r.ok) {
    assert.equal(r.score, 2);
    assert.equal(r.state.primm.predictSubmitted, true);
  }
  assert.equal(JSON.stringify(s0), before);
  assert.equal(applyPredict(s0, { q1: 'z' }).ok, false);
});

test('stage gating: run requires predict first', () => {
  const s0 = createInitialStudioState();
  s0.primm.predictSubmitted = false;
  const r = applyStage(s0, { stage: 'run' });
  assert.equal(r.ok, false);
});

test('notebook validation, add and delete', () => {
  const s0 = createInitialStudioState();
  const bad = applyAddNotebook(s0, { title: 'x' });
  assert.equal(bad.ok, false);
  const good = applyAddNotebook(
    s0,
    {
      title: 'Soil sensor calibration',
      hypothesis: 'Wet soil lowers the ADC reading.',
      observations: 'DRY=560, WET=270, raw 415 gave 50%.',
      reflection: 'Two-point calibration beats raw/1023.',
      rubricScores: { circuit: 4, code: 3, testing: 3, reflection: 4 },
    },
    new Date('2026-12-06T10:00:00Z'),
  );
  assert.ok(good.ok);
  if (!good.ok) return;
  assert.equal(good.state.notebooks[0].id, good.entry.id);
  const del = applyDeleteNotebook(good.state, good.entry.id);
  assert.ok(del.ok);
  assert.equal(applyDeleteNotebook(good.state, 'nope').ok, false);
});

test('bookmark and OWASP toggles', () => {
  const s0 = createInitialStudioState();
  const b1 = applyToggleBookmark(s0, 'sig-flagship-irrigation');
  assert.ok(b1.ok && b1.state.bookmarkedProjectIds.includes('sig-flagship-irrigation'));
  assert.equal(applyToggleSecurity(s0, 'owasp-9').ok, false);
  const sec = applyToggleSecurity(s0, 'owasp-2');
  assert.ok(sec.ok);
});

test('applyModify with Insert Solution Pattern awards 0 Modify XP and keeps badge locked', () => {
  const s0 = createInitialStudioState();
  const xpBefore = computeXp(s0).xp;

  const shortcut = applyModify(s0, VALID_CORRIDOR_CODE, { usedSolutionShortcut: true });
  assert.ok(shortcut.ok && shortcut.validation.passed);
  if (!shortcut.ok) return;
  assert.equal(shortcut.state.primm.modifyPassed, true);
  assert.equal(shortcut.state.primm.modifyUsedSolutionShortcut, true);
  assert.equal(
    shortcut.state.badges.some((b) => b.id === 'serial_diagnostician' && b.earned),
    false,
  );
  assert.equal(computeXp(shortcut.state).xp, xpBefore);

  // Solving independently later earns full Modify XP + badge
  const clean = applyModify(shortcut.state, VALID_CORRIDOR_CODE, {
    usedSolutionShortcut: false,
  });
  assert.ok(clean.ok && clean.validation.passed);
  if (!clean.ok) return;
  assert.equal(clean.state.primm.modifyUsedSolutionShortcut, false);
  assert.equal(
    clean.state.badges.some((b) => b.id === 'serial_diagnostician' && b.earned),
    true,
  );
  assert.ok(computeXp(clean.state).xp > xpBefore);
});

test('applyTrackPrimmStage tracks Level 2 Rover & Level 3 ESP32 PRIMM and guards shortcut badges', () => {
  let st = createInitialStudioState();
  const baseXp = computeXp(st).xp;

  // Rover Modify via shortcut -> 0 Modify XP, actuator_control stays locked
  const rShort = applyTrackPrimmStage(st, {
    track: 'rover',
    stage: 'modify',
    usedSolutionShortcut: true,
  });
  assert.ok(rShort.ok);
  if (!rShort.ok) return;
  assert.equal(computeXp(rShort.state).xp, baseXp);
  assert.equal(
    rShort.state.badges.some((b) => b.id === 'actuator_control' && b.earned),
    false,
  );

  // ESP32 Predict + clean Modify -> awards XP & unlocks esp32_3v3_architect
  const ePred = applyTrackPrimmStage(st, { track: 'esp32', stage: 'predict', score: 3 });
  assert.ok(ePred.ok);
  if (ePred.ok) st = ePred.state;
  const eMod = applyTrackPrimmStage(st, {
    track: 'esp32',
    stage: 'modify',
    usedSolutionShortcut: false,
  });
  assert.ok(eMod.ok);
  if (!eMod.ok) return;
  assert.equal(
    eMod.state.badges.some((b) => b.id === 'esp32_3v3_architect' && b.earned),
    true,
  );
  assert.ok(computeXp(eMod.state).xp > baseXp);
});
