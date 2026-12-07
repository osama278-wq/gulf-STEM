import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowUp,
  CheckCircle2,
  Flag,
  FlaskConical,
  Play,
  RotateCcw,
  RotateCw,
  Star,
  XCircle,
} from 'lucide-react';
import {
  BUG_HUNTS,
  IPO_ITEMS,
  LED_MAX_MA,
  LED_VF,
  MAZE_LEVELS,
  POE_QUESTIONS,
  RESISTOR_OPTIONS,
  SUPPLY_OPTIONS,
  TRACE_CHALLENGES,
  formatOhms,
  ledCircuit,
  resistorBands,
  runBlocks,
  runMaze,
  safeResistor,
  type Block,
  type BandColor,
  type Heading,
  type IpoRole,
  type LabId,
  type LedState,
  type RobotCmd,
} from '../lib/foundationLabs';
import type { StageId } from '../data/foundationPathway';
import { t } from '../lib/i18n';
import type { Language } from '../types';
import { BidiText } from './BidiText';

interface FoundationLabsProps {
  lang: Language;
  stageId: StageId;
  completed: LabId[];
  onComplete: (id: LabId) => void;
}

export const STAGE_LABS: Partial<Record<StageId, LabId[]>> = {
  S1: ['maze', 'ipo'],
  S2: ['trace', 'bug'],
  S3: ['ohm', 'poe'],
};

const panel = 'rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 space-y-4';
const pill = (active: boolean) =>
  `px-3 py-1.5 rounded-lg text-sm font-medium border transition-colors ${
    active
      ? 'border-teal-600 bg-teal-50 text-teal-800 dark:bg-teal-950/50 dark:text-teal-200 dark:border-teal-500'
      : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-teal-400'
  }`;

const LabHeader: React.FC<{ title: string; subtitle: string; done: boolean; lang: Language }> = ({ title, subtitle, done, lang }) => (
  <div className="flex items-start justify-between gap-3">
    <div className="space-y-0.5">
      <h4 className="font-bold text-slate-900 dark:text-white">{title}</h4>
      <p className="text-sm text-slate-600 dark:text-slate-400">
        <BidiText lang={lang} text={subtitle} />
      </p>
    </div>
    {done && (
      <span className="inline-flex items-center gap-1 shrink-0 text-xs font-semibold text-teal-700 dark:text-teal-300 bg-teal-50 dark:bg-teal-950/50 rounded-full px-2.5 py-1">
        <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
        {lang === 'ar' ? 'مكتمل' : 'Done'}
      </span>
    )}
  </div>
);

