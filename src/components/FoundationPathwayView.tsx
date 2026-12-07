import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Circle,
  ClipboardCheck,
  Clock,
  Cpu,
  GitBranch,
  Languages,
  Link2,
  Lock,
  Users,
  Repeat,
  RotateCcw,
  ShieldCheck,
  Target,
  Wrench,
} from 'lucide-react';
import {
  AGE_EXTENSIONS,
  COMPETENCY_DOMAINS,
  CRITIQUE_CARD,
  ESP32_PITFALLS,
  ESP32_SAFE_PINS,
  EVIDENCE_HIGHLIGHTS,
  EVIDENCE_LIMITS,
  HOLISTIC_RUBRIC,
  LANGUAGE_RULES,
  LANGUAGE_TIERS,
  PATHWAY_META,
  PATHWAY_PRINCIPLES,
  PATHWAY_STAGES,
  PROGRAMMING_PHASES,
  PROGRESSION_GATES,
  RUBRIC_LEVEL_LABELS,
  SAFETY_TIERS,
  SOURCE_NOTE,
  SPIRAL_THREADS,
  SRL_LOOP,
  TROUBLESHOOT_TREE,
  isTroubleshootFix,
  type ProgrammingPhase,
  type StageId,
} from '../data/foundationPathway';
import type { TrackNumber } from '../lib/diagnosticQuiz';
import { t } from '../lib/i18n';
import {
  isStageOpen,
  isStagePassed,
  loadPathwayProgress,
  pathwaySummary,
  savePathwayProgress,
  toggleGate,
  type PathwayProgress,
} from '../lib/pathwayProgress';
import type { Language } from '../types';
import { BidiText } from './BidiText';
import { FoundationLabs, STAGE_LABS } from './FoundationLabs';
import { loadCompletedLabs, markLabComplete, type LabId } from '../lib/foundationLabs';

interface FoundationPathwayViewProps {
  lang: Language;
  onOpenTrack: (track: TrackNumber) => void;
  /** Stage to open first (from a shared #pathway/S3 link). */
  initialStageId?: StageId;
  /** Called when the learner opens a stage, so the URL can be shared. */
  onStageChange?: (id: StageId) => void;
}

const PHASE_STYLE: Record<ProgrammingPhase, { dot: string; chip: string }> = {
  blocks: {
    dot: 'bg-amber-400',
    chip: 'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/40 dark:text-amber-200 dark:border-amber-900',
  },
  dual: {
    dot: 'bg-sky-500',
    chip: 'bg-sky-50 text-sky-800 border-sky-200 dark:bg-sky-950/40 dark:text-sky-200 dark:border-sky-900',
  },
  text: {
    dot: 'bg-teal-600',
    chip: 'bg-teal-50 text-teal-800 border-teal-200 dark:bg-teal-950/40 dark:text-teal-200 dark:border-teal-900',
  },
};

const card = 'rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900';

const SectionTitle: React.FC<{ icon: React.ElementType; kicker?: string; title: string }> = ({
  icon: Icon,
  kicker,
  title,
}) => (
  <div className="flex items-start gap-3">
    <span className="mt-0.5 inline-flex w-9 h-9 shrink-0 items-center justify-center rounded-lg bg-teal-50 dark:bg-teal-950/50 text-teal-700 dark:text-teal-300">
      <Icon className="w-4.5 h-4.5" aria-hidden="true" />
    </span>
    <div>
      {kicker && <p className="text-xs font-semibold text-teal-700 dark:text-teal-400">{kicker}</p>}
      <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">{title}</h2>
    </div>
  </div>
);

