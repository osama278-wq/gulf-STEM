/**
 * Pure logic for the Foundation Pathway hands-on labs (Stages 1–3).
 * Kept framework-free so it can be unit-tested with node:test.
 */
import type { BilingualText } from '../types';

/* ------------------------------------------------------------------ */
/* Stage 1 · Human Robot grid maze (unplugged algorithm → simulation)  */
/* ------------------------------------------------------------------ */

export type Heading = 'N' | 'E' | 'S' | 'W';
export type RobotCmd = 'F' | 'L' | 'R';
export interface Cell { x: number; y: number }

export interface MazeLevel {
  id: string;
  title: BilingualText;
  size: number;
  start: Cell & { heading: Heading };
  goal: Cell;
  walls: Cell[];
  /** Shortest known command count — used for the "efficient algorithm" star. */
  par: number;
}

export const MAZE_LEVELS: MazeLevel[] = [
  {
    id: 'm1',
    title: { en: 'Corridor to the falaj gate', ar: 'ممر إلى بوابة الفلج' },
    size: 5,
    start: { x: 0, y: 4, heading: 'N' },
    goal: { x: 2, y: 2 },
    walls: [{ x: 1, y: 3 }, { x: 1, y: 2 }, { x: 3, y: 2 }],
    par: 6,
  },
  {
    id: 'm2',
    title: { en: 'Around the date palms', ar: 'حول أشجار النخيل' },
    size: 5,
    start: { x: 0, y: 4, heading: 'E' },
    goal: { x: 4, y: 0 },
    walls: [
      { x: 0, y: 2 }, { x: 1, y: 2 }, { x: 2, y: 2 }, { x: 3, y: 4 },
      { x: 4, y: 2 }, { x: 3, y: 0 }, { x: 2, y: 0 },
    ],
    par: 13,
  },
  {
    id: 'm3',
    title: { en: 'Souq delivery route (spot the pattern!)', ar: 'مسار التوصيل في السوق (اكتشف النمط!)' },
    size: 5,
    start: { x: 0, y: 4, heading: 'N' },
    goal: { x: 4, y: 0 },
    walls: [
      { x: 0, y: 3 }, { x: 1, y: 3 }, { x: 2, y: 3 }, { x: 3, y: 3 },
      { x: 1, y: 1 }, { x: 2, y: 1 }, { x: 3, y: 1 }, { x: 4, y: 1 },
    ],
    par: 21,
  },
];

const TURN_LEFT: Record<Heading, Heading> = { N: 'W', W: 'S', S: 'E', E: 'N' };
const TURN_RIGHT: Record<Heading, Heading> = { N: 'E', E: 'S', S: 'W', W: 'N' };
const STEP: Record<Heading, Cell> = { N: { x: 0, y: -1 }, E: { x: 1, y: 0 }, S: { x: 0, y: 1 }, W: { x: -1, y: 0 } };

export type MazeOutcome = 'goal' | 'crash-wall' | 'crash-edge' | 'stopped-short';

export interface MazeRun {
  /** Robot state after each command (index 0 = start). */
  frames: Array<Cell & { heading: Heading }>;
  outcome: MazeOutcome;
  /** Index of the command that failed, when it crashed. */
  failedAt: number | null;
}

export function runMaze(level: MazeLevel, program: RobotCmd[]): MazeRun {
  let cur = { ...level.start };
  const frames = [{ ...cur }];
  const isWall = (c: Cell) => level.walls.some((w) => w.x === c.x && w.y === c.y);
  for (let i = 0; i < program.length; i++) {
    const cmd = program[i];
    if (cmd === 'L') cur = { ...cur, heading: TURN_LEFT[cur.heading] };
    else if (cmd === 'R') cur = { ...cur, heading: TURN_RIGHT[cur.heading] };
    else {
      const next = { x: cur.x + STEP[cur.heading].x, y: cur.y + STEP[cur.heading].y };
      if (next.x < 0 || next.y < 0 || next.x >= level.size || next.y >= level.size) {
        return { frames, outcome: 'crash-edge', failedAt: i };
      }
      if (isWall(next)) return { frames, outcome: 'crash-wall', failedAt: i };
      cur = { ...cur, ...next };
    }
    frames.push({ ...cur });
    if (cur.x === level.goal.x && cur.y === level.goal.y) return { frames, outcome: 'goal', failedAt: null };
  }
  return { frames, outcome: 'stopped-short', failedAt: null };
}

