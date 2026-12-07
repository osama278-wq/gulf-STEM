import test from 'node:test';
import assert from 'node:assert/strict';
import {
  PATHWAY_META,
  PATHWAY_STAGES,
  TROUBLESHOOT_TREE,
  isTroubleshootFix,
} from '../data/foundationPathway';
import {
  isStageOpen,
  isStagePassed,
  pathwaySummary,
  sanitizeProgress,
  toggleGate,
  type PathwayProgress,
} from './pathwayProgress';

test('nine stages total exactly 160 instructional hours', () => {
  assert.equal(PATHWAY_STAGES.length, 9);
  assert.equal(
    PATHWAY_STAGES.reduce((sum, s) => sum + s.hours, 0),
    PATHWAY_META.totalHours,
  );
});

test('every stage is fully bilingual and prerequisites point to earlier stages', () => {
  for (const s of PATHWAY_STAGES) {
    for (const field of ['title', 'objective', 'concepts', 'experiment', 'guidedProject', 'independentProject', 'assessment', 'outcome', 'gate'] as const) {
      assert.ok(s[field].en.trim(), `${s.id}.${field}.en empty`);
      assert.ok(s[field].ar.trim(), `${s.id}.${field}.ar empty`);
    }
    for (const p of s.prerequisites) {
      const pre = PATHWAY_STAGES.find((x) => x.id === p);
      assert.ok(pre && pre.number < s.number, `${s.id} prerequisite ${p} must come earlier`);
    }
  }
});

test('troubleshooting tree has no dangling branches', () => {
  for (const node of Object.values(TROUBLESHOOT_TREE)) {
    if (isTroubleshootFix(node)) continue;
    assert.ok(TROUBLESHOOT_TREE[node.yes], `${node.id}.yes → ${node.yes}`);
    assert.ok(TROUBLESHOOT_TREE[node.no], `${node.id}.no → ${node.no}`);
  }
});

test('gates unlock stages in dependency order', () => {
  let p: PathwayProgress = {};
  assert.equal(isStageOpen(p, 'S1'), true);
  assert.equal(isStageOpen(p, 'S2'), false);
  for (const g of ['hazard', 'transfer', 'portfolio'] as const) p = toggleGate(p, 'S1', g);
  assert.equal(isStagePassed(p, 'S1'), true);
  assert.equal(isStageOpen(p, 'S2'), true);
  assert.equal(isStageOpen(p, 'S4'), false, 'S4 needs S2 and S3');
  assert.deepEqual(pathwaySummary(p), { passedStages: 1, hoursCompleted: 8 });
  p = toggleGate(p, 'S1', 'hazard');
  assert.equal(isStagePassed(p, 'S1'), false);
});

test('S9 opens after robotics (S6) or IoT (S8)', () => {
  const full = ['hazard', 'transfer', 'portfolio'] as const;
  assert.equal(isStageOpen({ S6: [...full] }, 'S9'), true);
  assert.equal(isStageOpen({ S8: [...full] }, 'S9'), true);
  assert.equal(isStageOpen({}, 'S9'), false);
});

test('sanitizeProgress drops unknown stages, gates and duplicates', () => {
  assert.deepEqual(
    sanitizeProgress({ S1: ['hazard', 'hazard', 'bogus'], S99: ['hazard'], S2: 'x' }),
    { S1: ['hazard'] },
  );
  assert.deepEqual(sanitizeProgress(null), {});
});