export const FoundationPathwayView: React.FC<FoundationPathwayViewProps> = ({
  lang,
  onOpenTrack,
  initialStageId,
  onStageChange,
}) => {
  const ar = lang === 'ar';
  const Arrow = ar ? ArrowLeft : ArrowRight;

  const [progress, setProgress] = useState<PathwayProgress>({});
  const [selectedId, setSelectedIdState] = useState<StageId>(initialStageId ?? 'S1');
  const [completedLabs, setCompletedLabs] = useState<LabId[]>([]);
  const [linkCopied, setLinkCopied] = useState(false);

  const setSelectedId = (id: StageId) => {
    setSelectedIdState(id);
    setLinkCopied(false);
    onStageChange?.(id);
  };

  useEffect(() => {
    if (initialStageId) setSelectedIdState(initialStageId);
  }, [initialStageId]);

  const copyStageLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setLinkCopied(true);
    } catch {
      setLinkCopied(false);
    }
  };
  const [treeNode, setTreeNode] = useState('start');
  const [treePath, setTreePath] = useState<string[]>([]);

  useEffect(() => {
    setProgress(loadPathwayProgress());
    setCompletedLabs(loadCompletedLabs());
  }, []);

  const updateProgress = (next: PathwayProgress) => {
    setProgress(next);
    savePathwayProgress(next);
  };

  const stage = PATHWAY_STAGES.find((s) => s.id === selectedId) ?? PATHWAY_STAGES[0];
  const summary = useMemo(() => pathwaySummary(progress), [progress]);
  const pct = Math.round((summary.hoursCompleted / PATHWAY_META.totalHours) * 100);
  const stageOpen = isStageOpen(progress, stage.id);

  const node = TROUBLESHOOT_TREE[treeNode];
  const answerTree = (next: string) => {
    setTreePath((p) => [...p, treeNode]);
    setTreeNode(next);
  };

  const detailRows: Array<{ label: string; value: string }> = [
    { label: ar ? 'المفاهيم الأساسية' : 'Core concepts', value: t(stage.concepts, lang) },
    { label: ar ? 'التجربة العملية' : 'Practical experiment', value: t(stage.experiment, lang) },
    { label: ar ? 'المشروع الموجّه' : 'Guided project', value: t(stage.guidedProject, lang) },
    { label: ar ? 'المشروع المستقل' : 'Independent project', value: t(stage.independentProject, lang) },
    { label: ar ? 'التقويم' : 'Assessment', value: t(stage.assessment, lang) },
    { label: ar ? 'ناتج التعلّم المتوقع' : 'Expected outcome', value: t(stage.outcome, lang) },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-10 space-y-12">
      {/* Header */}
      <section className="space-y-6">
        <div className="falaj-traces relative overflow-hidden rounded-[28px] border border-slate-800 text-white p-6 sm:p-10">
          <div className="relative grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
            <div className="lg:col-span-7 space-y-4">
              <p className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs sm:text-sm text-slate-200">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-400" aria-hidden="true" />
                {t(PATHWAY_META.ageBand, lang)} · <span dir="ltr">{PATHWAY_META.totalHours} h</span>
              </p>
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight leading-[1.1] [text-wrap:balance]">
                {ar ? 'المسار التأسيسي: من التفكير الحاسوبي إلى إنترنت الأشياء' : 'Foundation Pathway: from computational thinking to IoT'}
              </h1>
              <p className="text-base sm:text-lg text-slate-200 leading-relaxed max-w-2xl">
                <BidiText
                  lang={lang}
                  plain
                  text={
                    ar
                      ? 'تسع مراحل حلزونية تبدأ بـ Scratch، ثم Tinkercad، ثم Arduino Uno بجهد 5V، وتنتهي بـ ESP32 ومشروع تخرج يعالج تحدياً خليجياً حقيقياً — وتقود مباشرة إلى مسارات الصفوف 10–12.'
                      : 'Nine spiral stages that start in Scratch, move through Tinkercad to the 5V Arduino Uno, and finish on the ESP32 with a capstone solving a real Gulf challenge — leading straight into the Grades 10–12 tracks.'
                  }
                />
              </p>
              <p className="text-sm text-slate-300">{t(PATHWAY_META.pacing, lang)}</p>
            </div>
            <div className="lg:col-span-5 rounded-2xl border border-white/15 bg-white/5 p-5 space-y-3">
              <div className="flex items-baseline justify-between gap-3">
                <p className="text-sm text-slate-200">{ar ? 'تقدّمك في المسار' : 'Your pathway progress'}</p>
                <p dir="ltr" className="font-mono text-amber-300 font-semibold tabular-nums">
                  {summary.hoursCompleted}/{PATHWAY_META.totalHours} h
                </p>
              </div>
              <div
                className="h-2.5 rounded-full bg-white/10 overflow-hidden"
                role="progressbar"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={pct}
                aria-label={ar ? 'نسبة إنجاز المسار' : 'Pathway completion'}
              >
                <div className="h-full bg-gradient-to-r from-teal-400 to-amber-300 rtl:bg-gradient-to-l" style={{ width: `${pct}%` }} />
              </div>
              <p className="text-xs text-slate-300">
                {ar
                  ? `اجتزت ${summary.passedStages} من 9 مراحل. تُفتح كل مرحلة عند اجتياز البوابات الثلاث لمتطلباتها.`
                  : `${summary.passedStages} of 9 stages passed. Each stage opens once its prerequisites pass all three gates.`}
              </p>
              <ul className="grid grid-cols-2 gap-2 pt-1">
                {PATHWAY_PRINCIPLES.map((p) => (
                  <li key={p.en} className="text-xs rounded-lg bg-white/5 border border-white/10 px-2.5 py-2 text-slate-100">
                    {t(p, lang)}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        <ul className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {EVIDENCE_HIGHLIGHTS.map((e) => (
            <li key={e.value} className={`${card} p-4 space-y-1`}>
              <p dir="ltr" className="text-xl font-bold font-mono text-teal-700 dark:text-teal-300 text-start rtl:text-end">
                {e.value}
              </p>
              <p className="text-sm font-semibold text-slate-900 dark:text-white">{t(e.label, lang)}</p>
              <p className="text-xs text-slate-500 dark:text-slate-400">{t(e.detail, lang)}</p>
            </li>
          ))}
        </ul>
      </section>

      {/* Programming progression */}
      <section className="space-y-5">
        <SectionTitle
          icon={Repeat}
          kicker={ar ? 'لماذا لا نبدأ بـ C++ مباشرة؟' : 'Why not start with C++?'}
          title={ar ? 'الانتقال التدريجي من اللبنات إلى النص' : 'A gradual blocks-to-text transition'}
        />
        <ol className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {PROGRAMMING_PHASES.map((ph, i) => (
            <li key={ph.id} className={`${card} p-5 space-y-3 relative`}>
              <div className="flex items-center justify-between gap-2">
                <span className={`inline-flex items-center gap-1.5 text-xs font-semibold px-2 py-0.5 rounded-full border ${PHASE_STYLE[ph.id].chip}`}>
                  <span className={`w-1.5 h-1.5 rounded-full ${PHASE_STYLE[ph.id].dot}`} aria-hidden="true" />
                  {ar ? `الخطوة ${i + 1}` : `Step ${i + 1}`}
                </span>
                <span dir="ltr" className="text-xs font-mono text-slate-500 dark:text-slate-400">{ph.stages}</span>
              </div>
              <h3 className="font-bold text-slate-900 dark:text-white">{t(ph.title, lang)}</h3>
              <p dir="ltr" className="text-sm font-mono text-teal-700 dark:text-teal-300 text-start rtl:text-end">{ph.tools}</p>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                <BidiText lang={lang} text={t(ph.why, lang)} />
              </p>
            </li>
          ))}
        </ol>
        <p className="text-sm text-slate-600 dark:text-slate-300 rounded-xl border border-amber-200 dark:border-amber-900 bg-amber-50/70 dark:bg-amber-950/30 px-4 py-3">
          <BidiText
            lang={lang}
            text={
              ar
                ? 'المحاكاة تدريب قبل المختبر لا بديل عنه: تبقى شارات المراحل 4–9 مقفلة حتى يُرفع دليل من العتاد الحقيقي (ملتيميتر أو Serial Monitor أو تشغيل الروبوت) مع مقارنة القراءات المثالية بالقراءات الفعلية.'
                : 'Simulation is pre-lab rehearsal, not a replacement: Stage 4–9 badges stay locked until you upload real hardware evidence (multimeter, Serial Monitor or a robot run) and compare ideal simulated numbers with noisy real readings.'
            }
          />
        </p>
      </section>

      {/* Nine-stage spiral */}
      <section className="space-y-5" aria-labelledby="stages-heading">
        <div id="stages-heading">
          <SectionTitle
            icon={GitBranch}
            kicker={t(PATHWAY_META.balance, lang)}
            title={ar ? 'المراحل التسع والبوابات' : 'Nine stages and their gates'}
          />
        </div>

        {/* Stage selector */}
        <div role="tablist" aria-label={ar ? 'مراحل المسار' : 'Pathway stages'} className="grid grid-cols-3 sm:grid-cols-5 lg:grid-cols-9 gap-2">
          {PATHWAY_STAGES.map((s) => {
            const active = s.id === selectedId;
            const passed = isStagePassed(progress, s.id);
            const open = isStageOpen(progress, s.id);
            return (
              <button
                key={s.id}
                type="button"
                role="tab"
                aria-selected={active}
                aria-controls="stage-panel"
                onClick={() => setSelectedId(s.id)}
                className={`text-start rounded-xl border p-3 space-y-2 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600 ${
                  active
                    ? 'border-teal-600 bg-teal-50 dark:bg-teal-950/40 dark:border-teal-500'
                    : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-teal-400'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span dir="ltr" className="text-xs font-mono font-bold text-slate-900 dark:text-white">{s.id}</span>
                  {passed ? (
                    <CheckCircle2 className="w-4 h-4 text-teal-600 dark:text-teal-400" aria-label={ar ? 'مجتازة' : 'Passed'} />
                  ) : open ? (
                    <span className={`w-2 h-2 rounded-full ${PHASE_STYLE[s.phase].dot}`} aria-hidden="true" />
                  ) : (
                    <Lock className="w-3.5 h-3.5 text-slate-400" aria-label={ar ? 'مقفلة' : 'Locked'} />
                  )}
                </div>
                <p className="text-[11.5px] leading-snug font-medium text-slate-700 dark:text-slate-200 line-clamp-2 min-h-[2.4em]">
                  {t(s.title, lang)}
                </p>
                <div className="h-1 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden" aria-hidden="true">
                  <div className={`h-full ${PHASE_STYLE[s.phase].dot}`} style={{ width: `${(s.hours / 24) * 100}%` }} />
                </div>
                <p dir="ltr" className="text-[10.5px] font-mono text-slate-500 text-start rtl:text-end">{s.hours} h</p>
              </button>
            );
          })}
        </div>

        {/* Stage detail */}
        <div id="stage-panel" role="tabpanel" className={`${card} overflow-hidden`}>
          <div className="grid grid-cols-1 lg:grid-cols-12">
            <div className="lg:col-span-8 p-5 sm:p-7 space-y-5">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full border font-semibold ${PHASE_STYLE[stage.phase].chip}`}>
                  {t(PROGRAMMING_PHASES.find((p) => p.id === stage.phase)!.title, lang)}
                </span>
                <span className="inline-flex items-center gap-1 text-slate-500 dark:text-slate-400">
                  <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                  <span dir="ltr">{stage.hours} h</span>
                </span>
                {stage.platforms.map((p) => (
                  <span key={p} dir="ltr" className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 font-mono text-slate-700 dark:text-slate-300">
                    {p}
                  </span>
                ))}
              </div>
              <div className="space-y-2">
                <h3 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
                  <span dir="ltr" className="font-mono text-teal-700 dark:text-teal-400">{stage.id}</span> · {t(stage.title, lang)}
                </h3>
                <p className="text-slate-700 dark:text-slate-200 leading-relaxed">
                  <BidiText lang={lang} text={t(stage.objective, lang)} />
                </p>
              </div>
              <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {detailRows.map((row) => (
                  <div key={row.label} className="space-y-1">
                    <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">{row.label}</dt>
                    <dd className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                      <BidiText lang={lang} text={row.value} />
                    </dd>
                  </div>
                ))}
              </dl>
              <div className="flex flex-wrap gap-x-6 gap-y-2 text-xs text-slate-500 dark:text-slate-400">
                <p>
                  {ar ? 'يتطلب: ' : 'Requires: '}
                  <span dir="ltr" className="font-mono text-slate-700 dark:text-slate-300">
                    {stage.prerequisites.length ? stage.prerequisites.join(stage.id === 'S9' ? ' or ' : ' + ') : '—'}
                  </span>
                </p>
                <p>
                  {ar ? 'يفتح: ' : 'Unlocks: '}
                  <span dir="ltr" className="font-mono text-slate-700 dark:text-slate-300">
                    {stage.enables.length ? stage.enables.join(' · ') : ar ? 'مسارات الصفوف 10–12' : 'Grades 10–12 tracks'}
                  </span>
                </p>
                <button
                  type="button"
                  onClick={copyStageLink}
                  className="inline-flex items-center gap-1 font-semibold text-teal-700 dark:text-teal-400 hover:underline"
                >
                  <Link2 className="w-3.5 h-3.5" aria-hidden="true" />
                  {linkCopied
                    ? ar ? 'نُسخ الرابط ✓' : 'Link copied ✓'
                    : ar ? 'انسخ رابط هذه المرحلة للطلاب' : 'Copy link to this stage for students'}
                </button>
              </div>
            </div>

            {/* Gate self-check */}
            <aside className="lg:col-span-4 border-t lg:border-t-0 lg:border-s border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/40 p-5 sm:p-6 space-y-4">
              <div className="space-y-1">
                <p className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <ClipboardCheck className="w-4 h-4 text-teal-600" aria-hidden="true" />
                  {ar ? 'بوابة الانتقال' : 'Progression gate'}
                </p>
                <p className="text-sm text-slate-700 dark:text-slate-200">
                  <BidiText lang={lang} text={t(stage.gate, lang)} />
                </p>
              </div>
              {!stageOpen && (
                <p className="text-xs rounded-lg bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900 text-amber-900 dark:text-amber-200 px-3 py-2 flex gap-2">
                  <Lock className="w-3.5 h-3.5 shrink-0 mt-0.5" aria-hidden="true" />
                  {ar
                    ? 'يمكنك الاطلاع على المرحلة، لكن أكمل بوابات المتطلبات أولاً قبل تسجيل اجتيازها.'
                    : 'You can preview this stage, but pass its prerequisite gates before recording your own.'}
                </p>
              )}
              {STAGE_LABS[stage.id] && (
                <p className="text-xs text-slate-600 dark:text-slate-300 flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-amber-500" aria-hidden="true" />
                  {ar ? 'مختبرات تفاعلية مكتملة: ' : 'Hands-on labs completed: '}
                  <span dir="ltr" className="font-mono">
                    {STAGE_LABS[stage.id]!.filter((l) => completedLabs.includes(l)).length}/{STAGE_LABS[stage.id]!.length}
                  </span>
                  <span className="text-slate-400">· {ar ? 'تجدها أسفل هذه البطاقة' : 'below this card'}</span>
                </p>
              )}
              <fieldset className="space-y-2" disabled={!stageOpen}>
                <legend className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">
                  {ar ? 'تقييم ذاتي — ضع علامة عند تحقق كل بوابة' : 'Self-check — tick each gate when you have the evidence'}
                </legend>
                {PROGRESSION_GATES.map((g) => {
                  const checked = progress[stage.id]?.includes(g.id) ?? false;
                  return (
                    <label
                      key={g.id}
                      className={`flex gap-3 rounded-lg border p-3 cursor-pointer transition-colors ${
                        checked
                          ? 'border-teal-500 bg-white dark:bg-slate-900'
                          : 'border-slate-200 dark:border-slate-800 bg-white/60 dark:bg-slate-900/60'
                      } ${!stageOpen ? 'opacity-50 cursor-not-allowed' : ''}`}
                    >
                      <input
                        type="checkbox"
                        className="sr-only"
                        checked={checked}
                        onChange={() => updateProgress(toggleGate(progress, stage.id, g.id))}
                      />
                      {checked ? (
                        <CheckCircle2 className="w-5 h-5 shrink-0 text-teal-600" aria-hidden="true" />
                      ) : (
                        <Circle className="w-5 h-5 shrink-0 text-slate-400" aria-hidden="true" />
                      )}
                      <span className="space-y-0.5">
                        <span className="block text-sm font-semibold text-slate-900 dark:text-white">{t(g.title, lang)}</span>
                        <span className="block text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                          <BidiText lang={lang} text={t(g.rule, lang)} />
                        </span>
                      </span>
                    </label>
                  );
                })}
              </fieldset>
              {stage.bridgeTrack && (
                <button
                  type="button"
                  onClick={() => onOpenTrack(stage.bridgeTrack!)}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-sm font-semibold hover:bg-teal-700 dark:hover:bg-teal-200 transition-colors"
                >
                  <span>
                    {ar ? `تعمّق أكثر: المسار ${stage.bridgeTrack} للصفوف 10–12` : `Go deeper: Grades 10–12 Track ${stage.bridgeTrack}`}
                  </span>
                  <Arrow className="w-4 h-4" aria-hidden="true" />
                </button>
              )}
            </aside>
          </div>
        </div>

        <FoundationLabs
          lang={lang}
          stageId={stage.id}
          completed={completedLabs}
          onComplete={(id) => setCompletedLabs((done) => markLabComplete(done, id))}
        />

        {/* Spiral threads */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {SPIRAL_THREADS.map((th) => (
            <div key={th.title.en} className={`${card} p-4 space-y-2`}>
              <p className="text-sm font-bold text-slate-900 dark:text-white">{t(th.title, lang)}</p>
              <ol dir="ltr" className="flex flex-wrap items-center gap-1.5 text-xs">
                {th.path.map((step, i) => (
                  <li key={step} className="inline-flex items-center gap-1.5">
                    <span className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 font-mono text-slate-700 dark:text-slate-300">{step}</span>
                    {i < th.path.length - 1 && <ArrowRight className="w-3 h-3 text-slate-400" aria-hidden="true" />}
                  </li>
                ))}
              </ol>
            </div>
          ))}
        </div>
      </section>

      {/* SRL loop + troubleshooting tree */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="space-y-5">
          <SectionTitle
            icon={Target}
            kicker={ar ? 'كيف تتعلم وحدك بفاعلية' : 'How to learn on your own'}
            title={ar ? 'دورة الدرس المصغّر المنظَّم ذاتياً' : 'The self-regulated micro-lesson loop'}
          />
          <ol className="space-y-2.5">
            {SRL_LOOP.map((step, i) => (
              <li key={step.title.en} className={`${card} p-4 flex gap-4`}>
                <span className="inline-flex w-8 h-8 shrink-0 items-center justify-center rounded-full bg-teal-600 text-white text-sm font-bold">{i + 1}</span>
                <div className="space-y-0.5 flex-1">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <p className="font-semibold text-slate-900 dark:text-white">{t(step.title, lang)}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {t(step.phase, lang)}
                      {step.minutes !== '—' && (
                        <>
                          {' · '}
                          <span dir="ltr">{step.minutes} min</span>
                        </>
                      )}
                    </p>
                  </div>
                  <p className="text-sm text-slate-600 dark:text-slate-300">
                    <BidiText lang={lang} text={t(step.detail, lang)} />
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </div>

        <div className="space-y-5">
          <SectionTitle
            icon={Wrench}
            kicker={ar ? 'بدلاً من تبديل الأسلاك عشوائياً' : 'Instead of random wire swapping'}
            title={ar ? 'شجرة استكشاف الأعطال' : 'Troubleshooting decision tree'}
          />
          <div className={`${card} p-5 sm:p-6 space-y-5`} aria-live="polite">
            {treePath.length > 0 && (
              <ol className="flex flex-wrap gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                {treePath.map((id, i) => (
                  <li key={`${id}-${i}`} className="inline-flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5 text-teal-600" aria-hidden="true" />
                    {ar ? `فحص ${i + 1}` : `Check ${i + 1}`}
                  </li>
                ))}
              </ol>
            )}
            {node && !isTroubleshootFix(node) ? (
              <>
                <p className="text-lg font-semibold text-slate-900 dark:text-white">
                  <BidiText lang={lang} text={t(node.question, lang)} />
                </p>
                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={() => answerTree(node.yes)}
                    className="flex-1 px-4 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-sm font-semibold transition-colors"
                  >
                    {ar ? 'نعم' : 'Yes'}
                  </button>
                  <button
                    type="button"
                    onClick={() => answerTree(node.no)}
                    className="flex-1 px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 hover:border-amber-500 text-slate-800 dark:text-slate-100 text-sm font-semibold transition-colors"
                  >
                    {ar ? 'لا' : 'No'}
                  </button>
                </div>
              </>
            ) : node ? (
              <div className="space-y-3">
                <p className="text-xs font-semibold text-amber-700 dark:text-amber-400 flex items-center gap-1.5">
                  <AlertTriangle className="w-4 h-4" aria-hidden="true" />
                  {ar ? 'الإجراء المقترح' : 'Suggested fix'}
                </p>
                <p className="text-slate-800 dark:text-slate-100 leading-relaxed">
                  <BidiText lang={lang} text={t(node.fix, lang)} />
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {ar
                    ? 'وثّق ما وجدته في دفترك «أثر إخفاق»: الفرضية، والقياس، والإصلاح.'
                    : 'Log it in your notebook as a failure artifact: hypothesis, measurement, fix.'}
                </p>
              </div>
            ) : null}
            {treeNode !== 'start' && (
              <button
                type="button"
                onClick={() => {
                  setTreeNode('start');
                  setTreePath([]);
                }}
                className="inline-flex items-center gap-1.5 text-sm font-medium text-teal-700 dark:text-teal-400 hover:underline"
              >
                <RotateCcw className="w-4 h-4" aria-hidden="true" />
                {ar ? 'ابدأ من جديد' : 'Start over'}
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Competency domains + rubric */}
      <section className="space-y-5">
        <SectionTitle
          icon={BookOpen}
          kicker={ar ? 'ما الذي يُقيَّم ولماذا' : 'What is assessed, and how'}
          title={ar ? 'خمسة مجالات كفاية وسلّم تقدير شامل' : 'Five competency domains and a holistic rubric'}
        />
        <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {COMPETENCY_DOMAINS.map((d) => (
            <li key={d.code} className={`${card} p-4 space-y-1.5`}>
              <p dir="ltr" className="text-xs font-mono font-bold text-teal-700 dark:text-teal-400 text-start rtl:text-end">{d.code}</p>
              <p className="text-sm font-semibold text-slate-900 dark:text-white">{t(d.title, lang)}</p>
              <p className="text-xs text-slate-600 dark:text-slate-400">{t(d.habit, lang)}</p>
            </li>
          ))}
        </ul>

        <div className={`${card} overflow-x-auto`}>
          <table className="w-full min-w-[760px] text-sm">
            <caption className="sr-only">{ar ? 'سلّم التقدير الشامل' : 'Holistic rubric'}</caption>
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-950/50 text-start">
                <th scope="col" className="p-3 text-start text-xs font-semibold text-slate-500 dark:text-slate-400 w-[18%]">
                  {ar ? 'المعيار' : 'Criterion'}
                </th>
                {RUBRIC_LEVEL_LABELS.map((l, i) => (
                  <th
                    key={l.en}
                    scope="col"
                    className={`p-3 text-start text-xs font-semibold ${i === 2 ? 'text-teal-700 dark:text-teal-400' : 'text-slate-500 dark:text-slate-400'}`}
                  >
                    {t(l, lang)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              {HOLISTIC_RUBRIC.map((row) => (
                <tr key={row.criterion.en} className="align-top">
                  <th scope="row" className="p-3 text-start font-semibold text-slate-900 dark:text-white">
                    {t(row.criterion, lang)}
                  </th>
                  {row.levels.map((lvl, i) => (
                    <td
                      key={lvl.en}
                      className={`p-3 text-slate-600 dark:text-slate-300 leading-relaxed ${i === 2 ? 'bg-teal-50/60 dark:bg-teal-950/20' : ''}`}
                    >
                      <BidiText lang={lang} text={t(lvl, lang)} />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className={`${card} p-5 flex flex-col md:flex-row gap-5 md:items-center`}>
          <div className="flex items-start gap-3 md:w-1/3">
            <Users className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <p className="font-semibold text-slate-900 dark:text-white">{ar ? 'بطاقة النقد البنّاء' : 'Peer critique card'}</p>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                {ar
                  ? 'تنتقد التصميم وفق معايير قابلة للقياس، لا الشخص — فيسهل تبادل الملاحظات بين الزملاء.'
                  : 'Critique the design against measurable criteria, not the person — so feedback is easier to give and take.'}
              </p>
            </div>
          </div>
          <ol className="grid grid-cols-1 sm:grid-cols-3 gap-2 flex-1">
            {CRITIQUE_CARD.map((c, i) => (
              <li key={c.en} className="rounded-lg border border-slate-200 dark:border-slate-800 px-3 py-2 text-sm text-slate-700 dark:text-slate-200">
                <span className="font-mono text-xs text-amber-600 me-1.5" dir="ltr">{i + 1}</span>
                {t(c, lang)}
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Safety + ESP32 */}
      <section className="space-y-5">
        <SectionTitle
          icon={ShieldCheck}
          kicker={ar ? 'جهد منخفض جداً فقط: ≤12V تيار مستمر' : 'Extra-low voltage only: ≤12 V DC'}
          title={ar ? 'السلامة في المختبر والمنزل' : 'Safety in the lab and at home'}
        />
        <p className="rounded-xl border border-rose-200 dark:border-rose-900 bg-rose-50 dark:bg-rose-950/30 px-4 py-3 text-sm font-semibold text-rose-900 dark:text-rose-200 flex gap-2">
          <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
          <BidiText
            lang={lang}
            plain
            text={
              ar
                ? 'ممنوع منعاً باتاً أي تجربة على كهرباء المنزل (110–240V AC)، بما في ذلك تشغيل المصابيح أو المراوح أو المقابس عبر المرحّل.'
                : 'Mains experiments (110–240 V AC) are strictly prohibited — including switching household lamps, fans or sockets through a relay.'
            }
          />
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {SAFETY_TIERS.map((s, i) => (
            <div key={s.title.en} className={`${card} p-4 space-y-1.5`}>
              <p className="text-xs font-mono text-slate-400" dir="ltr">0{i + 1}</p>
              <p className="font-semibold text-slate-900 dark:text-white">{t(s.title, lang)}</p>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                <BidiText lang={lang} text={t(s.rule, lang)} />
              </p>
            </div>
          ))}
        </div>

        <div className={`${card} p-5 sm:p-6 space-y-4`}>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Cpu className="w-5 h-5 text-teal-600" aria-hidden="true" />
              {ar ? 'بطاقة أمان منافذ ESP32 (المرحلة 7)' : 'ESP32 pin-safety card (Stage 7)'}
            </p>
            <div className="flex flex-wrap items-center gap-1.5" dir="ltr">
              <span className="text-xs text-slate-500 me-1">{ar ? 'منافذ آمنة للبدء:' : 'Safe starter pins:'}</span>
              {ESP32_SAFE_PINS.map((p) => (
                <span key={p} className="px-1.5 py-0.5 rounded bg-teal-50 dark:bg-teal-950/50 text-teal-800 dark:text-teal-200 text-xs font-mono">
                  GPIO{p}
                </span>
              ))}
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {ESP32_PITFALLS.map((p) => (
              <div key={p.title.en} className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 space-y-1">
                <p className="font-semibold text-slate-900 dark:text-white">{t(p.title, lang)}</p>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  <BidiText lang={lang} text={t(p.detail, lang)} />
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Bilingual framework + age bands */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="space-y-5">
          <SectionTitle
            icon={Languages}
            kicker={ar ? 'العربية والإنجليزية معاً' : 'Arabic and English together'}
            title={ar ? 'اختر مستوى الدعم اللغوي' : 'Choose your language tier'}
          />
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {LANGUAGE_TIERS.map((tier) => (
              <div key={tier.tier} className={`${card} p-4 space-y-1.5`}>
                <p dir="ltr" className="text-2xl font-extrabold text-amber-500 text-start rtl:text-end">{tier.tier}</p>
                <p className="font-semibold text-slate-900 dark:text-white">{t(tier.title, lang)}</p>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  <BidiText lang={lang} text={t(tier.detail, lang)} />
                </p>
              </div>
            ))}
          </div>
          <ul className="space-y-2">
            {LANGUAGE_RULES.map((r) => (
              <li key={r.en} className="flex gap-2 text-sm text-slate-700 dark:text-slate-200">
                <CheckCircle2 className="w-4 h-4 text-teal-600 shrink-0 mt-0.5" aria-hidden="true" />
                <BidiText lang={lang} text={t(r, lang)} />
              </li>
            ))}
          </ul>
        </div>

        <div className="space-y-5">
          <SectionTitle
            icon={Target}
            kicker={ar ? 'المسار نفسه لأعمار أخرى' : 'The same pathway for other ages'}
            title={ar ? 'التكييف حسب العمر' : 'Adapting by age'}
          />
          {AGE_EXTENSIONS.map((ext) => (
            <div key={ext.band.en} className={`${card} p-5 space-y-3`}>
              <p className="font-semibold text-slate-900 dark:text-white">{t(ext.band, lang)}</p>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                <BidiText lang={lang} text={t(ext.plan, lang)} />
              </p>
              {ext.bridgeTrack && (
                <button
                  type="button"
                  onClick={() => onOpenTrack(ext.bridgeTrack!)}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-teal-700 dark:text-teal-400 hover:underline"
                >
                  {ar ? 'افتح المسار الأول' : 'Open Track 1'}
                  <Arrow className="w-4 h-4" aria-hidden="true" />
                </button>
              )}
            </div>
          ))}
          <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed rounded-xl bg-slate-100 dark:bg-slate-900 p-4">
            <BidiText lang={lang} text={t(EVIDENCE_LIMITS, lang)} />
          </p>
        </div>
      </section>

      <p className="text-xs text-slate-500 dark:text-slate-400 border-t border-slate-200 dark:border-slate-800 pt-4">
        <BidiText lang={lang} text={t(SOURCE_NOTE, lang)} />
      </p>
    </div>
  );
};