/* ------------------------------------------------------------------ */
/* Stage 1 · IPO sort                                                  */
/* ------------------------------------------------------------------ */

export type IpoRole = 'input' | 'process' | 'output';
export const IPO_ITEMS: Array<{ id: string; label: BilingualText; role: IpoRole }> = [
  { id: 'pir', label: { en: 'Motion sensor notices a student enters', ar: 'حساس الحركة يرصد دخول طالب' }, role: 'input' },
  { id: 'temp', label: { en: 'Thermometer reads 31 °C', ar: 'مقياس الحرارة يقرأ 31°C' }, role: 'input' },
  { id: 'rule', label: { en: 'If the room is hot AND occupied, decide to cool', ar: 'إذا كان الفصل حاراً ومشغولاً، يُتخذ قرار التبريد' }, role: 'process' },
  { id: 'timer', label: { en: 'Count 2 minutes after the room empties', ar: 'عدّ دقيقتين بعد خلو الفصل' }, role: 'process' },
  { id: 'fan', label: { en: 'Fan switches on', ar: 'تشغيل المروحة' }, role: 'output' },
  { id: 'screen', label: { en: 'Screen shows “Cooling…”', ar: 'الشاشة تعرض «جارٍ التبريد…»' }, role: 'output' },
];

/* ------------------------------------------------------------------ */
/* Stage 2 · Block-program tracing (Scratch-style mini interpreter)    */
/* ------------------------------------------------------------------ */

export type Cond = { v: string; op: '>' | '<' | '='; n: number };
export type Block =
  | { k: 'set'; v: string; n: number }
  | { k: 'change'; v: string; n: number }
  | { k: 'repeat'; times: number; body: Block[] }
  | { k: 'if'; cond: Cond; then: Block[]; else?: Block[] }
  | { k: 'say'; text: string };

export interface TraceResult {
  vars: Record<string, number>;
  said: string[];
  steps: number;
}

const MAX_STEPS = 500;

export function runBlocks(program: Block[]): TraceResult {
  const vars: Record<string, number> = {};
  const said: string[] = [];
  let steps = 0;
  const test = (c: Cond) => {
    const v = vars[c.v] ?? 0;
    return c.op === '>' ? v > c.n : c.op === '<' ? v < c.n : v === c.n;
  };
  const exec = (blocks: Block[]) => {
    for (const b of blocks) {
      if (++steps > MAX_STEPS) throw new Error('step limit');
      switch (b.k) {
        case 'set': vars[b.v] = b.n; break;
        case 'change': vars[b.v] = (vars[b.v] ?? 0) + b.n; break;
        case 'repeat': for (let i = 0; i < b.times; i++) exec(b.body); break;
        case 'if': exec(test(b.cond) ? b.then : b.else ?? []); break;
        case 'say': said.push(b.text); break;
      }
    }
  };
  exec(program);
  return { vars, said, steps };
}

export interface TraceChallenge {
  id: string;
  title: BilingualText;
  program: Block[];
  question: BilingualText;
  /** Which variable the learner predicts, or 'say' to predict the last message. */
  ask: { kind: 'var'; v: string } | { kind: 'say' };
  options: string[];
  explain: BilingualText;
}

