import test from 'node:test';
import assert from 'node:assert/strict';
import { createInitialStudioState } from '../data/seedState';
import {
  applyAddNotebook,
  applyDeleteNotebook,
  applyPredict,
  applyStage,
  applyToggleBookmark,
  applyToggleSecurity,
} from './studioReducer';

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
