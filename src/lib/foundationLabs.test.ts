import test from 'node:test';
import assert from 'node:assert/strict';
import {
  BUG_HUNTS,
  IPO_ITEMS,
  MAZE_LEVELS,
  POE_QUESTIONS,
  TRACE_CHALLENGES,
  ledCircuit,
  resistorBands,
  runBlocks,
  runMaze,
  safeResistor,
  type MazeLevel,
  type RobotCmd,
} from './foundationLabs';

/** Breadth-first search for the shortest F/L/R program that reaches the goal. */
function shortest(level: MazeLevel): RobotCmd[] | null {
  const key = (p: RobotCmd[]) => {
    const r = runMaze(level, p);
    const f = r.frames[r.frames.length - 1];
    return `${f.x},${f.y},${f.heading}`;
  };
  const seen = new Set([key([])]);
  let frontier: RobotCmd[][] = [[]];
  for (let depth = 0; depth < 30; depth++) {
    const next: RobotCmd[][] = [];
    for (const p of frontier) {
      for (const c of ['F', 'L', 'R'] as RobotCmd[]) {
        const cand = [...p, c];
        const r = runMaze(level, cand);
        if (r.outcome === 'goal') return cand;
        if (r.outcome !== 'stopped-short') continue;
        const k = key(cand);
        if (!seen.has(k)) {
          seen.add(k);
          next.push(cand);
        }
      }
    }
    frontier = next;
  }
  return null;
}

test('every maze is solvable and its par equals the shortest program', () => {
  for (const level of MAZE_LEVELS) {
    const best = shortest(level);
    assert.ok(best, `${level.id} unsolvable`);
    assert.equal(level.par, best.length, `${level.id} par should be ${best.length} (${best.join('')})`);
    assert.ok(!level.walls.some((w) => (w.x === level.goal.x && w.y === level.goal.y) || (w.x === level.start.x && w.y === level.start.y)));
  }
});

test('maze reports crashes at the failing command', () => {
  const level = MAZE_LEVELS[0];
  const r = runMaze(level, ['L', 'F']);
  assert.equal(r.outcome, 'crash-edge');
  assert.equal(r.failedAt, 1);
});

test('trace challenges: interpreter result is one of the options and matches the explanation', () => {
  for (const c of TRACE_CHALLENGES) {
    const r = runBlocks(c.program);
    const actual = c.ask.kind === 'say' ? r.said[r.said.length - 1] : String(r.vars[c.ask.v]);
    assert.ok(c.options.includes(actual), `${c.id}: ${actual} not in options`);
  }
  assert.equal(runBlocks(TRACE_CHALLENGES[1].program).vars.energy, 11);
  assert.equal(runBlocks(TRACE_CHALLENGES[2].program).vars.bins, 2);
});

test('bug hunts point at a real line', () => {
  for (const b of BUG_HUNTS) assert.ok(b.bugLine > 0 && b.bugLine < b.lines.length);
});

test('IPO items cover all three roles', () => {
  assert.deepEqual(new Set(IPO_ITEMS.map((i) => i.role)), new Set(['input', 'process', 'output']));
});

test("Ohm's law LED model", () => {
  assert.equal(ledCircuit(5, 220).state, 'safe');
  assert.equal(ledCircuit(5, 220).currentMa, 13.6);
  assert.equal(ledCircuit(5, 0).state, 'burnt');
  assert.equal(ledCircuit(9, 220).state, 'burnt'); // 31.8 mA
  assert.equal(ledCircuit(5, 100).state, 'stressed'); // 30 mA
  assert.equal(ledCircuit(5, 47).state, 'burnt');
  assert.equal(ledCircuit(3, 10000).state, 'dim');
  assert.equal(ledCircuit(9, 330).state, 'stressed'); // 21.2 mA
  assert.deepEqual(safeResistor(5, 15), { exact: 200, pick: 220 });
});

test('resistor colour bands', () => {
  assert.deepEqual(resistorBands(220), ['red', 'red', 'brown', 'gold']);
  assert.deepEqual(resistorBands(10000), ['brown', 'black', 'orange', 'gold']);
  assert.deepEqual(resistorBands(4700), ['yellow', 'violet', 'red', 'gold']);
  assert.deepEqual(resistorBands(47), ['yellow', 'violet', 'black', 'gold']);
});

test('POE answers exist among options and reasons', () => {
  for (const q of POE_QUESTIONS) {
    assert.ok(q.options.some((o) => o.id === q.answer));
    assert.ok(q.reasons.some((o) => o.id === q.reasonAnswer));
  }
});
