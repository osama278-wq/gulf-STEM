import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DIAGNOSTIC_QUESTIONS,
  evaluateDiagnosticPlacement,
} from './diagnosticQuiz';

test('diagnostic rejects incomplete submissions without bypassing validation', () => {
  const res = evaluateDiagnosticPlacement({ 'dq-physics': 'a' });
  assert.equal(res.valid, false);
  assert.equal(res.score, 0);
  assert.equal(res.recommendedTrack, 1);
});

test('diagnostic (5 questions) maps 0-1 correct to Track 1, 2 to Track 2, 3 to Track 3, and 4-5 to Track 4', () => {
  const t1 = evaluateDiagnosticPlacement({
    'dq-physics': 'a',
    'dq-robotics': 'a',
    'dq-power': 'a',
    'dq-esp32': 'a',
    'dq-capstone': 'b',
  });
  assert.equal(t1.valid, true);
  assert.equal(t1.score, 1);
  assert.equal(t1.recommendedTrack, 1);
  assert.equal(t1.recommendedLabModule, 'lamp');

  const t2 = evaluateDiagnosticPlacement({
    'dq-physics': 'a',
    'dq-robotics': 'b',
    'dq-power': 'a',
    'dq-esp32': 'a',
    'dq-capstone': 'b',
  });
  assert.equal(t2.score, 2);
  assert.equal(t2.recommendedTrack, 2);

  const t3 = evaluateDiagnosticPlacement({
    'dq-physics': 'a',
    'dq-robotics': 'b',
    'dq-power': 'a',
    'dq-esp32': 'c',
    'dq-capstone': 'b',
  });
  assert.equal(t3.score, 3);
  assert.equal(t3.recommendedTrack, 3);

  const allCorrect: Record<string, string> = {};
  for (const q of DIAGNOSTIC_QUESTIONS) {
    allCorrect[q.id] = q.correctOptionId;
  }
  const t4 = evaluateDiagnosticPlacement(allCorrect);
  assert.equal(t4.score, 5);
  assert.equal(t4.recommendedTrack, 4);
  assert.equal(t4.recommendedLabModule, 'wadi');
});
