import test from 'node:test';
import assert from 'node:assert/strict';
import { createInitialStudioState } from '../data/seedState';
import { translateError } from './errorTranslator';
import { computeXp, XP_MILESTONES } from './xp';

test('XP is derived from stored evidence and maps to milestones', () => {
  const s = createInitialStudioState();
  const base = computeXp(s);
  assert.ok(base.xp >= 0);
  s.primm.predictSubmitted = true;
  s.primm.predictScore = 3;
  s.primm.runCompleted = true;
  s.primm.investigateCompleted = true;
  s.primm.modifyPassed = true;
  s.primm.makeCompleted = true;
  const after = computeXp(s);
  assert.ok(after.xp > base.xp);
  assert.ok(after.milestoneIndex >= 1);
  assert.equal(XP_MILESTONES.length, 5);
  assert.ok(after.progressPct >= 0 && after.progressPct <= 100);
});

test('Error translator explains the spec examples bilingually', () => {
  const semi = translateError("sketch.ino:24:3: error: expected ';' before '}' token");
  assert.equal(semi[0].id, 'missing-semicolon');
  assert.equal(semi[0].line, 24);
  assert.ok(semi[0].meaning.ar.length > 20);
  assert.equal(translateError('Brownout detector was triggered')[0].id, 'brownout');
  assert.equal(translateError("'dht' was not declared in this scope")[0].token, 'dht');
  assert.equal(translateError('A fatal error occurred: Failed to connect to ESP32')[0].id, 'esp32-connect');
  assert.equal(translateError('something totally new')[0].id, 'generic');
  assert.equal(translateError('').length, 0);
});
