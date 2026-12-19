import test from 'node:test';
import assert from 'node:assert/strict';
import { createInitialStudioState } from '../data/seedState';
import {
  ESP32_MODIFY_SOLUTION_CODE,
  ESP32_MODIFY_STARTER_CODE,
  ROVER_MODIFY_SOLUTION_CODE,
  ROVER_MODIFY_STARTER_CODE,
  validateEsp32ModifyCode,
  validateRoverModifyCode,
} from '../data/track23PrimmData';
import {
  applyAddNotebook,
  applyPredict,
  applyStage,
  applyToggleSecurity,
  applyTrackPrimmStage,
} from './studioReducer';
import { computeTrackGates, hasStudentAuthoredNotebook } from './trackGating';
import { formatDraftTime, parseDraftPayload } from './useNotebookDraft';

test('computeTrackGates: fresh state marks Track 1 recommended_next and Tracks 2-4 prerequisite_pending (ignores nb-seed-1)', () => {
  const s0 = createInitialStudioState();
  // Seed state includes nb-seed-1, which must NOT count as student-authored
  assert.equal(hasStudentAuthoredNotebook(s0), false);

  const gates = computeTrackGates(s0);
  assert.equal(gates['track-1-physics'].status, 'recommended_next');
  assert.equal(gates['track-1-physics'].unlocked, true);
  assert.equal(gates['track-2-robotics'].status, 'prerequisite_pending');
  assert.equal(gates['track-2-robotics'].unlocked, false);
  assert.equal(gates['track-3-esp32-iot'].status, 'prerequisite_pending');
  assert.equal(gates['track-4-gulf-capstones'].status, 'prerequisite_pending');
});

test('computeTrackGates: sequential progression unlocks Tracks 2, 3, and 4 accurately', () => {
  let st = createInitialStudioState();

  // Complete Track 1 Predict & Run -> unlocks Track 2 as recommended_next
  const p = applyPredict(st, { q1: 'a', q2: 'b', q3: 'a' });
  assert.ok(p.ok);
  if (p.ok) st = p.state;
  const r = applyStage(st, { stage: 'run', complete: true });
  assert.ok(r.ok);
  if (r.ok) st = r.state;

  const gAfterT1 = computeTrackGates(st);
  assert.equal(gAfterT1['track-1-physics'].status, 'unlocked');
  assert.equal(gAfterT1['track-2-robotics'].status, 'recommended_next');
  assert.equal(gAfterT1['track-3-esp32-iot'].status, 'prerequisite_pending');
  assert.equal(gAfterT1['track-4-gulf-capstones'].status, 'prerequisite_pending');

  // Complete Level 2 Rover Predict -> unlocks Track 3
  const roverPred = applyTrackPrimmStage(st, { track: 'rover', stage: 'predict', score: 3 });
  assert.ok(roverPred.ok);
  if (roverPred.ok) st = roverPred.state;
  const gAfterRoverPred = computeTrackGates(st);
  assert.equal(gAfterRoverPred['track-3-esp32-iot'].unlocked, true);

  // Add 2 more OWASP checks (reaching 4 total) + save 1 real student notebook -> unlocks Track 4
  for (const id of ['owasp-2', 'owasp-3']) {
    const sec = applyToggleSecurity(st, id);
    if (sec.ok) st = sec.state;
  }
  const nb = applyAddNotebook(st, {
    lessonId: 'L3-01',
    title: 'ESP32 ADC1 Divider Verification',
    hypothesis: 'A 1k/2k divider shifts 5V ECHO cleanly to 3.33V on ESP32.',
    observations: 'Measured 3.32V on GPIO16 and stable ADC1 GPIO34 readings with Wi-Fi active.',
    reflection: 'Next step is migrating MQTT telemetry to TLS port 8883.',
    rubricScores: { circuit: 4, code: 4, testing: 3, reflection: 3 },
  });
  assert.ok(nb.ok);
  if (nb.ok) st = nb.state;

  assert.equal(hasStudentAuthoredNotebook(st), true);
  const gFinal = computeTrackGates(st);
  assert.equal(gFinal['track-4-gulf-capstones'].unlocked, true);
});

test('Level 2 and Level 3 PRIMM Modify validators fail starter code and pass solution code', () => {
  const roverStart = validateRoverModifyCode(ROVER_MODIFY_STARTER_CODE);
  assert.equal(roverStart.passed, false);
  const roverSol = validateRoverModifyCode(ROVER_MODIFY_SOLUTION_CODE);
  assert.equal(roverSol.passed, true);
  assert.equal(roverSol.rules.length, 4);

  const espStart = validateEsp32ModifyCode(ESP32_MODIFY_STARTER_CODE);
  assert.equal(espStart.passed, false);
  const espSol = validateEsp32ModifyCode(ESP32_MODIFY_SOLUTION_CODE);
  assert.equal(espSol.passed, true);
  assert.equal(espSol.rules.length, 4);
});

test('Notebook draft helpers format HH:MM timestamps and reject empty payloads', () => {
  const formatted = formatDraftTime('2026-12-19T14:05:00.000Z');
  assert.ok(formatted && /^\d{2}:\d{2}$/.test(formatted));
  assert.equal(formatDraftTime('not-a-date'), null);
  assert.equal(formatDraftTime(null), null);

  assert.equal(parseDraftPayload(null), null);
  assert.equal(parseDraftPayload('{"title":"   ","hypothesis":""}'), null);
  const parsed = parseDraftPayload(
    JSON.stringify({
      title: 'Corridor Lamp Nightlight',
      hypothesis: 'Lower lux raises R_LDR',
      observations: '',
      reflection: '',
      savedAtIso: '2026-12-19T09:15:00.000Z',
    }),
  );
  assert.ok(parsed);
  assert.equal(parsed?.title, 'Corridor Lamp Nightlight');
});