export const TRACE_CHALLENGES: TraceChallenge[] = [
  {
    id: 't1',
    title: { en: 'Filling the water tank', ar: 'ملء خزان المياه' },
    program: [
      { k: 'set', v: 'water', n: 0 },
      { k: 'repeat', times: 4, body: [{ k: 'change', v: 'water', n: 3 }] },
      { k: 'if', cond: { v: 'water', op: '>', n: 10 }, then: [{ k: 'say', text: 'Full' }], else: [{ k: 'say', text: 'Filling' }] },
    ],
    question: { en: 'What does the sprite say at the end?', ar: 'ماذا تقول الشخصية في النهاية؟' },
    ask: { kind: 'say' },
    options: ['Full', 'Filling'],
    explain: {
      en: 'The loop adds 3 four times: 0 → 3 → 6 → 9 → 12. 12 > 10 is true, so it says “Full”.',
      ar: 'الحلقة تضيف 3 أربع مرات: 0 ← 3 ← 6 ← 9 ← 12. والشرط 12 > 10 صحيح، لذا تقول «Full».',
    },
  },
  {
    id: 't2',
    title: { en: 'Solar panel energy', ar: 'طاقة اللوح الشمسي' },
    program: [
      { k: 'set', v: 'energy', n: 20 },
      { k: 'repeat', times: 3, body: [{ k: 'change', v: 'energy', n: 5 }, { k: 'change', v: 'energy', n: -8 }] },
    ],
    question: { en: 'What is the value of energy at the end?', ar: 'ما قيمة المتغير energy في النهاية؟' },
    ask: { kind: 'var', v: 'energy' },
    options: ['11', '29', '5', '-9'],
    explain: {
      en: 'Each repeat changes energy by +5 − 8 = −3. Three repeats: 20 − 9 = 11.',
      ar: 'كل تكرار يغيّر الطاقة بمقدار +5 − 8 = −3. ثلاث مرات: 20 − 9 = 11.',
    },
  },
  {
    id: 't3',
    title: { en: 'Recycling counter', ar: 'عدّاد إعادة التدوير' },
    program: [
      { k: 'set', v: 'bottles', n: 0 },
      { k: 'set', v: 'bins', n: 0 },
      {
        k: 'repeat',
        times: 7,
        body: [
          { k: 'change', v: 'bottles', n: 1 },
          { k: 'if', cond: { v: 'bottles', op: '=', n: 3 }, then: [{ k: 'change', v: 'bins', n: 1 }, { k: 'set', v: 'bottles', n: 0 }] },
        ],
      },
    ],
    question: { en: 'How many full bins (bins) at the end?', ar: 'كم صندوقاً ممتلئاً (bins) في النهاية؟' },
    ask: { kind: 'var', v: 'bins' },
    options: ['2', '3', '7', '1'],
    explain: {
      en: 'Every third bottle fills a bin and resets the counter: bottles 3 and 6 fill bins; the 7th bottle is left over. bins = 2.',
      ar: 'كل ثالث زجاجة تملأ صندوقاً ويُصفَّر العداد: الزجاجتان الثالثة والسادسة تملآن صندوقين، وتبقى السابعة. bins = 2.',
    },
  },
];

export interface BugHunt {
  id: string;
  title: BilingualText;
  goal: BilingualText;
  lines: string[];
  bugLine: number;
  explain: BilingualText;
}

export const BUG_HUNTS: BugHunt[] = [
  {
    id: 'b1',
    title: { en: 'Desert water-level alarm', ar: 'إنذار منسوب المياه الصحراوي' },
    goal: {
      en: 'Goal: the alarm should sound when the level drops BELOW 20.',
      ar: 'الهدف: يجب أن يعمل الإنذار عندما ينخفض المنسوب إلى أقل من 20.',
    },
    lines: [
      'when green flag clicked',
      'set level to 50',
      'repeat 10',
      '    change level by -4',
      '    if level > 20 then',
      '        play sound Alarm',
    ],
    bugLine: 4,
    explain: {
      en: 'The comparison is reversed: “level > 20” rings while the tank is still fine. It should be “level < 20”.',
      ar: 'المقارنة معكوسة: الشرط «level > 20» يشغّل الإنذار والخزان ما زال سليماً. الصحيح «level < 20».',
    },
  },
  {
    id: 'b2',
    title: { en: 'Traffic light timer', ar: 'مؤقّت إشارة المرور' },
    goal: {
      en: 'Goal: the light should cycle green → yellow → red forever.',
      ar: 'الهدف: تتنقل الإشارة بين الأخضر ← الأصفر ← الأحمر بلا توقف.',
    },
    lines: [
      'when green flag clicked',
      'repeat 1',
      '    switch costume to green',
      '    wait 5 seconds',
      '    switch costume to yellow',
      '    wait 2 seconds',
      '    switch costume to red',
      '    wait 5 seconds',
    ],
    bugLine: 1,
    explain: {
      en: '“repeat 1” runs the cycle only once. A traffic light needs a “forever” loop.',
      ar: '«repeat 1» تنفّذ الدورة مرة واحدة فقط. إشارة المرور تحتاج حلقة «forever».',
    },
  },
];