const Feedback: React.FC<{ ok: boolean; lang: Language; children: React.ReactNode }> = ({ ok, children }) => (
  <div
    role="status"
    className={`rounded-xl px-4 py-3 text-sm flex gap-2 ${
      ok
        ? 'bg-teal-50 dark:bg-teal-950/40 text-teal-900 dark:text-teal-100 border border-teal-200 dark:border-teal-900'
        : 'bg-amber-50 dark:bg-amber-950/40 text-amber-900 dark:text-amber-100 border border-amber-200 dark:border-amber-900'
    }`}
  >
    {ok ? <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" /> : <XCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />}
    <div className="leading-relaxed">{children}</div>
  </div>
);

/* ================================================================== */
/* S1 · Human Robot maze                                               */
/* ================================================================== */

const HEADING_DEG: Record<Heading, number> = { N: 0, E: 90, S: 180, W: 270 };
const CMD_LABEL: Record<RobotCmd, { en: string; ar: string; icon: React.ElementType }> = {
  F: { en: 'Forward', ar: 'تقدّم', icon: ArrowUp },
  L: { en: 'Turn left', ar: 'استدر يساراً', icon: RotateCcw },
  R: { en: 'Turn right', ar: 'استدر يميناً', icon: RotateCw },
};

const MazeLab: React.FC<{ lang: Language; done: boolean; onComplete: () => void }> = ({ lang, done, onComplete }) => {
  const ar = lang === 'ar';
  const [levelIdx, setLevelIdx] = useState(0);
  const [program, setProgram] = useState<RobotCmd[]>([]);
  const [prediction, setPrediction] = useState<'yes' | 'no' | null>(null);
  const [frameIdx, setFrameIdx] = useState(0);
  const [running, setRunning] = useState(false);
  const [result, setResult] = useState<ReturnType<typeof runMaze> | null>(null);
  const timer = useRef<number | null>(null);
  const level = MAZE_LEVELS[levelIdx];

  useEffect(() => () => { if (timer.current) window.clearInterval(timer.current); }, []);

  const reset = (idx = levelIdx) => {
    if (timer.current) window.clearInterval(timer.current);
    setLevelIdx(idx);
    setProgram([]);
    setPrediction(null);
    setFrameIdx(0);
    setRunning(false);
    setResult(null);
  };

  const run = () => {
    const r = runMaze(level, program);
    setResult(null);
    setFrameIdx(0);
    setRunning(true);
    let i = 0;
    timer.current = window.setInterval(() => {
      i += 1;
      if (i >= r.frames.length) {
        if (timer.current) window.clearInterval(timer.current);
        setRunning(false);
        setResult(r);
        if (r.outcome === 'goal') onComplete();
        return;
      }
      setFrameIdx(i);
    }, 320);
  };

  const sim = runMaze(level, program);
  const shownFrames = result ? result.frames : running ? sim.frames.slice(0, frameIdx + 1) : sim.frames.slice(0, 1);
  const robot = shownFrames[shownFrames.length - 1];
  const visited = new Set(shownFrames.map((f) => `${f.x},${f.y}`));

  const outcomeText = (): string => {
    if (!result) return '';
    const predictedRight = (result.outcome === 'goal') === (prediction === 'yes');
    const p = predictedRight ? (ar ? 'توقّعك كان صحيحاً. ' : 'Your prediction was right. ') : ar ? 'توقّعك لم يتحقق — هذا هو التعلّم! ' : 'Your prediction did not match — that’s where learning happens! ';
    switch (result.outcome) {
      case 'goal':
        return p + (program.length <= level.par
          ? ar ? `وصلت بأقصر خوارزمية ممكنة (${program.length} أوامر).` : `You reached the goal with the shortest possible algorithm (${program.length} commands).`
          : ar ? `وصلت بـ ${program.length} أمراً. أقصر حل ممكن: ${level.par}. هل تستطيع تحسينه؟` : `You made it in ${program.length} commands. The shortest is ${level.par} — can you improve it?`);
      case 'crash-wall':
        return p + (ar ? `اصطدم الروبوت بعائق عند الأمر رقم ${result.failedAt! + 1}. تتبّع الخطوات قبله.` : `The robot hit an obstacle at command ${result.failedAt! + 1}. Trace the steps before it.`);
      case 'crash-edge':
        return p + (ar ? `خرج الروبوت من الشبكة عند الأمر رقم ${result.failedAt! + 1}.` : `The robot left the grid at command ${result.failedAt! + 1}.`);
      default:
        return p + (ar ? 'انتهت الأوامر قبل الوصول إلى الهدف. ما الذي ينقص؟' : 'The commands ran out before the goal. What is missing?');
    }
  };

  return (
    <div className={panel}>
      <LabHeader
        lang={lang}
        done={done}
        title={ar ? 'مختبر الروبوت البشري' : 'Human Robot maze'}
        subtitle={ar ? 'اكتب خوارزمية دقيقة، توقّع النتيجة، ثم شغّلها. الروبوت ينفّذ ما تكتبه حرفياً.' : 'Write a precise algorithm, predict the result, then run it. The robot does exactly what you write.'}
      />
      <div className="flex flex-wrap gap-2">
        {MAZE_LEVELS.map((l, i) => (
          <button key={l.id} type="button" className={pill(i === levelIdx)} onClick={() => reset(i)}>
            {i + 1}. {t(l.title, lang)}
          </button>
        ))}
      </div>
      <div className="grid grid-cols-1 md:grid-cols-[auto_1fr] gap-5 items-start">
        <div
          dir="ltr"
          className="grid gap-1 p-2 rounded-xl bg-amber-50 dark:bg-slate-950 border border-amber-200/70 dark:border-slate-800 w-fit mx-auto"
          style={{ gridTemplateColumns: `repeat(${level.size}, minmax(0, 1fr))` }}
          aria-label={ar ? 'شبكة المتاهة' : 'Maze grid'}
        >
          {Array.from({ length: level.size * level.size }, (_, idx) => {
            const x = idx % level.size;
            const y = Math.floor(idx / level.size);
            const wall = level.walls.some((w) => w.x === x && w.y === y);
            const goal = level.goal.x === x && level.goal.y === y;
            const here = robot.x === x && robot.y === y;
            const trail = visited.has(`${x},${y}`);
            return (
              <div
                key={idx}
                className={`w-11 h-11 sm:w-12 sm:h-12 rounded-md flex items-center justify-center ${
                  wall ? 'bg-emerald-700/90' : trail ? 'bg-teal-100 dark:bg-teal-900/50' : 'bg-white dark:bg-slate-900'
                }`}
              >
                {wall && <span className="text-xl" aria-hidden="true">🌴</span>}
                {goal && !here && <Flag className="w-6 h-6 text-rose-500" aria-label={ar ? 'الهدف' : 'Goal'} />}
                {here && (
                  <span
                    className="inline-flex w-9 h-9 rounded-full bg-teal-600 text-white items-center justify-center transition-transform duration-200"
                    style={{ transform: `rotate(${HEADING_DEG[robot.heading]}deg)` }}
                    aria-label={ar ? 'الروبوت' : 'Robot'}
                  >
                    <ArrowUp className="w-5 h-5" aria-hidden="true" />
                  </span>
                )}
              </div>
            );
          })}
        </div>

        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {(Object.keys(CMD_LABEL) as RobotCmd[]).map((c) => {
              const Icon = CMD_LABEL[c].icon;
              return (
                <button
                  key={c}
                  type="button"
                  disabled={running || program.length >= 30}
                  onClick={() => { setProgram((p) => [...p, c]); setResult(null); setFrameIdx(0); }}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 text-sm font-semibold disabled:opacity-40"
                >
                  <Icon className="w-4 h-4" aria-hidden="true" />
                  {ar ? CMD_LABEL[c].ar : CMD_LABEL[c].en}
                </button>
              );
            })}
            <button type="button" disabled={running || !program.length} onClick={() => { setProgram((p) => p.slice(0, -1)); setResult(null); }} className={pill(false)}>
              {ar ? '↶ تراجع' : '↶ Undo'}
            </button>
            <button type="button" disabled={running} onClick={() => reset()} className={pill(false)}>
              {ar ? 'مسح' : 'Clear'}
            </button>
          </div>

          <ol dir="ltr" className="min-h-[3rem] flex flex-wrap gap-1.5 rounded-xl border border-dashed border-slate-300 dark:border-slate-700 p-2" aria-label={ar ? 'البرنامج' : 'Program'}>
            {program.length === 0 && <li className="text-xs text-slate-400 px-1 py-1.5">{ar ? 'أضف الأوامر هنا…' : 'Add commands here…'}</li>}
            {program.map((c, i) => (
              <li
                key={i}
                className={`text-xs font-mono font-bold px-2 py-1 rounded-md ${
                  result?.failedAt === i
                    ? 'bg-rose-500 text-white'
                    : running && i < frameIdx
                    ? 'bg-teal-600 text-white'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200'
                }`}
              >
                {i + 1}:{c}
              </li>
            ))}
          </ol>

          <fieldset className="space-y-2">
            <legend className="text-sm font-semibold text-slate-800 dark:text-slate-100">
              {ar ? 'توقّع أولاً: هل سيصل الروبوت إلى العلم؟' : 'Predict first: will the robot reach the flag?'}
            </legend>
            <div className="flex gap-2">
              {(['yes', 'no'] as const).map((v) => (
                <button key={v} type="button" disabled={running} onClick={() => setPrediction(v)} className={pill(prediction === v)}>
                  {v === 'yes' ? (ar ? 'نعم' : 'Yes') : ar ? 'لا' : 'No'}
                </button>
              ))}
            </div>
          </fieldset>

          <button
            type="button"
            onClick={run}
            disabled={running || !program.length || !prediction}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-sm font-semibold disabled:opacity-40"
          >
            <Play className="w-4 h-4" aria-hidden="true" />
            {ar ? 'شغّل الخوارزمية' : 'Run algorithm'}
          </button>

          {result && (
            <Feedback ok={result.outcome === 'goal'} lang={lang}>
              {outcomeText()}
              {result.outcome === 'goal' && program.length <= level.par && (
                <Star className="inline w-4 h-4 ms-1 text-amber-500 fill-amber-400" aria-hidden="true" />
              )}
            </Feedback>
          )}
          {levelIdx === 2 && (
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {ar
                ? 'لاحظ تكرار النمط في هذا المسار — في المرحلة 2 ستكتبه بحلقة «repeat» بدل تكراره يدوياً.'
                : 'Notice the repeating pattern on this route — in Stage 2 you will write it with a “repeat” loop instead of by hand.'}
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

/* ================================================================== */
/* S1 · IPO sort                                                       */
/* ================================================================== */

const ROLE_LABEL: Record<IpoRole, { en: string; ar: string }> = {
  input: { en: 'Input', ar: 'مدخل' },
  process: { en: 'Process', ar: 'معالجة' },
  output: { en: 'Output', ar: 'مخرج' },
};

const IpoLab: React.FC<{ lang: Language; done: boolean; onComplete: () => void }> = ({ lang, done, onComplete }) => {
  const ar = lang === 'ar';
  const [answers, setAnswers] = useState<Record<string, IpoRole>>({});
  const [checked, setChecked] = useState(false);
  const allAnswered = IPO_ITEMS.every((i) => answers[i.id]);
  const score = IPO_ITEMS.filter((i) => answers[i.id] === i.role).length;

  return (
    <div className={panel}>
      <LabHeader
        lang={lang}
        done={done}
        title={ar ? 'صنّف نظام الفصل الذكي (IPO)' : 'Sort the smart-classroom system (IPO)'}
        subtitle={ar ? 'هل كل جزء مدخل، أم معالجة، أم مخرج؟' : 'Is each part an input, a process, or an output?'}
      />
      <ul className="space-y-2">
        {IPO_ITEMS.map((item) => {
          const chosen = answers[item.id];
          const correct = checked && chosen === item.role;
          const wrong = checked && chosen && chosen !== item.role;
          return (
            <li
              key={item.id}
              className={`flex flex-col sm:flex-row sm:items-center justify-between gap-2 rounded-xl border p-3 ${
                correct ? 'border-teal-400' : wrong ? 'border-amber-400' : 'border-slate-200 dark:border-slate-800'
              }`}
            >
              <span className="text-sm text-slate-800 dark:text-slate-100">
                <BidiText lang={lang} text={t(item.label, lang)} />
              </span>
              <span className="flex gap-1.5 shrink-0">
                {(Object.keys(ROLE_LABEL) as IpoRole[]).map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => { setAnswers((a) => ({ ...a, [item.id]: r })); setChecked(false); }}
                    className={pill(chosen === r)}
                  >
                    {ar ? ROLE_LABEL[r].ar : ROLE_LABEL[r].en}
                  </button>
                ))}
              </span>
            </li>
          );
        })}
      </ul>
      <button
        type="button"
        disabled={!allAnswered}
        onClick={() => { setChecked(true); if (score === IPO_ITEMS.length) onComplete(); }}
        className="px-5 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-sm font-semibold disabled:opacity-40"
      >
        {ar ? 'تحقق' : 'Check'}
      </button>
      {checked && (
        <Feedback ok={score === IPO_ITEMS.length} lang={lang}>
          {score === IPO_ITEMS.length
            ? ar ? 'ممتاز! الحساسات مدخلات، والقرارات والمؤقتات معالجة، والمروحة والشاشة مخرجات.' : 'Excellent! Sensors are inputs, decisions and timers are processing, the fan and screen are outputs.'
            : ar ? `${score} من ${IPO_ITEMS.length} صحيحة. تذكّر: المعالجة هي «القرار» أو «الحساب»، لا الجهاز نفسه.` : `${score} of ${IPO_ITEMS.length} correct. Remember: processing is the decision or calculation, not a device.`}
        </Feedback>
      )}
    </div>
  );
};

/* ================================================================== */
/* S2 · Block tracing                                                  */
/* ================================================================== */

const BlockView: React.FC<{ blocks: Block[]; depth?: number }> = ({ blocks, depth = 0 }) => (
  <div className="space-y-1" style={{ marginInlineStart: depth ? 18 : 0 }}>
    {blocks.map((b, i) => {
      if (b.k === 'repeat')
        return (
          <div key={i} className="rounded-lg bg-amber-400/90 text-slate-950 px-2.5 py-1.5 space-y-1">
            <p>repeat <b>{b.times}</b></p>
            <BlockView blocks={b.body} depth={depth + 1} />
          </div>
        );
      if (b.k === 'if')
        return (
          <div key={i} className="rounded-lg bg-amber-500 text-slate-950 px-2.5 py-1.5 space-y-1">
            <p>if <b>{b.cond.v} {b.cond.op} {b.cond.n}</b> then</p>
            <BlockView blocks={b.then} depth={depth + 1} />
            {b.else && (
              <>
                <p>else</p>
                <BlockView blocks={b.else} depth={depth + 1} />
              </>
            )}
          </div>
        );
      const text =
        b.k === 'set' ? <>set <b>{b.v}</b> to <b>{b.n}</b></> : b.k === 'change' ? <>change <b>{b.v}</b> by <b>{b.n}</b></> : <>say <b>“{b.text}”</b></>;
      const color = b.k === 'say' ? 'bg-violet-500 text-white' : 'bg-orange-500 text-white';
      return (
        <p key={i} className={`rounded-lg px-2.5 py-1.5 w-fit ${color}`}>
          {text}
        </p>
      );
    })}
  </div>
);

const TraceLab: React.FC<{ lang: Language; done: boolean; onComplete: () => void }> = ({ lang, done, onComplete }) => {
  const ar = lang === 'ar';
  const [idx, setIdx] = useState(0);
  const [picked, setPicked] = useState<Record<string, string>>({});
  const [solved, setSolved] = useState<string[]>([]);
  const c = TRACE_CHALLENGES[idx];
  const r = runBlocks(c.program);
  const actual = c.ask.kind === 'say' ? r.said[r.said.length - 1] : String(r.vars[c.ask.v]);
  const choice = picked[c.id];

  const pick = (opt: string) => {
    setPicked((p) => ({ ...p, [c.id]: opt }));
    if (opt === actual && !solved.includes(c.id)) {
      const next = [...solved, c.id];
      setSolved(next);
      if (next.length === TRACE_CHALLENGES.length) onComplete();
    }
  };

  return (
    <div className={panel}>
      <LabHeader
        lang={lang}
        done={done}
        title={ar ? 'تتبّع الكود: توقّع ثم شغّل' : 'Code tracing: predict, then run'}
        subtitle={ar ? `تتبّع اللبنات في رأسك أو على الورق. حللت ${solved.length} من ${TRACE_CHALLENGES.length}.` : `Trace the blocks in your head or on paper. Solved ${solved.length} of ${TRACE_CHALLENGES.length}.`}
      />
      <div className="flex flex-wrap gap-2">
        {TRACE_CHALLENGES.map((ch, i) => (
          <button key={ch.id} type="button" className={pill(i === idx)} onClick={() => setIdx(i)}>
            {solved.includes(ch.id) && <CheckCircle2 className="w-3.5 h-3.5 inline me-1 text-teal-600" aria-hidden="true" />}
            {t(ch.title, lang)}
          </button>
        ))}
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div dir="ltr" className="text-sm font-mono rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-3 space-y-1">
          <p className="rounded-lg bg-yellow-400 text-slate-950 px-2.5 py-1.5 w-fit">when ⚑ clicked</p>
          <BlockView blocks={c.program} />
        </div>
        <div className="space-y-3">
          <p className="font-semibold text-slate-900 dark:text-white">
            <BidiText lang={lang} text={t(c.question, lang)} />
          </p>
          <div className="flex flex-wrap gap-2" dir="ltr">
            {c.options.map((o) => (
              <button
                key={o}
                type="button"
                onClick={() => pick(o)}
                className={`px-4 py-2 rounded-lg font-mono text-sm border ${
                  choice === o
                    ? o === actual
                      ? 'border-teal-600 bg-teal-50 dark:bg-teal-950/50 text-teal-800 dark:text-teal-200'
                      : 'border-amber-500 bg-amber-50 dark:bg-amber-950/40 text-amber-900 dark:text-amber-200'
                    : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-teal-400'
                }`}
              >
                {o}
              </button>
            ))}
          </div>
          {choice && (
            <Feedback ok={choice === actual} lang={lang}>
              {choice !== actual && <p className="font-semibold">{ar ? 'ليس بعد — تتبّع قيمة المتغير بعد كل لبنة.' : 'Not yet — write down the variable after every block.'}</p>}
              {choice === actual && (
                <>
                  <BidiText lang={lang} text={t(c.explain, lang)} />
                  <p dir="ltr" className="mt-1 font-mono text-xs opacity-80">
                    {Object.entries(r.vars).map(([k, v]) => `${k} = ${v}`).join(' · ')}
                    {r.said.length ? ` · said: ${r.said.join(', ')}` : ''}
                  </p>
                </>
              )}
            </Feedback>
          )}
        </div>
      </div>
    </div>
  );
};

/* ================================================================== */
/* S2 · Bug hunt                                                       */
/* ================================================================== */

const BugLab: React.FC<{ lang: Language; done: boolean; onComplete: () => void }> = ({ lang, done, onComplete }) => {
  const ar = lang === 'ar';
  const [idx, setIdx] = useState(0);
  const [picked, setPicked] = useState<Record<string, number>>({});
  const [found, setFound] = useState<string[]>([]);
  const b = BUG_HUNTS[idx];
  const choice = picked[b.id];

  const pick = (line: number) => {
    setPicked((p) => ({ ...p, [b.id]: line }));
    if (line === b.bugLine && !found.includes(b.id)) {
      const next = [...found, b.id];
      setFound(next);
      if (next.length === BUG_HUNTS.length) onComplete();
    }
  };

  return (
    <div className={panel}>
      <LabHeader
        lang={lang}
        done={done}
        title={ar ? 'صيد الأخطاء' : 'Bug hunt'}
        subtitle={ar ? 'اقرأ الهدف، ثم اضغط على السطر الذي يمنع البرنامج من تحقيقه.' : 'Read the goal, then click the line that stops the program from reaching it.'}
      />
      <div className="flex flex-wrap gap-2">
        {BUG_HUNTS.map((h, i) => (
          <button key={h.id} type="button" className={pill(i === idx)} onClick={() => setIdx(i)}>
            {found.includes(h.id) && <CheckCircle2 className="w-3.5 h-3.5 inline me-1 text-teal-600" aria-hidden="true" />}
            {t(h.title, lang)}
          </button>
        ))}
      </div>
      <p className="text-sm font-semibold text-slate-900 dark:text-white">
        <BidiText lang={lang} text={t(b.goal, lang)} />
      </p>
      <ol dir="ltr" className="font-mono text-sm rounded-xl bg-slate-950 text-slate-100 p-3 space-y-0.5">
        {b.lines.map((line, i) => (
          <li key={i}>
            <button
              type="button"
              onClick={() => pick(i)}
              className={`w-full text-left whitespace-pre rounded px-2 py-1 ${
                choice === i ? (i === b.bugLine ? 'bg-teal-600' : 'bg-rose-600') : 'hover:bg-slate-800'
              }`}
            >
              <span className="text-slate-500 me-3">{i + 1}</span>
              {line}
            </button>
          </li>
        ))}
      </ol>
      {choice !== undefined && (
        <Feedback ok={choice === b.bugLine} lang={lang}>
          {choice === b.bugLine ? (
            <BidiText lang={lang} text={t(b.explain, lang)} />
          ) : ar ? (
            'هذا السطر سليم. اسأل نفسك: ماذا سيحدث فعلاً عند تشغيل كل سطر؟'
          ) : (
            'That line is fine. Ask yourself: what will actually happen when each line runs?'
          )}
        </Feedback>
      )}
    </div>
  );
};

/* ================================================================== */
/* S3 · Ohm's-law LED lab                                              */
/* ================================================================== */

const BAND_HEX: Record<BandColor, string> = {
  black: '#111827', brown: '#7c4a1e', red: '#dc2626', orange: '#f97316', yellow: '#facc15',
  green: '#16a34a', blue: '#2563eb', violet: '#7c3aed', grey: '#9ca3af', white: '#f9fafb', gold: '#c9a227',
};

const LED_STYLE: Record<LedState, { fill: string; glow: number; text: { en: string; ar: string }; ok: boolean }> = {
  off: { fill: '#7f1d1d', glow: 0, ok: false, text: { en: 'Off — the supply is below the LED’s 2 V forward voltage.', ar: 'مطفأ — جهد المصدر أقل من جهد التشغيل الأمامي للـ LED وهو 2V.' } },
  dim: { fill: '#b91c1c', glow: 4, ok: false, text: { en: 'Very dim — safe, but the resistor is too large to be useful.', ar: 'خافت جداً — آمن، لكن المقاومة كبيرة جداً فلا فائدة عملية.' } },
  safe: { fill: '#ef4444', glow: 14, ok: true, text: { en: 'Safe and bright — current is within the LED’s 20 mA rating.', ar: 'آمن ومضيء — التيار ضمن الحد المسموح للـ LED وهو 20mA.' } },
  stressed: { fill: '#f87171', glow: 22, ok: false, text: { en: 'Over 20 mA — the LED is overheating and will fail early. Choose a larger resistor.', ar: 'أكثر من 20mA — الـ LED يسخن وسيتلف مبكراً. اختر مقاومة أكبر.' } },
  burnt: { fill: '#1f2937', glow: 0, ok: false, text: { en: 'Burnt out! Without enough resistance the current spikes and destroys the LED (and can damage the board).', ar: 'احترق! دون مقاومة كافية يرتفع التيار بشدة ويتلف الـ LED (وقد يتلف اللوحة).' } },
};

const OhmLab: React.FC<{ lang: Language; done: boolean; onComplete: () => void }> = ({ lang, done, onComplete }) => {
  const ar = lang === 'ar';
  const [supply, setSupply] = useState<number>(5);
  const [res, setRes] = useState<number>(1000);
  const [target, setTarget] = useState(15);
  const r = ledCircuit(supply, res);
  const style = LED_STYLE[r.state];
  const bands = resistorBands(res);
  const calc = safeResistor(supply, target);

  useEffect(() => {
    if (supply === 9 && r.state === 'safe' && !done) onComplete();
  }, [supply, r.state, done, onComplete]);

  return (
    <div className={panel}>
      <LabHeader
        lang={lang}
        done={done}
        title={ar ? 'مختبر قانون أوم الافتراضي' : "Virtual Ohm's-law lab"}
        subtitle={
          ar
            ? 'المهمة: اجعل الـ LED يضيء بأمان على 9V. احسب أولاً بـ I = (Vs − 2V) ÷ R، ثم اختبر.'
            : 'Mission: light the LED safely on 9 V. Calculate first with I = (Vs − 2 V) ÷ R, then test.'
        }
      />
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="space-y-4">
          <div className="space-y-1.5">
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">{ar ? 'جهد المصدر' : 'Supply voltage'}</p>
            <div className="flex gap-2" dir="ltr">
              {SUPPLY_OPTIONS.map((v) => (
                <button key={v} type="button" className={pill(supply === v)} onClick={() => setSupply(v)}>
                  {v} V
                </button>
              ))}
            </div>
          </div>
          <div className="space-y-1.5">
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">{ar ? 'المقاومة' : 'Resistor'}</p>
            <div className="flex flex-wrap gap-2" dir="ltr">
              {RESISTOR_OPTIONS.map((o) => (
                <button key={o} type="button" className={pill(res === o)} onClick={() => setRes(o)}>
                  {o === 0 ? (ar ? 'سلك (0 Ω)' : 'wire (0 Ω)') : formatOhms(o)}
                </button>
              ))}
            </div>
          </div>

          <svg viewBox="0 0 360 170" className="w-full max-w-md" dir="ltr" role="img" aria-label={ar ? 'مخطط الدائرة' : 'Circuit diagram'}>
            <rect x="20" y="20" width="320" height="120" rx="10" fill="none" stroke="currentColor" className="text-slate-400" strokeWidth="3" />
            <rect x="8" y="55" width="24" height="50" rx="4" className="fill-slate-700 dark:fill-slate-300" />
            <text x="40" y="84" className="fill-slate-600 dark:fill-slate-300" fontSize="13" fontFamily="monospace">{supply}V</text>
            <rect x="120" y="10" width="90" height="20" rx="9" fill="#e7d3a8" stroke="#a8875a" />
            {bands.map((b, i) => (
              <rect key={i} x={135 + i * (i === 3 ? 18 : 14)} y="10" width="7" height="20" fill={BAND_HEX[b]} />
            ))}
            {res === 0 && <rect x="120" y="17" width="90" height="6" className="fill-slate-400" />}
            <text x="165" y="50" textAnchor="middle" className="fill-slate-600 dark:fill-slate-300" fontSize="12" fontFamily="monospace">
              {res === 0 ? '0 Ω' : formatOhms(res)}
            </text>
            {style.glow > 0 && <circle cx="300" cy="80" r={18 + style.glow} fill="#ef4444" opacity="0.25" />}
            <polygon points="285,65 285,95 312,80" fill={style.fill} />
            <rect x="312" y="64" width="4" height="32" className="fill-slate-500" />
            {r.state === 'burnt' && <text x="300" y="118" textAnchor="middle" fontSize="14">💥</text>}
            <text x="180" y="160" textAnchor="middle" className="fill-slate-500" fontSize="11" fontFamily="monospace">
              Vf = {LED_VF} V · max {LED_MAX_MA} mA
            </text>
          </svg>
        </div>

        <div className="space-y-4">
          <dl className="grid grid-cols-3 gap-2">
            {[
              { k: ar ? 'التيار' : 'Current', v: Number.isFinite(r.currentMa) ? `${r.currentMa} mA` : '∞' },
              { k: ar ? 'جهد المقاومة' : 'V across R', v: `${r.resistorVoltage} V` },
              { k: ar ? 'قدرة المقاومة' : 'Power in R', v: Number.isFinite(r.powerMw) ? `${r.powerMw} mW` : '∞' },
            ].map((m) => (
              <div key={m.k} className="rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-3">
                <dt className="text-[11px] text-slate-500">{m.k}</dt>
                <dd dir="ltr" className="font-mono font-bold text-slate-900 dark:text-white text-start rtl:text-end">{m.v}</dd>
              </div>
            ))}
          </dl>
          <Feedback ok={style.ok} lang={lang}>
            <BidiText lang={lang} text={ar ? style.text.ar : style.text.en} />
          </Feedback>
          {res > 0 && (
            <p className="text-xs text-slate-500 dark:text-slate-400" dir="ltr">
              {ar ? 'ألوان الحلقات: ' : 'Colour bands: '}
              {bands.join(' – ')}
            </p>
          )}

          <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 space-y-2">
            <p className="text-sm font-semibold text-slate-900 dark:text-white">{ar ? 'حاسبة المقاومة الآمنة' : 'Safe-resistor calculator'}</p>
            <label className="flex items-center gap-3 text-sm text-slate-700 dark:text-slate-300">
              {ar ? 'التيار المطلوب' : 'Target current'}
              <input type="range" min={5} max={20} value={target} onChange={(e) => setTarget(Number(e.target.value))} className="flex-1 accent-teal-600" />
              <span dir="ltr" className="font-mono w-14">{target} mA</span>
            </label>
            <p dir="ltr" className="text-sm font-mono text-slate-700 dark:text-slate-200">
              R = ({supply} − {LED_VF}) / {target / 1000} = {calc.exact} Ω → {calc.pick ? formatOhms(calc.pick) : '—'}
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {ar ? 'اختر دائماً القيمة القياسية الأكبر التالية، لا الأصغر.' : 'Always round UP to the next standard value, never down.'}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

/* ================================================================== */
/* S3 · Two-tier POE (series vs parallel)                              */
/* ================================================================== */

const PoeLab: React.FC<{ lang: Language; done: boolean; onComplete: () => void }> = ({ lang, done, onComplete }) => {
  const ar = lang === 'ar';
  const [ans, setAns] = useState<Record<string, { p?: string; r?: string; checked?: boolean }>>({});
  const checkedCount = POE_QUESTIONS.filter((q) => ans[q.id]?.checked).length;

  const set = (qid: string, patch: { p?: string; r?: string; checked?: boolean }) => {
    const next = { ...ans, [qid]: { ...ans[qid], ...patch, ...(patch.checked === undefined ? { checked: false } : {}) } };
    setAns(next);
    if (patch.checked && POE_QUESTIONS.every((q) => next[q.id]?.checked)) onComplete();
  };

  return (
    <div className={panel}>
      <LabHeader
        lang={lang}
        done={done}
        title={ar ? 'توقّع–لاحظ–فسّر: التوالي والتوازي' : 'Predict–Observe–Explain: series vs. parallel'}
        subtitle={ar ? 'اختبار ثنائي المستوى: اختر توقّعك ثم السبب العلمي. السبب أهم من الإجابة.' : 'Two-tier check: pick your prediction, then the scientific reason. The reason matters more than the answer.'}
      />
      {POE_QUESTIONS.map((q) => {
        const a = ans[q.id] ?? {};
        const both = a.p === q.answer && a.r === q.reasonAnswer;
        return (
          <div key={q.id} className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 space-y-3">
            <p className="font-semibold text-slate-900 dark:text-white">
              <BidiText lang={lang} text={t(q.prompt, lang)} />
            </p>
            <div className="space-y-1.5">
              <p className="text-xs font-semibold text-slate-500">{ar ? '1 · توقّعي' : '1 · My prediction'}</p>
              <div className="flex flex-wrap gap-2">
                {q.options.map((o) => (
                  <button key={o.id} type="button" className={pill(a.p === o.id)} onClick={() => set(q.id, { p: o.id })}>
                    {t(o.label, lang)}
                  </button>
                ))}
              </div>
            </div>
            <div className="space-y-1.5">
              <p className="text-xs font-semibold text-slate-500">{ar ? '2 · لأن…' : '2 · Because…'}</p>
              <div className="flex flex-col gap-2">
                {q.reasons.map((o) => (
                  <button key={o.id} type="button" className={`${pill(a.r === o.id)} text-start`} onClick={() => set(q.id, { r: o.id })}>
                    {t(o.label, lang)}
                  </button>
                ))}
              </div>
            </div>
            <button
              type="button"
              disabled={!a.p || !a.r}
              onClick={() => set(q.id, { checked: true })}
              className="px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-sm font-semibold disabled:opacity-40"
            >
              {ar ? 'لاحظ وفسّر' : 'Observe & explain'}
            </button>
            {a.checked && (
              <Feedback ok={both} lang={lang}>
                {!both && (
                  <p className="font-semibold">
                    {a.p === q.answer
                      ? ar ? 'التوقّع صحيح، لكن السبب يكشف فكرة خاطئة شائعة.' : 'Right prediction, but the reason shows a common misconception.'
                      : ar ? 'التوقّع لم يتحقق في الدائرة الحقيقية.' : 'The real circuit behaves differently.'}
                  </p>
                )}
                <BidiText lang={lang} text={t(q.explain, lang)} />
              </Feedback>
            )}
          </div>
        );
      })}
      <p className="text-xs text-slate-500 dark:text-slate-400">
        {ar
          ? `أجبت عن ${checkedCount} من ${POE_QUESTIONS.length}. بعدها ابنِ الدائرتين فعلياً وقِس التيار بالملتيميتر — هذا دليل بوابة المرحلة.`
          : `${checkedCount} of ${POE_QUESTIONS.length} answered. Then build both circuits for real and measure the current with a multimeter — that is your stage-gate evidence.`}
      </p>
    </div>
  );
};

/* ================================================================== */

export const FoundationLabs: React.FC<FoundationLabsProps> = ({ lang, stageId, completed, onComplete }) => {
  const labs = STAGE_LABS[stageId];
  if (!labs) return null;
  const ar = lang === 'ar';
  const props = (id: LabId) => ({ lang, done: completed.includes(id), onComplete: () => onComplete(id) });

  return (
    <section className="space-y-4" aria-labelledby="foundation-labs-heading">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h3 id="foundation-labs-heading" className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
          <FlaskConical className="w-5 h-5 text-amber-500" aria-hidden="true" />
          {ar ? `جرّبها الآن — مختبرات المرحلة ${stageId.slice(1)}` : `Try it now — Stage ${stageId.slice(1)} labs`}
        </h3>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          {ar ? 'أكملت ' : 'Completed '}
          <span dir="ltr" className="font-mono">{labs.filter((l) => completed.includes(l)).length}/{labs.length}</span>
        </p>
      </div>
      {stageId === 'S1' && (
        <>
          <MazeLab {...props('maze')} />
          <IpoLab {...props('ipo')} />
        </>
      )}
      {stageId === 'S2' && (
        <>
          <TraceLab {...props('trace')} />
          <BugLab {...props('bug')} />
        </>
      )}
      {stageId === 'S3' && (
        <>
          <OhmLab {...props('ohm')} />
          <PoeLab {...props('poe')} />
        </>
      )}
    </section>
  );
};
