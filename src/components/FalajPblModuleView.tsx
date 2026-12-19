import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  BookOpen,
  Calculator,
  CheckCircle2,
  ClipboardCheck,
  Code2,
  Cpu,
  Lock,
  RotateCcw,
  Save,
  ShieldAlert,
  Sparkles,
  Usb,
} from 'lucide-react';
import {
  FALAJ_DRIVING_HIGHLIGHTS,
  FALAJ_INVESTIGATE_HOTSPOTS,
  FALAJ_MODULE_META,
  FALAJ_PINOUT_TABLE,
  FALAJ_PREDICT_QUESTIONS,
  FALAJ_RUBRIC,
} from '../data/falajModuleData';
import { calculateRubricTotal } from '../lib/circuitSim';
import {
  calculatePalmWaterSavings,
  FALAJ_MODIFY_STARTER_CODE,
  FALAJ_STARTER_CODE,
  FALAJ_VERIFIED_MODIFY_CODE,
  validateFalajMathAnswers,
  validateFalajModifyCode,
  type FalajModifyValidationResult,
} from '../lib/falajSim';
import { t, UI_STRINGS } from '../lib/i18n';
import { useNotebookDraft } from '../lib/useNotebookDraft';
import type { Language, MentorContext, PrimmStage } from '../types';
import { BidiText } from './BidiText';
import { FalajWorkbenchSvg } from './FalajWorkbenchSvg';
import { HardwareBridgePanel } from './HardwareBridgePanel';

const DEFAULT_FALAJ_RUBRIC: Record<string, 1 | 2 | 3 | 4> = {
  circuit: 3,
  code: 3,
  testing: 3,
  reflection: 3,
};

interface FalajPblModuleViewProps {
  lang: Language;
  mentorTier3Unlocked?: boolean;
  onOpenReference: () => void;
  onOpenMentor: (ctx: MentorContext) => void;
  onSaveNotebook: (payload: {
    lessonId: string;
    title: string;
    hypothesis: string;
    observations: string;
    reflection: string;
    rubricScores: Record<string, 1 | 2 | 3 | 4>;
  }) => Promise<boolean>;
  onGoToPortfolio: () => void;
}

type DeliverableTab = 'primm' | 'pinout' | 'math' | 'rubric';

const PRIMM_ORDER: PrimmStage[] = [
  'predict',
  'run',
  'investigate',
  'modify',
  'make',
];