/* ------------------------------------------------------------------ */
/* Stage 3 · Ohm's-law LED lab + series/parallel POE                   */
/* ------------------------------------------------------------------ */

export const SUPPLY_OPTIONS = [3, 5, 9] as const;
export const RESISTOR_OPTIONS = [0, 47, 100, 220, 330, 470, 1000, 4700, 10000] as const;
export const LED_VF = 2.0; // red LED forward voltage
export const LED_MAX_MA = 20;

export type LedState = 'off' | 'dim' | 'safe' | 'stressed' | 'burnt';

export interface LedResult {
  currentMa: number;
  resistorVoltage: number;
  powerMw: number;
  state: LedState;
}

export function ledCircuit(supplyV: number, resistorOhm: number): LedResult {
  if (supplyV <= LED_VF) return { currentMa: 0, resistorVoltage: 0, powerMw: 0, state: 'off' };
  if (resistorOhm <= 0) return { currentMa: Infinity, resistorVoltage: 0, powerMw: Infinity, state: 'burnt' };
  const vr = supplyV - LED_VF;
  const ma = (vr / resistorOhm) * 1000;
  const state: LedState = ma > 30 ? 'burnt' : ma > LED_MAX_MA ? 'stressed' : ma < 2 ? 'dim' : 'safe';
  return { currentMa: round(ma, 1), resistorVoltage: round(vr, 2), powerMw: round(vr * ma, 0), state };
}

/** Smallest resistor in the kit that keeps current at or below the target. */
export function safeResistor(supplyV: number, targetMa: number): { exact: number; pick: number | null } {
  const exact = supplyV <= LED_VF ? 0 : ((supplyV - LED_VF) / targetMa) * 1000;
  const pick = RESISTOR_OPTIONS.find((r) => r > 0 && r >= exact) ?? null;
  return { exact: round(exact, 0), pick };
}

const BAND_COLORS = ['black', 'brown', 'red', 'orange', 'yellow', 'green', 'blue', 'violet', 'grey', 'white'] as const;
export type BandColor = (typeof BAND_COLORS)[number] | 'gold';

/** 4-band colour code (two digits, multiplier, gold 5% tolerance). */
export function resistorBands(ohms: number): BandColor[] {
  if (ohms <= 0) return [];
  let exp = 0;
  let v = ohms;
  while (v >= 100) { v /= 10; exp++; }
  while (v < 10) { v *= 10; exp--; }
  const digits = Math.round(v);
  return [BAND_COLORS[Math.floor(digits / 10)], BAND_COLORS[digits % 10], BAND_COLORS[Math.max(0, exp)], 'gold'];
}

export function formatOhms(ohms: number): string {
  if (ohms >= 1000) return `${round(ohms / 1000, 1)} kΩ`;
  return `${ohms} Ω`;
}

export interface PoeQuestion {
  id: string;
  prompt: BilingualText;
  options: Array<{ id: string; label: BilingualText }>;
  answer: string;
  reasons: Array<{ id: string; label: BilingualText }>;
  reasonAnswer: string;
  explain: BilingualText;
}

/** Two-tier misconception items (predict + justify), §14.1. */
export const POE_QUESTIONS: PoeQuestion[] = [
  {
    id: 'series',
    prompt: {
      en: 'One bulb glows on a 3 V battery. You add a second identical bulb in SERIES. What happens to each bulb?',
      ar: 'مصباح واحد يضيء على بطارية 3V. أضفت مصباحاً ثانياً مماثلاً على التوالي. ماذا يحدث لكل مصباح؟',
    },
    options: [
      { id: 'same', label: { en: 'Same brightness', ar: 'السطوع نفسه' } },
      { id: 'dimmer', label: { en: 'Both get dimmer', ar: 'يخفت كلاهما' } },
      { id: 'first', label: { en: 'The first is bright, the second dim', ar: 'الأول ساطع والثاني خافت' } },
    ],
    answer: 'dimmer',
    reasons: [
      { id: 'used-up', label: { en: 'The first bulb uses up the current', ar: 'المصباح الأول يستهلك التيار' } },
      { id: 'resist', label: { en: 'Total resistance doubles, so less current flows through both', ar: 'المقاومة الكلية تتضاعف، فيمر تيار أقل في المصباحين' } },
      { id: 'battery', label: { en: 'The battery always gives the same current', ar: 'البطارية تعطي دائماً التيار نفسه' } },
    ],
    reasonAnswer: 'resist',
    explain: {
      en: 'Current is the same everywhere in a series loop — it is not “used up”. Doubling R halves I (I = V/R), so both bulbs dim equally.',
      ar: 'التيار متساوٍ في كل نقاط دائرة التوالي ولا «يُستهلك». مضاعفة المقاومة تنصّف التيار (I = V/R)، فيخفت المصباحان بالتساوي.',
    },
  },
  {
    id: 'parallel',
    prompt: {
      en: 'Now connect the two identical bulbs in PARALLEL on the same 3 V battery. Compared with one bulb alone, each bulb is…',
      ar: 'الآن صل المصباحين المتماثلين على التوازي بالبطارية نفسها 3V. مقارنةً بمصباح واحد، كل مصباح يكون…',
    },
    options: [
      { id: 'same', label: { en: 'About as bright', ar: 'بالسطوع نفسه تقريباً' } },
      { id: 'half', label: { en: 'Half as bright', ar: 'بنصف السطوع' } },
      { id: 'brighter', label: { en: 'Brighter', ar: 'أكثر سطوعاً' } },
    ],
    answer: 'same',
    reasons: [
      { id: 'share', label: { en: 'The bulbs share the voltage', ar: 'المصباحان يتقاسمان الجهد' } },
      { id: 'full-v', label: { en: 'Each branch gets the full 3 V', ar: 'كل فرع يحصل على 3V كاملة' } },
      { id: 'more-i', label: { en: 'Two bulbs make more current per bulb', ar: 'مصباحان ينتجان تياراً أكبر لكل مصباح' } },
    ],
    reasonAnswer: 'full-v',
    explain: {
      en: 'Each parallel branch sits across the full 3 V, so each bulb gets the same current as before. The battery supplies double the total current — and drains twice as fast.',
      ar: 'كل فرع على التوازي يحصل على الجهد الكامل 3V، فيمر في كل مصباح التيار نفسه. البطارية تعطي ضعف التيار الكلي — وتفرغ أسرع بمرتين.',
    },
  },
];

function round(n: number, dp: number): number {
  const f = 10 ** dp;
  return Math.round(n * f) / f;
}

/* ------------------------------------------------------------------ */
/* Lab completion (browser storage)                                    */
/* ------------------------------------------------------------------ */

export type LabId = 'maze' | 'ipo' | 'trace' | 'bug' | 'ohm' | 'poe';
const LAB_KEY = 'gulf-stem:foundation-labs:v1';
const LAB_IDS: LabId[] = ['maze', 'ipo', 'trace', 'bug', 'ohm', 'poe'];

export function loadCompletedLabs(): LabId[] {
  try {
    const raw = JSON.parse(window.localStorage.getItem(LAB_KEY) ?? '[]');
    return Array.isArray(raw) ? raw.filter((x): x is LabId => LAB_IDS.includes(x)) : [];
  } catch {
    return [];
  }
}

export function markLabComplete(done: LabId[], id: LabId): LabId[] {
  if (done.includes(id)) return done;
  const next = [...done, id];
  try {
    window.localStorage.setItem(LAB_KEY, JSON.stringify(next));
  } catch {
    /* in-memory only */
  }
  return next;
}