export const FalajPblModuleView: React.FC<FalajPblModuleViewProps> = ({
  lang,
  mentorTier3Unlocked = false,
  onOpenReference,
  onOpenMentor,
  onSaveNotebook,
  onGoToPortfolio,
}) => {
  const [deliverableTab, setDeliverableTab] = useState<DeliverableTab>('primm');

  // PRIMM Stage state (Predict locked before Run)
  const [activeStage, setActiveStage] = useState<PrimmStage>('predict');
  const [predictDraft, setPredictDraft] = useState<Record<string, string>>({});
  const [predictSubmitted, setPredictSubmitted] = useState(false);
  const [predictScore, setPredictScore] = useState(0);
  const [predictError, setPredictError] = useState('');

  const [runInteracted, setRunInteracted] = useState(false);
  const [visitedHotspots, setVisitedHotspots] = useState<string[]>([
    FALAJ_INVESTIGATE_HOTSPOTS[0].id,
  ]);
  const [selectedHotspotId, setSelectedHotspotId] = useState<string>(
    FALAJ_INVESTIGATE_HOTSPOTS[0].id,
  );

  // Modify code challenge state with anti-farming shortcut gating
  const [codeDraft, setCodeDraft] = useState<string>(FALAJ_MODIFY_STARTER_CODE);
  const [modifyResult, setModifyResult] = useState<FalajModifyValidationResult>(
    () => validateFalajModifyCode(FALAJ_MODIFY_STARTER_CODE),
  );
  const [failedVerifyAttempts, setFailedVerifyAttempts] = useState(0);
  const [usedSolutionShortcut, setUsedSolutionShortcut] = useState(false);
  const solutionPatternUnlocked = failedVerifyAttempts >= 2 || mentorTier3Unlocked;

  // Make Notebook + Rubric state with debounced localStorage autosave
  const {
    title: nbTitle,
    setTitle: setNbTitle,
    hypothesis: nbHypothesis,
    setHypothesis: setNbHypothesis,
    observations: nbObservations,
    setObservations: setNbObservations,
    reflection: nbReflection,
    setReflection: setNbReflection,
    rubricScores,
    setRubricScores,
    savedAtTime: draftSavedAtTime,
    clearDraft,
  } = useNotebookDraft('L4-01', DEFAULT_FALAJ_RUBRIC);
  const [nbError, setNbError] = useState('');
  const [nbSaved, setNbSaved] = useState(false);
  const [savingNotebook, setSavingNotebook] = useState(false);

  // Math Exercise state (Guided 3-Step Problem + Interactive Grove Explorer)
  const [ansDailyPerPalm, setAnsDailyPerPalm] = useState('');
  const [ansPlot25Daily, setAnsPlot25Daily] = useState('');
  const [ansAnnualM3, setAnsAnnualM3] = useState('');
  const [mathChecked, setMathChecked] = useState(false);
  const [showWorkedSteps, setShowWorkedSteps] = useState(false);

  const [explorerTradL, setExplorerTradL] = useState(150);
  const [explorerReductionPct, setExplorerReductionPct] = useState(40);
  const [explorerPalms, setExplorerPalms] = useState(25);

  const explorerResult = useMemo(
    () =>
      calculatePalmWaterSavings({
        traditionalDailyPerPalmL: explorerTradL,
        reductionPct: explorerReductionPct,
        palmCount: explorerPalms,
      }),
    [explorerTradL, explorerReductionPct, explorerPalms],
  );

  const mathResult = useMemo(
    () =>
      validateFalajMathAnswers({
        dailyPerPalm: ansDailyPerPalm,
        plot25Daily: ansPlot25Daily,
        annualCubicMeters: ansAnnualM3,
      }),
    [ansDailyPerPalm, ansPlot25Daily, ansAnnualM3],
  );

  const starterLines = useMemo(() => FALAJ_STARTER_CODE.split('\n'), []);
  const activeHotspot =
    FALAJ_INVESTIGATE_HOTSPOTS.find((h) => h.id === selectedHotspotId) ??
    FALAJ_INVESTIGATE_HOTSPOTS[0];

  const rubricTally = useMemo(
    () => calculateRubricTotal(rubricScores),
    [rubricScores],
  );

  const isStageLocked = (stage: PrimmStage) =>
    stage !== 'predict' && !predictSubmitted;

  const isStageComplete = (stage: PrimmStage) => {
    switch (stage) {
      case 'predict':
        return predictSubmitted;
      case 'run':
        return runInteracted;
      case 'investigate':
        return visitedHotspots.length >= 3;
      case 'modify':
        return modifyResult.passed;
      case 'make':
        return nbSaved;
    }
  };

  const openFalajMentor = () => {
    onOpenMentor({
      id: 'pbl-l4-smart-falaj-drip',
      title: FALAJ_MODULE_META.title,
      platform: 'ESP32-WROOM-32E (3.3V Logic)',
      voltage: '3.3V Sensor / External 5V Servo / 12V Pump + Common GND',
      wiringSummary: FALAJ_PINOUT_TABLE.map(
        (r) => `${r.componentPin} -> ${r.boardPin} (${r.railOrSignal})`,
      ).join('; '),
      defaultCode: activeStage === 'modify' ? codeDraft : FALAJ_STARTER_CODE,
      quickSymptoms: [
        {
          en: 'analogRead(25) returns 0 as soon as WiFi.begin() connects for MQTT',
          ar: 'تعود دالة analogRead(25) بالقيمة 0 فور اتصال WiFi.begin() لإرسال MQTT',
        },
        {
          en: 'ESP32 reboots with Brownout detector when the GPIO18 Falaj gate servo rotates to 90°',
          ar: 'يعيد ESP32 التشغيل برسالة Brownout detector عندما يدور سيرفو بوابة الفلج GPIO18 إلى 90°',
        },
        {
          en: 'Pump relay clicks ON/OFF rapidly every second around 30% soil moisture',
          ar: 'يتذبذب ريليه المضخة بين التشغيل والإيقاف كل ثانية عند رطوبة 30%',
        },
      ],
    });
  };

  const handlePredictSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const allAnswered = FALAJ_PREDICT_QUESTIONS.every((q) =>
      Boolean(predictDraft[q.id]),
    );
    if (!allAnswered) {
      setPredictError(t(UI_STRINGS.lab.predictAllRequired, lang));
      return;
    }
    setPredictError('');
    const score = FALAJ_PREDICT_QUESTIONS.filter(
      (q) => predictDraft[q.id] === q.correctOptionId,
    ).length;
    setPredictScore(score);
    setPredictSubmitted(true);
  };

  const handleSelectHotspot = (id: string) => {
    setSelectedHotspotId(id);
    setVisitedHotspots((prev) => (prev.includes(id) ? prev : [...prev, id]));
  };

  const handleNotebookSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (
      nbTitle.trim().length < 4 ||
      nbHypothesis.trim().length < 10 ||
      nbObservations.trim().length < 10 ||
      nbReflection.trim().length < 10
    ) {
      setNbError(
        lang === 'ar'
          ? 'يرجى تعبئة عنوان التجربة والفرضية والملاحظات والتأمل (10 أحرف على الأقل لكل حقل).'
          : 'Please complete Title (4+ chars), Hypothesis, Observations, and Reflection (10+ chars each).',
      );
      return;
    }
    setNbError('');
    setSavingNotebook(true);
    try {
      const ok = await onSaveNotebook({
        lessonId: 'L4-01',
        title: nbTitle.trim(),
        hypothesis: nbHypothesis.trim(),
        observations: nbObservations.trim(),
        reflection: nbReflection.trim(),
        rubricScores,
      });
      if (ok) {
        setNbSaved(true);
        clearDraft();
      }
    } finally {
      setSavingNotebook(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Driving Question & Capstone Header */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
          <div className="space-y-2 max-w-3xl">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              <span className="font-semibold text-teal-700 dark:text-teal-400">
                {t(FALAJ_MODULE_META.code, lang)}
              </span>
              <span aria-hidden="true">·</span>
              <span dir="ltr" className="font-mono">
                {t(FALAJ_MODULE_META.hardwareLine, lang)}
              </span>
            </div>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white leading-snug">
              <BidiText text={t(FALAJ_MODULE_META.title, lang)} lang={lang} plain />
            </h1>
            <div className="rounded-lg border border-teal-200 dark:border-teal-900/70 bg-teal-50/55 dark:bg-teal-950/30 px-4 py-3 space-y-1">
              <p className="text-[11px] font-bold uppercase tracking-wide text-teal-800 dark:text-teal-300">
                {lang === 'ar' ? 'السؤال المحوري للمشروع' : 'Driving Question'}
              </p>
              <p className="text-sm sm:text-base font-medium text-slate-900 dark:text-slate-100 leading-relaxed">
                <BidiText
                  text={t(FALAJ_MODULE_META.drivingQuestion, lang)}
                  lang={lang}
                />
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={openFalajMentor}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-teal-700 hover:bg-teal-800 dark:bg-teal-500 dark:hover:bg-teal-400 text-white dark:text-slate-950 text-xs sm:text-sm font-semibold whitespace-nowrap transition-colors"
            >
              <Sparkles className="w-4 h-4" aria-hidden="true" />
              <span>
                {lang === 'ar' ? 'اسأل م. أسامة' : 'Ask Eng. Osama'}
              </span>
            </button>
            <button
              type="button"
              onClick={onOpenReference}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:border-teal-600 text-xs sm:text-sm font-medium text-slate-800 dark:text-slate-100 whitespace-nowrap"
            >
              <BookOpen className="w-4 h-4 text-teal-700 dark:text-teal-400" aria-hidden="true" />
              <span>{t(UI_STRINGS.header.openReference, lang)}</span>
            </button>
          </div>
        </div>

        {/* 4 Key Technical Metrics Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 border-t border-slate-200 dark:border-slate-800 pt-4">
          {FALAJ_DRIVING_HIGHLIGHTS.map((item) => (
            <div key={item.metric} className="space-y-0.5">
              <p className="text-base sm:text-lg font-bold font-mono text-teal-700 dark:text-teal-400 text-start">
                <bdi dir="ltr">{item.metric}</bdi>
              </p>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                {t(item.label, lang)}
              </p>
            </div>
          ))}
        </div>

        {/* 4 Student Deliverables Tab Bar */}
        <div
          role="tablist"
          aria-label={
            lang === 'ar' ? 'مخرجات وحدة الفلج الذكي' : 'Smart Falaj Student Deliverables'
          }
          className="flex flex-wrap items-center gap-1.5 p-1 rounded-lg bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 w-fit"
        >
          {(
            [
              {
                id: 'primm',
                icon: Code2,
                en: '1. PRIMM Coding Activity',
                ar: '1. نشاط PRIMM البرمجي',
              },
              {
                id: 'pinout',
                icon: Cpu,
                en: '2. Safe 3.3V vs 5V Pinout',
                ar: '2. جدول التوصيل الآمن 3.3V/5V',
              },
              {
                id: 'math',
                icon: Calculator,
                en: '3. Date-Palm Water Math',
                ar: '3. حساب توفير مياه النخيل',
              },
              {
                id: 'rubric',
                icon: ClipboardCheck,
                en: '4. 4-Level Rubric & USB',
                ar: '4. سلم التقييم ورفع USB',
              },
            ] as const
          ).map(({ id, icon: Icon, en, ar }) => {
            const active = deliverableTab === id;
            return (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setDeliverableTab(id)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs sm:text-sm font-medium whitespace-nowrap transition-colors ${
                  active
                    ? 'bg-white dark:bg-slate-800 text-teal-700 dark:text-teal-300 shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>{lang === 'ar' ? ar : en}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* ==================== DELIVERABLE 1: 5-STAGE PRIMM ACTIVITY ==================== */}
      {deliverableTab === 'primm' && (
        <div className="space-y-4">
          {/* PRIMM 5-Stage Stepper */}
          <div
            role="tablist"
            aria-label="Falaj PRIMM Stages"
            className="grid grid-cols-2 sm:grid-cols-5 gap-2"
          >
            {PRIMM_ORDER.map((stage) => {
              const locked = isStageLocked(stage);
              const done = isStageComplete(stage);
              const active = activeStage === stage;

              return (
                <button
                  key={stage}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  disabled={locked}
                  onClick={() => !locked && setActiveStage(stage)}
                  className={`flex items-center justify-between gap-2 px-3 py-2.5 rounded-lg border text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap ${
                    active
                      ? 'border-teal-600 dark:border-teal-400 bg-teal-50 dark:bg-teal-950/50 text-teal-800 dark:text-teal-200'
                      : locked
                      ? 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-400 dark:text-slate-600 cursor-not-allowed'
                      : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:border-slate-400'
                  }`}
                >
                  <span className="truncate">
                    {t(UI_STRINGS.lab.stages[stage], lang)}
                  </span>
                  {locked ? (
                    <Lock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  ) : done ? (
                    <CheckCircle2
                      className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0"
                      aria-hidden="true"
                    />
                  ) : null}
                </button>
              );
            })}
          </div>

          {/* Split-Pane 35% PRIMM Guide | 65% Interactive ESP32 Falaj Workbench */}
          <div className="grid grid-cols-1 lg:grid-cols-[minmax(320px,35%)_1fr] gap-5 items-start">
            {/* LEFT/START PANE (35%): PRIMM Guide */}
            <aside className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
              {activeStage === 'predict' && (
                <form onSubmit={handlePredictSubmit} className="space-y-4">
                  <div className="space-y-1">
                    <h2 className="text-base font-bold text-slate-900 dark:text-white">
                      {lang === 'ar'
                        ? 'المرحلة 1: توقّع سلوك نظام الفلج قبل التشغيل'
                        : 'Stage 1: Predict ESP32 Hysteresis & Safety'}
                    </h2>
                    <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                      {lang === 'ar'
                        ? 'أجب عن الأسئلة الثلاثة لفتح محاكي ESP32 التفاعلي وبث MQTT.'
                        : 'Answer all 3 engineering questions to unlock the live ESP32 Falaj simulator & MQTT monitor.'}
                    </p>
                  </div>

                  {FALAJ_PREDICT_QUESTIONS.map((q, idx) => (
                    <fieldset
                      key={q.id}
                      className="space-y-2 border-t border-slate-200 dark:border-slate-800 pt-3"
                    >
                      <legend className="text-xs sm:text-sm font-semibold text-slate-900 dark:text-white leading-snug">
                        {idx + 1}.{' '}
                        <BidiText text={t(q.prompt, lang)} lang={lang} />
                      </legend>
                      {q.codeHint && (
                        <code
                          dir="ltr"
                          className="block rounded bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 px-2.5 py-1.5 text-[11px] font-mono text-teal-800 dark:text-teal-300 text-start"
                        >
                          {q.codeHint}
                        </code>
                      )}
                      <div className="space-y-1.5">
                        {q.options.map((opt) => {
                          const selected = predictDraft[q.id] === opt.id;
                          return (
                            <label
                              key={opt.id}
                              className={`flex items-start gap-2.5 p-2.5 rounded-lg border cursor-pointer text-xs transition-colors ${
                                selected
                                  ? 'border-teal-600 dark:border-teal-400 bg-teal-50/70 dark:bg-teal-950/40 text-slate-900 dark:text-white'
                                  : 'border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-slate-400'
                              }`}
                            >
                              <input
                                type="radio"
                                name={q.id}
                                value={opt.id}
                                checked={selected}
                                onChange={() =>
                                  setPredictDraft((prev) => ({
                                    ...prev,
                                    [q.id]: opt.id,
                                  }))
                                }
                                className="mt-0.5 accent-teal-600 shrink-0"
                              />
                              <span className="leading-relaxed">
                                <BidiText text={t(opt.label, lang)} lang={lang} />
                              </span>
                            </label>
                          );
                        })}
                      </div>
                      {predictSubmitted && (
                        <p className="text-xs text-emerald-800 dark:text-emerald-300 bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900 rounded-md p-2.5 leading-relaxed">
                          <BidiText text={t(q.explanation, lang)} lang={lang} />
                        </p>
                      )}
                    </fieldset>
                  ))}

                  {predictError && (
                    <p
                      role="alert"
                      className="text-xs text-rose-700 dark:text-rose-300 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 rounded-lg p-2.5"
                    >
                      {predictError}
                    </p>
                  )}

                  {!predictSubmitted ? (
                    <button
                      type="submit"
                      className="w-full py-2.5 px-4 rounded-lg bg-teal-700 hover:bg-teal-800 dark:bg-teal-500 dark:hover:bg-teal-400 text-white dark:text-slate-950 text-sm font-semibold transition-colors"
                    >
                      {t(UI_STRINGS.lab.submitPredict, lang)}
                    </button>
                  ) : (
                    <div className="space-y-2.5">
                      <p className="text-xs font-semibold text-teal-800 dark:text-teal-300">
                        {lang === 'ar'
                          ? `النتيجة: ${predictScore} / 3 — تم فتح جميع مراحل PRIMM!`
                          : `Score: ${predictScore} / 3 — Run, Investigate, Modify & Make unlocked!`}
                      </p>
                      <button
                        type="button"
                        onClick={() => setActiveStage('run')}
                        className="w-full py-2.5 px-4 rounded-lg bg-teal-700 hover:bg-teal-800 dark:bg-teal-500 dark:hover:bg-teal-400 text-white dark:text-slate-950 text-sm font-semibold"
                      >
                        {lang === 'ar'
                          ? 'الانتقال إلى المرحلة 2: التشغيل'
                          : 'Continue to Stage 2: Run Simulator'}
                      </button>
                    </div>
                  )}
                </form>
              )}

              {activeStage === 'run' && (
                <div className="space-y-4">
                  <h2 className="text-base font-bold text-slate-900 dark:text-white">
                    {lang === 'ar'
                      ? 'المرحلة 2: تشغيل واختبار الهسترة ومهلة 15 ثانية'
                      : 'Stage 2: Run Hysteresis & 15s Timeout'}
                  </h2>
                  <ol className="space-y-2.5 text-xs sm:text-sm text-slate-700 dark:text-slate-300 list-decimal ps-5 leading-relaxed">
                    <li>
                      <BidiText
                        text={
                          lang === 'ar'
                            ? 'اختر 20% (رمل جاف) وتأكد من تشغيل المضخة وفتح بوابة GPIO18 إلى 90°.'
                            : 'Select Dry Sand (20%) and verify the pump turns ON and GPIO18 gate opens to 90°.'
                        }
                        lang={lang}
                      />
                    </li>
                    <li>
                      <BidiText
                        text={
                          lang === 'ar'
                            ? 'اسحب الرطوبة إلى 42% (داخل 30–55%) ولاحظ بقاء المضخة تعمل؛ ثم ارفعها إلى 65% لإيقافها وعُد إلى 42% لترى ثبات الإيقاف.'
                            : 'Move moisture to 42% (inside 30–55%) and observe it stays ON; move to 65% (OFF), then back to 42% (stays OFF).'
                        }
                        lang={lang}
                      />
                    </li>
                    <li>
                      <BidiText
                        text={
                          lang === 'ar'
                            ? 'اضغط "محاكاة بلوغ 15s" لترى إقفال DRY_RUN_LOCKOUT يغلق البوابة إلى 0° وينشر تنبيهاً عبر MQTT/JSON.'
                            : 'Click "Trigger 15s Timeout" to observe DRY_RUN_LOCKOUT cut the pump, close GPIO18 to 0°, and publish JSON over MQTT.'
                        }
                        lang={lang}
                      />
                    </li>
                  </ol>
                  <button
                    type="button"
                    onClick={() => {
                      setRunInteracted(true);
                      setActiveStage('investigate');
                    }}
                    className="w-full py-2.5 px-4 rounded-lg bg-teal-700 hover:bg-teal-800 dark:bg-teal-500 dark:hover:bg-teal-400 text-white dark:text-slate-950 text-sm font-semibold"
                  >
                    {lang === 'ar'
                      ? 'متابعة إلى المرحلة 3: التحقيق في الشيفرة'
                      : 'Proceed to Stage 3: Investigate Code'}
                  </button>
                </div>
              )}

              {activeStage === 'investigate' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="text-base font-bold text-slate-900 dark:text-white">
                      {lang === 'ar'
                        ? 'المرحلة 3: نقاط الفحص الهندسية'
                        : 'Stage 3: Code Hotspots'}
                    </h2>
                    <span dir="ltr" className="text-xs font-mono text-teal-700 dark:text-teal-400">
                      {visitedHotspots.length} / {FALAJ_INVESTIGATE_HOTSPOTS.length}
                    </span>
                  </div>

                  <div className="space-y-2">
                    {FALAJ_INVESTIGATE_HOTSPOTS.map((hs) => {
                      const active = hs.id === selectedHotspotId;
                      const seen = visitedHotspots.includes(hs.id);
                      return (
                        <button
                          key={hs.id}
                          type="button"
                          onClick={() => handleSelectHotspot(hs.id)}
                          className={`w-full text-start p-3 rounded-lg border transition-colors space-y-1 ${
                            active
                              ? 'border-teal-600 dark:border-teal-400 bg-teal-50/70 dark:bg-teal-950/40'
                              : 'border-slate-200 dark:border-slate-800 hover:border-slate-400'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2 text-xs">
                            <span dir="ltr" className="font-mono font-semibold text-teal-700 dark:text-teal-400">
                              {hs.lineRange}
                            </span>
                            {seen && (
                              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                            )}
                          </div>
                          <p className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white">
                            <BidiText text={t(hs.title, lang)} lang={lang} plain />
                          </p>
                        </button>
                      );
                    })}
                  </div>

                  <button
                    type="button"
                    onClick={() => setActiveStage('modify')}
                    className="w-full py-2.5 px-4 rounded-lg bg-teal-700 hover:bg-teal-800 dark:bg-teal-500 dark:hover:bg-teal-400 text-white dark:text-slate-950 text-sm font-semibold"
                  >
                    {lang === 'ar'
                      ? 'متابعة إلى المرحلة 4: تحدي التعديل'
                      : 'Proceed to Stage 4: Modify Challenge'}
                  </button>
                </div>
              )}

              {activeStage === 'modify' && (
                <div className="space-y-4">
                  <h2 className="text-base font-bold text-slate-900 dark:text-white">
                    {lang === 'ar'
                      ? 'المرحلة 4: تحدي تعديل برمجية صيف الخليج'
                      : 'Stage 4: Peak Gulf Summer Modify Challenge'}
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    <BidiText
                      text={
                        lang === 'ar'
                          ? 'عدّل الشيفرة على اليسار لتحقق المعايير الأربعة: منفذ ADC1 GPIO34، هسترة صيفية 35%–60%، مهلة تشغيل جاف 15000UL تغلق البوابة إلى 0°، ونشر JSON عبر MQTT.'
                          : 'Edit the ESP32 C++ firmware to pass all 4 engineering checks: ADC1 GPIO34, summer hysteresis (35% ON / 60% OFF), 15000UL dry-run lockout closing gate to 0°, and MQTT JSON telemetry.'
                      }
                      lang={lang}
                    />
                  </p>

                  <ul className="space-y-2">
                    {modifyResult.checks.map((c) => (
                      <li
                        key={c.id}
                        className={`flex items-start gap-2 text-xs p-2.5 rounded-lg border ${
                          c.passed
                            ? 'border-emerald-300 dark:border-emerald-900 bg-emerald-50/60 dark:bg-emerald-950/30 text-emerald-900 dark:text-emerald-200'
                            : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-700 dark:text-slate-300'
                        }`}
                      >
                        {c.passed ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" aria-hidden="true" />
                        ) : (
                          <AlertCircle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" aria-hidden="true" />
                        )}
                        <span className="leading-relaxed">
                          <BidiText text={t(c.label, lang)} lang={lang} />
                        </span>
                      </li>
                    ))}
                  </ul>

                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      disabled={!solutionPatternUnlocked}
                      title={
                        solutionPatternUnlocked
                          ? lang === 'ar'
                            ? 'إدراج الحل للمعاينة فقط (0 XP)'
                            : 'Insert reference solution for inspection only (0 XP)'
                          : lang === 'ar'
                          ? 'يُفتح بعد محاولتَي تحقق أو طلب تلميح المستوى 3 من المرشد الذكي'
                          : 'Unlocks after 2 verification attempts or Tier 3 AI Mentor hint'
                      }
                      onClick={() => {
                        if (!solutionPatternUnlocked) return;
                        setCodeDraft(FALAJ_VERIFIED_MODIFY_CODE);
                        setModifyResult(
                          validateFalajModifyCode(FALAJ_VERIFIED_MODIFY_CODE),
                        );
                        setUsedSolutionShortcut(true);
                      }}
                      className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border text-xs font-semibold ${
                        solutionPatternUnlocked
                          ? 'border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-teal-600'
                          : 'border-slate-200 dark:border-slate-800 text-slate-400 dark:text-slate-600 cursor-not-allowed'
                      }`}
                    >
                      {!solutionPatternUnlocked && (
                        <Lock className="w-3 h-3 shrink-0" aria-hidden="true" />
                      )}
                      <span>{t(UI_STRINGS.lab.applyHint, lang)}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setCodeDraft(FALAJ_MODIFY_STARTER_CODE);
                        setModifyResult(
                          validateFalajModifyCode(FALAJ_MODIFY_STARTER_CODE),
                        );
                        setUsedSolutionShortcut(false);
                      }}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-400"
                    >
                      <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{t(UI_STRINGS.lab.resetStarter, lang)}</span>
                    </button>
                  </div>

                  {!solutionPatternUnlocked && (
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      {lang === 'ar'
                        ? `نمط الحل يُفتح بعد محاولتَي تحقق (${failedVerifyAttempts}/2) أو تلميح المستوى 3 من م. أسامة.`
                        : `Insert Solution Pattern unlocks after 2 verify attempts (${failedVerifyAttempts}/2) or Tier 3 AI Mentor hint.`}
                    </p>
                  )}

                  {usedSolutionShortcut && (
                    <div
                      role="status"
                      className="rounded-lg border border-amber-300 dark:border-amber-800 bg-amber-50/80 dark:bg-amber-950/35 p-2.5 text-xs text-amber-950 dark:text-amber-200"
                    >
                      {lang === 'ar'
                        ? 'تم إدراج الحل المرجعي للمعاينة فقط (0 XP). أعد ضبط الشيفرة وحلها بنفسك للتحقق الذاتي.'
                        : 'Reference solution inserted for inspection only (0 XP). Reset code and solve independently for full credit.'}
                    </div>
                  )}

                  {modifyResult.passed && (
                    <button
                      type="button"
                      onClick={() => setActiveStage('make')}
                      className="w-full py-2.5 px-4 rounded-lg bg-teal-700 hover:bg-teal-800 dark:bg-teal-500 dark:hover:bg-teal-400 text-white dark:text-slate-950 text-sm font-semibold"
                    >
                      {lang === 'ar'
                        ? 'ممتاز! متابعة إلى المرحلة 5: البناء والتوثيق'
                        : 'All 4 Passed! Continue to Stage 5: Make'}
                    </button>
                  )}
                </div>
              )}

              {activeStage === 'make' && (
                <div className="space-y-3">
                  <h2 className="text-base font-bold text-slate-900 dark:text-white">
                    {lang === 'ar'
                      ? 'المرحلة 5: دفتر المختبر الهندسي والتقييم الذاتي'
                      : 'Stage 5: Digital Lab Notebook & Rubric'}
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    <BidiText
                      text={
                        lang === 'ar'
                          ? 'وثّق نتائج معايرة GPIO34 واختبار مهلة الأمان 15 ثانية وحسابات توفير 40% من مياه النخيل، ثم احفظ دفترك مباشرة في ملفك الهندسي.'
                          : 'Document your GPIO34 calibration, 15s dry-run lockout test, and 40% date-palm water savings math, then score your build on the 4-level rubric.'
                      }
                      lang={lang}
                    />
                  </p>
                  {nbSaved && (
                    <div className="rounded-lg border border-emerald-300 dark:border-emerald-900 bg-emerald-50/70 dark:bg-emerald-950/35 p-3 space-y-2 text-xs text-emerald-900 dark:text-emerald-200">
                      <p className="font-semibold">
                        {lang === 'ar'
                          ? 'تم حفظ دفتر مختبر الفلج الذكي في ملفك الهندسي!'
                          : 'Smart Falaj Lab Notebook saved to your Engineering Portfolio!'}
                      </p>
                      <button
                        type="button"
                        onClick={onGoToPortfolio}
                        className="font-bold text-teal-800 dark:text-teal-300 hover:underline"
                      >
                        {lang === 'ar' ? 'عرض ملفي وإنجازاتي →' : 'View Portfolio →'}
                      </button>
                    </div>
                  )}
                </div>
              )}
            </aside>

            {/* RIGHT/END PANE (65%): Dynamic Workbench per PRIMM Stage */}
            <section className="space-y-4">
              {(activeStage === 'predict' || activeStage === 'run') && (
                <div className="space-y-4">
                  {activeStage === 'predict' && !predictSubmitted ? (
                    <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
                      <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                        <span dir="ltr" className="font-mono font-semibold text-teal-700 dark:text-teal-400">
                          falaj_drip_controller.ino (Read-Only Preview)
                        </span>
                        <span className="inline-flex items-center gap-1 text-amber-700 dark:text-amber-400 font-semibold">
                          <Lock className="w-3.5 h-3.5" aria-hidden="true" />
                          {lang === 'ar'
                            ? 'أجب عن التوقعات لفتح المحاكي'
                            : 'Complete Predict to unlock live simulator'}
                        </span>
                      </div>
                      <pre
                        dir="ltr"
                        className="rounded-lg bg-slate-950 border border-slate-800 p-4 text-xs font-mono text-slate-100 overflow-x-auto leading-6 max-h-[460px] text-start"
                      >
                        <code>{FALAJ_STARTER_CODE}</code>
                      </pre>
                    </div>
                  ) : (
                    <FalajWorkbenchSvg
                      lang={lang}
                      onInteract={() => setRunInteracted(true)}
                    />
                  )}
                </div>
              )}

              {activeStage === 'investigate' && (
                <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
                  {/* Active Hotspot Callout */}
                  <div className="rounded-lg border border-teal-200 dark:border-teal-900 bg-teal-50/60 dark:bg-teal-950/35 p-4 space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                        <BidiText
                          text={t(activeHotspot.title, lang)}
                          lang={lang}
                          plain
                        />
                      </h3>
                      <span dir="ltr" className="text-xs font-mono font-semibold text-teal-700 dark:text-teal-400">
                        {activeHotspot.lineRange}
                      </span>
                    </div>
                    <code
                      dir="ltr"
                      className="block rounded bg-slate-950 text-teal-300 px-3 py-2 text-xs font-mono overflow-x-auto text-start"
                    >
                      {activeHotspot.codeExcerpt}
                    </code>
                    <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                      <BidiText
                        text={t(activeHotspot.explanation, lang)}
                        lang={lang}
                      />
                    </p>
                  </div>

                  {/* Full Numbered Annotated ESP32 Sketch */}
                  <div
                    dir="ltr"
                    className="rounded-lg bg-slate-950 border border-slate-800 p-4 font-mono text-xs overflow-x-auto max-h-[400px] overflow-y-auto text-start"
                  >
                    {starterLines.map((line, i) => (
                      <div key={i} className="flex gap-4 leading-6">
                        <span className="w-7 text-end text-slate-600 select-none shrink-0">
                          {i + 1}
                        </span>
                        <span className="text-slate-100 whitespace-pre">
                          {line}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {activeStage === 'modify' && (
                <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span dir="ltr" className="text-xs font-mono font-semibold text-teal-700 dark:text-teal-400">
                      falaj_summer_modify.ino (ESP32 C++)
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        const res = validateFalajModifyCode(codeDraft);
                        setModifyResult(res);
                        if (!res.passed) setFailedVerifyAttempts((n) => n + 1);
                      }}
                      className="px-3.5 py-1.5 rounded-lg bg-teal-700 hover:bg-teal-800 dark:bg-teal-500 dark:hover:bg-teal-400 text-white dark:text-slate-950 text-xs font-semibold"
                    >
                      {t(UI_STRINGS.lab.runAndVerify, lang)}
                    </button>
                  </div>
                  <textarea
                    dir="ltr"
                    spellCheck={false}
                    rows={20}
                    value={codeDraft}
                    onChange={(e) => {
                      const next = e.target.value;
                      setCodeDraft(next);
                      setModifyResult(validateFalajModifyCode(next));
                    }}
                    aria-label="Editable ESP32 Smart Falaj C++ code challenge"
                    className="w-full rounded-lg bg-slate-950 border border-slate-800 p-4 font-mono text-xs text-slate-100 leading-6 focus:outline-none focus:border-teal-500 text-start"
                  />
                </div>
              )}

              {activeStage === 'make' && (
                <form
                  onSubmit={handleNotebookSubmit}
                  className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-5"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="sm:col-span-2 space-y-1.5">
                      <label className="block text-xs font-semibold text-slate-800 dark:text-slate-200">
                        {t(UI_STRINGS.lab.notebookTitleLabel, lang)}
                      </label>
                      <input
                        type="text"
                        value={nbTitle}
                        onChange={(e) => setNbTitle(e.target.value)}
                        placeholder={
                          lang === 'ar'
                            ? 'مثال: اختبار بوابة الفلج الذكية ومهلة الأمان 15 ثانية'
                            : 'e.g., Smart Falaj Hysteresis & 15s Dry-Run Field Test'
                        }
                        className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-slate-100"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="block text-xs font-semibold text-slate-800 dark:text-slate-200">
                        {t(UI_STRINGS.lab.hypothesisLabel, lang)}
                      </label>
                      <textarea
                        rows={3}
                        value={nbHypothesis}
                        onChange={(e) => setNbHypothesis(e.target.value)}
                        className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-slate-100"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="block text-xs font-semibold text-slate-800 dark:text-slate-200">
                        {t(UI_STRINGS.lab.observationsLabel, lang)}
                      </label>
                      <textarea
                        rows={3}
                        value={nbObservations}
                        onChange={(e) => setNbObservations(e.target.value)}
                        className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-slate-100"
                      />
                    </div>
                    <div className="sm:col-span-2 space-y-1.5">
                      <label className="block text-xs font-semibold text-slate-800 dark:text-slate-200">
                        {t(UI_STRINGS.lab.reflectionLabel, lang)}
                      </label>
                      <textarea
                        rows={3}
                        value={nbReflection}
                        onChange={(e) => setNbReflection(e.target.value)}
                        className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-slate-100"
                      />
                    </div>
                  </div>

                  {/* Interactive 4-Level Self-Assessment Rubric */}
                  <div className="space-y-3 border-t border-slate-200 dark:border-slate-800 pt-4">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                        {t(UI_STRINGS.lab.rubricHeading, lang)}
                      </h3>
                      <span dir="ltr" className="font-mono text-sm font-bold text-teal-700 dark:text-teal-400">
                        {rubricTally.total} / {rubricTally.max} ({rubricTally.percent}%)
                      </span>
                    </div>

                    {FALAJ_RUBRIC.map((criterion) => (
                      <div key={criterion.id} className="space-y-2">
                        <p className="text-xs sm:text-sm font-semibold text-slate-800 dark:text-slate-200">
                          <BidiText text={t(criterion.title, lang)} lang={lang} />
                        </p>
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
                          {criterion.levels.map((lvl) => {
                            const selected = rubricScores[criterion.id] === lvl.level;
                            return (
                              <button
                                key={lvl.level}
                                type="button"
                                aria-pressed={selected}
                                onClick={() =>
                                  setRubricScores((prev) => ({
                                    ...prev,
                                    [criterion.id]: lvl.level,
                                  }))
                                }
                                className={`text-start p-2.5 rounded-lg border text-xs space-y-1 transition-colors ${
                                  selected
                                    ? 'border-teal-600 dark:border-teal-400 bg-teal-50 dark:bg-teal-950/50 text-slate-900 dark:text-white'
                                    : 'border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950 text-slate-600 dark:text-slate-400'
                                }`}
                              >
                                <p className="font-bold text-teal-700 dark:text-teal-400">
                                  {t(lvl.label, lang)}
                                </p>
                                <p className="leading-snug">
                                  <BidiText text={t(lvl.descriptor, lang)} lang={lang} />
                                </p>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    ))}
                  </div>

                  {nbError && (
                    <p
                      role="alert"
                      className="text-xs text-rose-700 dark:text-rose-300 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 rounded-lg p-3"
                    >
                      {nbError}
                    </p>
                  )}

                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="text-xs text-slate-500 dark:text-slate-400">
                      {draftSavedAtTime ? (
                        <span role="status" className="inline-flex items-center gap-1.5">
                          <span>{lang === 'ar' ? 'تم حفظ المسودة الساعة' : 'Draft saved at'}</span>
                          <span dir="ltr" className="font-mono tabular-nums font-semibold text-teal-700 dark:text-teal-400">
                            {draftSavedAtTime}
                          </span>
                        </span>
                      ) : (
                        <span>
                          {lang === 'ar'
                            ? 'تُحفظ المسودة تلقائياً أثناء الكتابة'
                            : 'Draft autosaves as you type'}
                        </span>
                      )}
                    </div>
                    <button
                      type="submit"
                      disabled={savingNotebook}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-teal-700 hover:bg-teal-800 dark:bg-teal-500 dark:hover:bg-teal-400 text-white dark:text-slate-950 text-sm font-semibold disabled:opacity-60"
                    >
                      <Save className="w-4 h-4" aria-hidden="true" />
                      <span>{t(UI_STRINGS.lab.saveNotebook, lang)}</span>
                    </button>
                  </div>
                </form>
              )}
            </section>
          </div>
        </div>
      )}

      {/* ==================== DELIVERABLE 2: SAFE 3.3V VS 5V PINOUT TABLE ==================== */}
      {deliverableTab === 'pinout' && (
        <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 space-y-5">
          <div className="space-y-1.5">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              {lang === 'ar'
                ? 'جدول التوصيل الآمن: عزل منطق 3.3V عن طاقة 5V و 12V'
                : 'Safe 3.3V vs. 5V Pinout & Power Isolation Table'}
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              <BidiText
                text={
                  lang === 'ar'
                    ? 'تعمل شريحة ESP32 بجهد 3.3V كحد أقصى؛ لذا يُفصل خط تغذية السيرفو 5V وخط المضخة 12V مع توحيد خط GND المشترك.'
                    : 'ESP32 GPIOs are strictly 3.3V max. Separate high-current 5V servo and 12V pump rails from ESP32 3V3 while bonding a common GND star bus.'
                }
                lang={lang}
              />
            </p>
          </div>

          <div className="rounded-lg border border-amber-300 dark:border-amber-800 bg-amber-50/70 dark:bg-amber-950/30 p-4 flex items-start gap-2.5 text-xs sm:text-sm text-amber-950 dark:text-amber-200">
            <ShieldAlert className="w-5 h-5 shrink-0 mt-0.5 text-amber-600 dark:text-amber-400" aria-hidden="true" />
            <p className="leading-relaxed">
              <BidiText
                text={
                  lang === 'ar'
                    ? 'قواعد ذهبية: (1) وصّل مجس الرطوبة السعوي بجهد 3V3 ومنفذ ADC1 GPIO34 (تجنّب ADC2 أثناء Wi-Fi/MQTT). (2) لا تغذِّ سيرفو GPIO18 من منفذ ESP32 3V3 أبداً. (3) اربط خط GND مشتركاً بين جميع المصادر.'
                    : 'Golden Rules: (1) Power Capacitive Soil Sensor v1.2 from 3V3 and read on ADC1 GPIO34 (never ADC2 with Wi-Fi/MQTT). (2) Power GPIO18 servo from external 5V/2A PSU. (3) Always tie all GND rails together.'
                }
                lang={lang}
              />
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 dark:border-slate-800 overflow-x-auto">
            <table className="w-full text-start border-collapse text-xs sm:text-sm">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300">
                  <th className="py-3 px-4 text-start font-semibold">
                    {lang === 'ar' ? 'المكوّن والطرف' : 'Component & Pin'}
                  </th>
                  <th className="py-3 px-4 text-start font-semibold">
                    {lang === 'ar' ? 'منفذ ESP32 / المسار' : 'ESP32 Pin / Rail'}
                  </th>
                  <th className="py-3 px-4 text-start font-semibold">
                    {lang === 'ar' ? 'نطاق الجهد' : 'Voltage Domain'}
                  </th>
                  <th className="py-3 px-4 text-start font-semibold">
                    {lang === 'ar' ? 'ملاحظة السلامة الهندسية' : 'Engineering Safety Note'}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {FALAJ_PINOUT_TABLE.map((row, idx) => (
                  <tr key={idx} className="align-top">
                    <td dir="ltr" className="py-3 px-4 font-mono text-xs text-slate-900 dark:text-slate-100 text-start">
                      {row.componentPin}
                    </td>
                    <td dir="ltr" className="py-3 px-4 font-mono text-xs font-semibold text-teal-700 dark:text-teal-400 text-start">
                      {row.boardPin}
                    </td>
                    <td dir="ltr" className="py-3 px-4 font-mono text-xs text-start">
                      <span
                        className={
                          row.voltageDomain === '3.3V'
                            ? 'text-teal-700 dark:text-teal-300 font-semibold'
                            : row.voltageDomain === '5V_EXT'
                            ? 'text-amber-700 dark:text-amber-300 font-semibold'
                            : row.voltageDomain === '12V_ISO'
                            ? 'text-rose-700 dark:text-rose-300 font-semibold'
                            : 'text-slate-600 dark:text-slate-300 font-semibold'
                        }
                      >
                        {row.railOrSignal}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                      <BidiText text={t(row.note, lang)} lang={lang} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* ==================== DELIVERABLE 3: DATE-PALM WATER SAVINGS MATH EXERCISE ==================== */}
      {deliverableTab === 'math' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Guided 3-Step Checked Math Exercise */}
          <section className="lg:col-span-7 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 space-y-5">
            <div className="space-y-1.5">
              <div className="flex items-center gap-2 text-xs font-semibold text-teal-700 dark:text-teal-400">
                <Calculator className="w-4 h-4" aria-hidden="true" />
                <span>
                  {lang === 'ar'
                    ? 'التمرين الرياضي الهندسي · توفير 40% من مياه النخيل'
                    : 'Engineering Math Exercise · 40% Date-Palm Water Reduction'}
                </span>
              </div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                {lang === 'ar'
                  ? 'احسب التوفير اليومي والسنوي للمياه لكل نخلة'
                  : 'Calculate Daily & Annual Water Saved per Date Palm'}
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                <BidiText
                  text={
                    lang === 'ar'
                      ? 'المعطيات الميدانية: تستهلك النخلة الناضجة بالري التقليدي بالغمر 150 L/day. يخفض نظام الفلج والتنقيط الذكي الهدر بنسبة 40% في مزرعة تضم 25 نخلة.'
                      : 'Field Scenario: A mature Gulf date palm consumes 150 L/day under traditional open flood irrigation. Our Smart Falaj + Drip Hysteresis controller cuts waste by 40% across a 25-palm oasis plot.'
                  }
                  lang={lang}
                />
              </p>
            </div>

            <div className="space-y-4">
              {/* Step 1 */}
              <div className="space-y-1.5">
                <label
                  htmlFor="math-q1"
                  className="block text-xs sm:text-sm font-semibold text-slate-900 dark:text-white"
                >
                  {lang === 'ar'
                    ? '1. كم لتراً من المياه نُوفّر يومياً لكل نخلة واحدة (40% من 150 L/day)؟'
                    : '1. Daily liters saved per mature date palm (40% of 150 L/day):'}
                </label>
                <div className="flex items-center gap-2">
                  <input
                    id="math-q1"
                    type="number"
                    step="0.1"
                    dir="ltr"
                    value={ansDailyPerPalm}
                    onChange={(e) => {
                      setAnsDailyPerPalm(e.target.value);
                      setMathChecked(false);
                    }}
                    placeholder="e.g. 60"
                    className="w-40 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 font-mono text-sm text-slate-900 dark:text-slate-100"
                  />
                  <span dir="ltr" className="text-xs font-mono text-slate-500">
                    L / palm / day
                  </span>
                  {mathChecked && (
                    <span
                      className={`text-xs font-semibold ${
                        mathResult.q1Correct
                          ? 'text-emerald-600 dark:text-emerald-400'
                          : 'text-rose-600 dark:text-rose-400'
                      }`}
                    >
                      {mathResult.q1Correct
                        ? lang === 'ar'
                          ? '✓ صحيح (60 L)'
                          : '✓ Correct (60 L)'
                        : lang === 'ar'
                        ? 'راجع: 150 × 0.40'
                        : 'Check: 150 × 0.40'}
                    </span>
                  )}
                </div>
              </div>

              {/* Step 2 */}
              <div className="space-y-1.5">
                <label
                  htmlFor="math-q2"
                  className="block text-xs sm:text-sm font-semibold text-slate-900 dark:text-white"
                >
                  {lang === 'ar'
                    ? '2. كم لتراً يومياً توفرها مزرعة تضم 25 نخلة؟'
                    : '2. Total daily liters saved across a 25-palm Falaj plot:'}
                </label>
                <div className="flex items-center gap-2">
                  <input
                    id="math-q2"
                    type="number"
                    step="1"
                    dir="ltr"
                    value={ansPlot25Daily}
                    onChange={(e) => {
                      setAnsPlot25Daily(e.target.value);
                      setMathChecked(false);
                    }}
                    placeholder="e.g. 1500"
                    className="w-40 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 font-mono text-sm text-slate-900 dark:text-slate-100"
                  />
                  <span dir="ltr" className="text-xs font-mono text-slate-500">
                    L / day
                  </span>
                  {mathChecked && (
                    <span
                      className={`text-xs font-semibold ${
                        mathResult.q2Correct
                          ? 'text-emerald-600 dark:text-emerald-400'
                          : 'text-rose-600 dark:text-rose-400'
                      }`}
                    >
                      {mathResult.q2Correct
                        ? lang === 'ar'
                          ? '✓ صحيح (1500 L)'
                          : '✓ Correct (1500 L)'
                        : lang === 'ar'
                        ? 'راجع: 60 × 25'
                        : 'Check: 60 × 25'}
                    </span>
                  )}
                </div>
              </div>

              {/* Step 3 */}
              <div className="space-y-1.5">
                <label
                  htmlFor="math-q3"
                  className="block text-xs sm:text-sm font-semibold text-slate-900 dark:text-white"
                >
                  {lang === 'ar'
                    ? '3. كم متراً مكعباً (m³) توفره المزرعة سنوياً (365 يوماً، حيث 1 m³ = 1000 L)؟'
                    : '3. Annual cubic meters (m³) saved over 365 days (1 m³ = 1000 L):'}
                </label>
                <div className="flex items-center gap-2">
                  <input
                    id="math-q3"
                    type="number"
                    step="0.1"
                    dir="ltr"
                    value={ansAnnualM3}
                    onChange={(e) => {
                      setAnsAnnualM3(e.target.value);
                      setMathChecked(false);
                    }}
                    placeholder="e.g. 547.5"
                    className="w-40 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 font-mono text-sm text-slate-900 dark:text-slate-100"
                  />
                  <span dir="ltr" className="text-xs font-mono text-slate-500">
                    m³ / year
                  </span>
                  {mathChecked && (
                    <span
                      className={`text-xs font-semibold ${
                        mathResult.q3Correct
                          ? 'text-emerald-600 dark:text-emerald-400'
                          : 'text-rose-600 dark:text-rose-400'
                      }`}
                    >
                      {mathResult.q3Correct
                        ? lang === 'ar'
                          ? '✓ صحيح (547.5 m³)'
                          : '✓ Correct (547.5 m³)'
                        : lang === 'ar'
                        ? 'راجع: (1500 × 365) / 1000'
                        : 'Check: (1500 × 365) / 1000'}
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => setMathChecked(true)}
                className="px-4 py-2 rounded-lg bg-teal-700 hover:bg-teal-800 dark:bg-teal-500 dark:hover:bg-teal-400 text-white dark:text-slate-950 text-xs sm:text-sm font-semibold"
              >
                {lang === 'ar' ? 'التحقق من الحسابات' : 'Check Calculations'}
              </button>
              <button
                type="button"
                onClick={() => setShowWorkedSteps((v) => !v)}
                className="px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-teal-600"
              >
                {showWorkedSteps
                  ? lang === 'ar'
                    ? 'إخفاء خطوات الحل'
                    : 'Hide Worked Formula'
                  : lang === 'ar'
                  ? 'عرض المعادلات المرجعية'
                  : 'Show Worked Formula'}
              </button>
              {mathChecked && (
                <span
                  dir="ltr"
                  className="text-xs font-mono font-bold text-teal-700 dark:text-teal-400"
                >
                  Score: {mathResult.score} / {mathResult.total}
                </span>
              )}
            </div>

            {showWorkedSteps && (
              <div
                dir="ltr"
                className="rounded-lg bg-slate-950 border border-slate-800 p-4 font-mono text-xs text-slate-200 space-y-1.5 text-start"
              >
                <p className="text-teal-400 font-semibold">
                  // Step-by-Step Gulf Date-Palm Conservation Math
                </p>
                <p>Saved_per_palm = 150 L/day × 0.40 = 60.0 L/day (Smart delivery = 90 L/day)</p>
                <p>Saved_plot_day = 60.0 L/day × 25 palms = 1,500 L/day</p>
                <p>Saved_annual   = (1,500 L/day × 365 days) / 1,000 = 547.5 m³/year</p>
              </div>
            )}
          </section>

          {/* Interactive Gulf Oasis Grove Explorer */}
          <aside className="lg:col-span-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              {lang === 'ar'
                ? 'حاسبة محاكاة واحة النخيل الخليجية'
                : 'Interactive Gulf Oasis Grove Explorer'}
            </h3>

            <div className="space-y-3 text-xs">
              <div className="space-y-1">
                <div className="flex justify-between">
                  <span className="font-semibold text-slate-700 dark:text-slate-300">
                    {lang === 'ar' ? 'عدد أشجار النخيل' : 'Date-Palm Trees in Plot'}
                  </span>
                  <span dir="ltr" className="font-mono font-bold text-teal-700 dark:text-teal-400">
                    {explorerPalms} palms
                  </span>
                </div>
                <input
                  type="range"
                  min={5}
                  max={200}
                  step={5}
                  value={explorerPalms}
                  onChange={(e) => setExplorerPalms(Number(e.target.value))}
                  className="w-full accent-teal-600"
                />
              </div>

              <div className="space-y-1">
                <div className="flex justify-between">
                  <span className="font-semibold text-slate-700 dark:text-slate-300">
                    {lang === 'ar'
                      ? 'الاستهلاك التقليدي للنخلة'
                      : 'Traditional Flood Baseline'}
                  </span>
                  <span dir="ltr" className="font-mono font-bold text-teal-700 dark:text-teal-400">
                    {explorerTradL} L/day
                  </span>
                </div>
                <input
                  type="range"
                  min={80}
                  max={220}
                  step={10}
                  value={explorerTradL}
                  onChange={(e) => setExplorerTradL(Number(e.target.value))}
                  className="w-full accent-teal-600"
                />
              </div>

              <div className="space-y-1">
                <div className="flex justify-between">
                  <span className="font-semibold text-slate-700 dark:text-slate-300">
                    {lang === 'ar' ? 'نسبة خفض الهدر بالتنقيط' : 'Drip Waste Reduction'}
                  </span>
                  <span dir="ltr" className="font-mono font-bold text-teal-700 dark:text-teal-400">
                    {explorerReductionPct}%
                  </span>
                </div>
                <input
                  type="range"
                  min={15}
                  max={60}
                  step={5}
                  value={explorerReductionPct}
                  onChange={(e) => setExplorerReductionPct(Number(e.target.value))}
                  className="w-full accent-teal-600"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-2 border-t border-slate-200 dark:border-slate-800">
              <div className="rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-3">
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  {lang === 'ar' ? 'توفير النخلة يومياً' : 'Saved / Palm / Day'}
                </p>
                <p dir="ltr" className="text-lg font-bold font-mono text-teal-700 dark:text-teal-400 text-start">
                  {explorerResult.dailySavedPerPalmL} L
                </p>
              </div>
              <div className="rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-3">
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  {lang === 'ar' ? 'الري الذكي للنخلة' : 'Smart Dose / Palm'}
                </p>
                <p dir="ltr" className="text-lg font-bold font-mono text-slate-900 dark:text-white text-start">
                  {explorerResult.smartDailyPerPalmL} L
                </p>
              </div>
              <div className="rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-3">
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  {lang === 'ar' ? 'توفير المزرعة يومياً' : 'Plot Saved / Day'}
                </p>
                <p dir="ltr" className="text-lg font-bold font-mono text-emerald-700 dark:text-emerald-400 text-start">
                  {explorerResult.dailySavedPlotL.toLocaleString()} L
                </p>
              </div>
              <div className="rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-3">
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  {lang === 'ar' ? 'التوفير السنوي' : 'Annual Conservation'}
                </p>
                <p dir="ltr" className="text-lg font-bold font-mono text-amber-700 dark:text-amber-400 text-start">
                  {explorerResult.annualSavedCubicMeters.toLocaleString()} m³
                </p>
              </div>
            </div>
          </aside>
        </div>
      )}

      {/* ==================== DELIVERABLE 4: 4-LEVEL ENGINEERING RUBRIC & HARDWARE BRIDGE ==================== */}
      {deliverableTab === 'rubric' && (
        <div className="space-y-5">
          <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 space-y-4">
            <div className="space-y-1">
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                {lang === 'ar'
                  ? 'سلم التقييم الهندسي رباعي المستويات (نظام الفلج الذكي)'
                  : '4-Level Engineering Rubric — Smart Falaj & Precision Drip Controller'}
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-400">
                {lang === 'ar'
                  ? 'استخدم هذا السلم لمراجعة سلامة الدائرة والهسترة ومهلة الأمان وحسابات توفير المياه قبل تسليم مشروع التخرج.'
                  : 'Use this criterion matrix to self-audit 3.3V/5V safety, hysteresis, 15s dry-run lockout, and 40% water-savings evidence.'}
              </p>
            </div>

            <div className="space-y-4">
              {FALAJ_RUBRIC.map((criterion) => (
                <div
                  key={criterion.id}
                  className="rounded-lg border border-slate-200 dark:border-slate-800 p-4 space-y-2.5"
                >
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                    <BidiText text={t(criterion.title, lang)} lang={lang} />
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                    {criterion.levels.map((lvl) => (
                      <div
                        key={lvl.level}
                        className="rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-3 space-y-1 text-xs"
                      >
                        <p className="font-bold text-teal-700 dark:text-teal-400">
                          {t(lvl.label, lang)}
                        </p>
                        <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
                          <BidiText text={t(lvl.descriptor, lang)} lang={lang} />
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </section>

          <HardwareBridgePanel
            lang={lang}
            projectId="pbl-l4-smart-falaj-precision-drip"
            titleEn="Smart Falaj & Precision Drip Controller"
            platform="ESP32-WROOM-32E (3.3V)"
            voltage="3.3V Logic / External 5V Servo / 12V Pump"
            code={activeStage === 'modify' ? codeDraft : FALAJ_STARTER_CODE}
            wiringTable={FALAJ_PINOUT_TABLE}
          />
        </div>
      )}

      {/* Always-available compact USB Bridge footer when on PRIMM/Pinout/Math tabs */}
      {deliverableTab !== 'rubric' && (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-5 py-3.5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs sm:text-sm text-slate-700 dark:text-slate-300">
            <Usb className="w-4 h-4 text-teal-700 dark:text-teal-400 shrink-0" aria-hidden="true" />
            <span>
              {lang === 'ar'
                ? 'جاهز لتجربة المشروع على لوحة ESP32 حقيقية؟'
                : 'Ready to flash this sketch onto a physical ESP32 kit?'}
            </span>
          </div>
          <button
            type="button"
            onClick={() => setDeliverableTab('rubric')}
            className="text-xs sm:text-sm font-semibold text-teal-700 dark:text-teal-400 hover:underline whitespace-nowrap"
          >
            {lang === 'ar'
              ? 'فتح جسر WebSerial وتنزيل .ino ←'
              : 'Open WebSerial USB & .ino Download →'}
          </button>
        </div>
      )}
    </div>
  );
};
