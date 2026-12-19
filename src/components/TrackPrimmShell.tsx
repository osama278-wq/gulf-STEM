import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  BookOpen,
  CheckCircle2,
  Code2,
  Lock,
  Play,
  RotateCcw,
  Save,
  Sparkles,
} from 'lucide-react';
import type {
  BilingualText,
  CodeHotspot,
  Language,
  ModulePrimmRecord,
  PredictQuestion,
  PrimmStage,
  RubricCriterion,
} from '../types';
import type { TrackModifyValidation } from '../data/track23PrimmData';
import { calculateRubricTotal } from '../lib/circuitSim';
import { t, UI_STRINGS } from '../lib/i18n';
import { useNotebookDraft } from '../lib/useNotebookDraft';
import { BidiText } from './BidiText';

const PRIMM_ORDER: PrimmStage[] = ['predict', 'run', 'investigate', 'modify', 'make'];

const DEFAULT_RUBRIC: Record<string, 1 | 2 | 3 | 4> = {
  circuit: 3,
  code: 3,
  testing: 3,
  reflection: 3,
};

interface TrackPrimmShellProps {
  lang: Language;
  lessonId: string;
  trackCode: BilingualText;
  hardwareLine: string;
  title: BilingualText;
  badgeName: BilingualText;
  sketchFilename: string;
  modifyFilename: string;
  predictQuestions: PredictQuestion[];
  investigateSketch: string;
  hotspots: CodeHotspot[];
  modifyTitle: BilingualText;
  modifyBody: BilingualText;
  modifyStarterCode: string;
  modifySolutionCode: string;
  validateModify: (code: string) => TrackModifyValidation;
  rubric: RubricCriterion[];
  notebookPlaceholders: {
    title: BilingualText;
    hypothesis: BilingualText;
    observations: BilingualText;
    reflection: BilingualText;
  };
  calibrationSummary: Array<{ label: string; value: string }>;
  primmRecord?: ModulePrimmRecord;
  mentorTier3Unlocked?: boolean;
  onTrackPrimmStage?: (
    stage: 'predict' | 'modify' | 'make',
    opts?: { score?: number; usedSolutionShortcut?: boolean },
  ) => Promise<void>;
  onSaveNotebook?: (payload: {
    lessonId: string;
    title: string;
    hypothesis: string;
    observations: string;
    reflection: string;
    rubricScores: Record<string, 1 | 2 | 3 | 4>;
  }) => Promise<boolean>;
  onGoToPortfolio?: () => void;
  onOpenMentor: (currentCode: string) => void;
  onOpenReference: () => void;
  /** The full interactive hardware simulator rendered in Stage 2 (Run) */
  runWorkbench: React.ReactNode;
  /** Optional footer tools such as WebSerial HardwareBridgePanel rendered beneath the PRIMM workspace */
  footerTools?: React.ReactNode;
}

export const TrackPrimmShell: React.FC<TrackPrimmShellProps> = ({
  lang,
  lessonId,
  trackCode,
  hardwareLine,
  title,
  badgeName,
  sketchFilename,
  modifyFilename,
  predictQuestions,
  investigateSketch,
  hotspots,
  modifyTitle,
  modifyBody,
  modifyStarterCode,
  modifySolutionCode,
  validateModify,
  rubric,
  notebookPlaceholders,
  calibrationSummary,
  primmRecord,
  mentorTier3Unlocked = false,
  onTrackPrimmStage,
  onSaveNotebook,
  onGoToPortfolio,
  onOpenMentor,
  onOpenReference,
  runWorkbench,
  footerTools,
}) => {
  const [predictSubmitted, setPredictSubmitted] = useState<boolean>(
    Boolean(primmRecord?.predictSubmitted),
  );
  const [activeStage, setActiveStage] = useState<PrimmStage>(
    primmRecord?.predictSubmitted ? 'run' : 'predict',
  );
  const [predictDraft, setPredictDraft] = useState<Record<string, string>>({});
  const [predictScore, setPredictScore] = useState<number>(primmRecord?.predictScore ?? 0);
  const [predictError, setPredictError] = useState('');

  const [runVisited, setRunVisited] = useState<boolean>(Boolean(primmRecord?.predictSubmitted));
  const [selectedHotspotId, setSelectedHotspotId] = useState<string>(hotspots[0].id);
  const [visitedHotspots, setVisitedHotspots] = useState<string[]>([hotspots[0].id]);

  // Modify state with anti-farming shortcut gating
  const [codeDraft, setCodeDraft] = useState<string>(modifyStarterCode);
  const [modifyResult, setModifyResult] = useState<TrackModifyValidation>(() =>
    validateModify(modifyStarterCode),
  );
  const [modifyPassed, setModifyPassed] = useState<boolean>(Boolean(primmRecord?.modifyPassed));
  const [usedSolutionShortcut, setUsedSolutionShortcut] = useState<boolean>(
    Boolean(primmRecord?.modifyUsedSolutionShortcut),
  );
  const [failedVerifyAttempts, setFailedVerifyAttempts] = useState<number>(0);

  const solutionPatternUnlocked = failedVerifyAttempts >= 2 || mentorTier3Unlocked;

  // Make Notebook with debounced localStorage draft autosave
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
  } = useNotebookDraft(lessonId, DEFAULT_RUBRIC);
  const [nbError, setNbError] = useState('');
  const [nbSaved, setNbSaved] = useState<boolean>(Boolean(primmRecord?.makeCompleted));
  const [savingNotebook, setSavingNotebook] = useState(false);

  const sketchLines = useMemo(() => investigateSketch.split('\n'), [investigateSketch]);
  const activeHotspot =
    hotspots.find((h) => h.id === selectedHotspotId) ?? hotspots[0];
  const rubricTally = useMemo(() => calculateRubricTotal(rubricScores), [rubricScores]);

  const isStageLocked = (stage: PrimmStage) => stage !== 'predict' && !predictSubmitted;
  const isStageComplete = (stage: PrimmStage) => {
    switch (stage) {
      case 'predict':
        return predictSubmitted;
      case 'run':
        return runVisited;
      case 'investigate':
        return visitedHotspots.length >= Math.min(3, hotspots.length);
      case 'modify':
        return modifyPassed;
      case 'make':
        return nbSaved;
    }
  };

  const handlePredictSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!predictQuestions.every((q) => Boolean(predictDraft[q.id]))) {
      setPredictError(t(UI_STRINGS.lab.predictAllRequired, lang));
      return;
    }
    setPredictError('');
    const score = predictQuestions.filter(
      (q) => predictDraft[q.id] === q.correctOptionId,
    ).length;
    setPredictScore(score);
    setPredictSubmitted(true);
    await onTrackPrimmStage?.('predict', { score });
  };

  const handleVerifyModify = async () => {
    const res = validateModify(codeDraft);
    setModifyResult(res);
    if (!res.passed) {
      setFailedVerifyAttempts((n) => n + 1);
      return;
    }
    setModifyPassed(true);
    await onTrackPrimmStage?.('modify', { usedSolutionShortcut });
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
          ? 'يرجى تعبئة عنوان التجربة (4 أحرف+) والفرضية والملاحظات والتأمل (10 أحرف+ لكل حقل).'
          : 'Please complete Title (4+ chars), Hypothesis, Observations, and Reflection (10+ chars each).',
      );
      return;
    }
    setNbError('');
    setSavingNotebook(true);
    try {
      const ok = onSaveNotebook
        ? await onSaveNotebook({
            lessonId,
            title: nbTitle.trim(),
            hypothesis: nbHypothesis.trim(),
            observations: nbObservations.trim(),
            reflection: nbReflection.trim(),
            rubricScores,
          })
        : true;
      if (ok) {
        setNbSaved(true);
        clearDraft();
        await onTrackPrimmStage?.('make');
      }
    } finally {
      setSavingNotebook(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Header + 5-Stage PRIMM Stepper */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="space-y-0.5">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              <span className="font-semibold text-teal-700 dark:text-teal-400">
                {t(trackCode, lang)}
              </span>
              <span aria-hidden="true">·</span>
              <span dir="ltr" className="font-mono">
                {hardwareLine}
              </span>
            </div>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
              <BidiText text={t(title, lang)} lang={lang} plain />
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() =>
                onOpenMentor(activeStage === 'modify' ? codeDraft : investigateSketch)
              }
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-teal-700 hover:bg-teal-800 dark:bg-teal-500 dark:hover:bg-teal-400 text-white dark:text-slate-950 text-xs sm:text-sm font-semibold whitespace-nowrap transition-colors"
            >
              <Sparkles className="w-4 h-4" aria-hidden="true" />
              <span>{lang === 'ar' ? 'اسأل م. أسامة' : 'Ask Eng. Osama'}</span>
            </button>
            <button
              type="button"
              onClick={onOpenReference}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:border-teal-600 text-xs sm:text-sm font-medium text-slate-800 dark:text-slate-100 whitespace-nowrap transition-colors"
            >
              <BookOpen className="w-4 h-4 text-teal-700 dark:text-teal-400" aria-hidden="true" />
              <span>{t(UI_STRINGS.header.openReference, lang)}</span>
            </button>
          </div>
        </div>

        <div
          role="tablist"
          aria-label="PRIMM Learning Stages"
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
                onClick={() => {
                  if (locked) return;
                  setActiveStage(stage);
                  if (stage === 'run') setRunVisited(true);
                }}
                className={`flex items-center justify-between gap-2 px-3 py-2.5 rounded-lg border text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap ${
                  active
                    ? 'border-teal-600 dark:border-teal-400 bg-teal-50 dark:bg-teal-950/50 text-teal-800 dark:text-teal-200'
                    : locked
                    ? 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-400 dark:text-slate-600 cursor-not-allowed'
                    : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:border-slate-400 dark:hover:border-slate-600'
                }`}
              >
                <span className="truncate">{t(UI_STRINGS.lab.stages[stage], lang)}</span>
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
      </div>

      {/* STAGE 1: PREDICT */}
      {activeStage === 'predict' && (
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(320px,38%)_1fr] gap-5 items-start">
          <form
            onSubmit={handlePredictSubmit}
            className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-5"
          >
            <div className="space-y-1">
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                {lang === 'ar'
                  ? 'المرحلة 1: توقّع سلوك العتاد قبل التشغيل'
                  : 'Stage 1: Predict Before Running'}
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {t(UI_STRINGS.lab.lockedHint, lang)}
              </p>
            </div>

            <div className="space-y-5">
              {predictQuestions.map((q) => {
                const chosen = predictDraft[q.id];
                const isCorrect = chosen === q.correctOptionId;
                return (
                  <fieldset
                    key={q.id}
                    className="space-y-2.5 pb-4 border-b border-slate-200 dark:border-slate-800 last:border-b-0 last:pb-0"
                  >
                    <legend className="text-sm font-semibold text-slate-900 dark:text-white leading-snug">
                      <BidiText text={t(q.prompt, lang)} lang={lang} />
                    </legend>
                    {q.codeHint && (
                      <code
                        dir="ltr"
                        className="block font-mono text-xs bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded px-2.5 py-1.5 text-teal-800 dark:text-teal-300 text-start"
                      >
                        {q.codeHint}
                      </code>
                    )}
                    <div className="space-y-2 pt-1">
                      {q.options.map((opt) => {
                        const selected = chosen === opt.id;
                        return (
                          <label
                            key={opt.id}
                            className={`flex items-start gap-2.5 p-2.5 rounded-lg border text-xs sm:text-sm cursor-pointer transition-colors ${
                              selected
                                ? 'border-teal-600 dark:border-teal-400 bg-teal-50/70 dark:bg-teal-950/40 text-slate-900 dark:text-white'
                                : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 text-slate-700 dark:text-slate-300'
                            }`}
                          >
                            <input
                              type="radio"
                              name={`predict-${lessonId}-${q.id}`}
                              value={opt.id}
                              checked={selected}
                              onChange={() =>
                                setPredictDraft((prev) => ({ ...prev, [q.id]: opt.id }))
                              }
                              className="mt-0.5 accent-teal-700"
                            />
                            <span className="leading-snug">
                              <BidiText text={t(opt.label, lang)} lang={lang} />
                            </span>
                          </label>
                        );
                      })}
                    </div>

                    {predictSubmitted && (
                      <div
                        className={`rounded-lg border p-2.5 text-xs leading-relaxed ${
                          isCorrect
                            ? 'border-emerald-300 dark:border-emerald-800 bg-emerald-50/70 dark:bg-emerald-950/30 text-emerald-950 dark:text-emerald-200'
                            : 'border-amber-300 dark:border-amber-800 bg-amber-50/70 dark:bg-amber-950/30 text-amber-950 dark:text-amber-200'
                        }`}
                      >
                        <p className="font-bold mb-0.5">
                          {isCorrect
                            ? lang === 'ar'
                              ? 'توقّع دقيق'
                              : 'Accurate Prediction'
                            : lang === 'ar'
                            ? 'راجع التفسير الهندسي'
                            : 'Check the Engineering Physics'}
                        </p>
                        <BidiText text={t(q.explanation, lang)} lang={lang} />
                      </div>
                    )}
                  </fieldset>
                );
              })}
            </div>

            {predictError && (
              <p role="alert" className="text-xs text-rose-700 dark:text-rose-300 font-medium">
                {predictError}
              </p>
            )}

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="submit"
                className="flex-1 py-2.5 px-4 rounded-lg bg-teal-700 hover:bg-teal-800 dark:bg-teal-500 dark:hover:bg-teal-400 text-white dark:text-slate-950 text-sm font-semibold transition-colors"
              >
                {t(UI_STRINGS.lab.submitPredict, lang)}
              </button>
              {predictSubmitted && (
                <button
                  type="button"
                  onClick={() => {
                    setRunVisited(true);
                    setActiveStage('run');
                  }}
                  className="py-2.5 px-4 rounded-lg bg-slate-900 dark:bg-slate-800 text-white text-sm font-semibold"
                >
                  {t(UI_STRINGS.lab.continueToRun, lang)}
                </button>
              )}
            </div>
          </form>

          {/* Read-only sketch preview */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-950 overflow-hidden">
            <div
              dir="ltr"
              className="px-4 py-2.5 border-b border-slate-800 flex items-center justify-between text-xs font-mono text-slate-300"
            >
              <span className="inline-flex items-center gap-2 font-semibold">
                <Code2 className="w-4 h-4 text-teal-400" aria-hidden="true" />
                {sketchFilename} (Read-Only · Inspect Before Running)
              </span>
              <span className="text-slate-500">C++</span>
            </div>
            <pre
              dir="ltr"
              className="p-4 text-xs sm:text-sm font-mono text-slate-200 overflow-x-auto leading-6 text-start"
            >
              {sketchLines.map((line, idx) => (
                <div key={idx} className="flex gap-4">
                  <span className="w-6 text-end text-slate-600 select-none tabular-nums">
                    {idx + 1}
                  </span>
                  <span>{line}</span>
                </div>
              ))}
            </pre>
          </div>
        </div>
      )}

      {/* STAGE 2: RUN (Existing Full Interactive Hardware Simulator) */}
      {activeStage === 'run' && (
        <div className="space-y-4">
          {runWorkbench}
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => {
                setRunVisited(true);
                setActiveStage('investigate');
              }}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-teal-700 hover:bg-teal-800 dark:bg-teal-500 dark:hover:bg-teal-400 text-white dark:text-slate-950 text-sm font-semibold transition-colors"
            >
              <span>{t(UI_STRINGS.lab.continueToInvestigate, lang)}</span>
            </button>
          </div>
        </div>
      )}

      {/* STAGE 3: INVESTIGATE */}
      {activeStage === 'investigate' && (
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(320px,36%)_1fr] gap-5 items-start">
          <aside className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
            <div className="space-y-1">
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                {t(UI_STRINGS.lab.investigateTitle, lang)}
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {t(UI_STRINGS.lab.investigateBody, lang)}
              </p>
            </div>

            <div className="rounded-lg border border-teal-200 dark:border-teal-900/70 bg-teal-50/50 dark:bg-teal-950/30 p-4 space-y-2">
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="font-semibold text-teal-700 dark:text-teal-400">
                  {t(activeHotspot.concept, lang)}
                </span>
                <span dir="ltr" className="font-mono text-slate-500">
                  L{activeHotspot.lineStart}–{activeHotspot.lineEnd}
                </span>
              </div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                <BidiText text={t(activeHotspot.title, lang)} lang={lang} />
              </h3>
              <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                <BidiText text={t(activeHotspot.explanation, lang)} lang={lang} />
              </p>
              {activeHotspot.formula && (
                <code
                  dir="ltr"
                  className="block font-mono text-xs bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded px-3 py-1.5 text-teal-800 dark:text-teal-300 text-start"
                >
                  {activeHotspot.formula}
                </code>
              )}
              {activeHotspot.pinRefs && (
                <p dir="ltr" className="font-mono text-xs text-slate-600 dark:text-slate-400 text-start">
                  Pins: {activeHotspot.pinRefs.join(' · ')}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 tabular-nums">
                {lang === 'ar'
                  ? `تم استكشاف ${visitedHotspots.length} من ${hotspots.length}`
                  : `Explored ${visitedHotspots.length} of ${hotspots.length} hotspots`}
              </p>
              <div className="space-y-1">
                {hotspots.map((hs) => {
                  const active = hs.id === activeHotspot.id;
                  const visited = visitedHotspots.includes(hs.id);
                  return (
                    <button
                      key={hs.id}
                      type="button"
                      onClick={() => {
                        setSelectedHotspotId(hs.id);
                        setVisitedHotspots((prev) =>
                          prev.includes(hs.id) ? prev : [...prev, hs.id],
                        );
                      }}
                      className={`w-full text-start px-3 py-2 rounded-lg text-xs sm:text-sm flex items-center justify-between gap-2 transition-colors ${
                        active
                          ? 'bg-slate-900 dark:bg-slate-800 text-white font-semibold'
                          : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/60'
                      }`}
                    >
                      <span className="truncate">{t(hs.title, lang)}</span>
                      <span dir="ltr" className="font-mono text-[11px] opacity-80 shrink-0">
                        L{hs.lineStart}–{hs.lineEnd}
                        {visited ? ' ✓' : ''}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <button
              type="button"
              onClick={() => setActiveStage('modify')}
              className="w-full py-2.5 px-4 rounded-lg bg-teal-700 hover:bg-teal-800 dark:bg-teal-500 dark:hover:bg-teal-400 text-white dark:text-slate-950 text-sm font-semibold"
            >
              {t(UI_STRINGS.lab.continueToModify, lang)}
            </button>
          </aside>

          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-950 overflow-hidden">
            <div
              dir="ltr"
              className="px-4 py-2.5 border-b border-slate-800 flex items-center justify-between text-xs font-mono text-slate-300"
            >
              <span>{sketchFilename} · Click any highlighted line to inspect</span>
              <span className="text-teal-400">
                L{activeHotspot.lineStart}–{activeHotspot.lineEnd}
              </span>
            </div>
            <div dir="ltr" className="p-3 font-mono text-xs sm:text-sm leading-6 overflow-x-auto text-start">
              {sketchLines.map((line, idx) => {
                const lineNum = idx + 1;
                const match = hotspots.find(
                  (h) => lineNum >= h.lineStart && lineNum <= h.lineEnd,
                );
                const isActive = match?.id === activeHotspot.id;
                if (!match) {
                  return (
                    <div key={lineNum} className="flex gap-4 px-2 py-0.5 text-slate-400">
                      <span className="w-6 text-end text-slate-600 select-none tabular-nums">
                        {lineNum}
                      </span>
                      <span className="whitespace-pre">{line}</span>
                    </div>
                  );
                }
                return (
                  <button
                    key={lineNum}
                    type="button"
                    onClick={() => {
                      setSelectedHotspotId(match.id);
                      setVisitedHotspots((prev) =>
                        prev.includes(match.id) ? prev : [...prev, match.id],
                      );
                    }}
                    className={`w-full flex items-center justify-between gap-4 px-2 py-1 rounded text-start transition-colors ${
                      isActive
                        ? 'bg-teal-500/20 text-white ring-1 ring-teal-400/60'
                        : 'text-slate-200 hover:bg-slate-800/80'
                    }`}
                  >
                    <span className="flex gap-4 min-w-0">
                      <span className="w-6 text-end text-teal-400 select-none tabular-nums shrink-0">
                        {lineNum}
                      </span>
                      <span className="whitespace-pre">{line}</span>
                    </span>
                    {lineNum === match.lineStart && (
                      <span className="text-[10px] font-semibold text-amber-300 shrink-0">
                        [INSPECT]
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* STAGE 4: MODIFY */}
      {activeStage === 'modify' && (
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(320px,36%)_1fr] gap-5 items-start">
          <aside className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
            <div className="space-y-1.5">
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                <BidiText text={t(modifyTitle, lang)} lang={lang} />
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                <BidiText text={t(modifyBody, lang)} lang={lang} />
              </p>
            </div>

            {usedSolutionShortcut && (
              <div
                role="status"
                className="rounded-lg border border-amber-300 dark:border-amber-800 bg-amber-50/80 dark:bg-amber-950/35 p-3 text-xs text-amber-950 dark:text-amber-200 leading-relaxed space-y-1"
              >
                <p className="font-bold">
                  {lang === 'ar'
                    ? 'وضع المعاينة المرجعية (0 XP · بدون شارة)'
                    : 'Reference Solution Mode (0 XP · No Badge)'}
                </p>
                <p>
                  {lang === 'ar'
                    ? `تعمل الشيفرة للمعاينة لكن بدون نقاط XP ولا تفتح شارة "${badgeName.ar}". أعد ضبط الشيفرة وحلها بنفسك للحصول على الرصيد الكامل.`
                    : `Code runs for inspection, but awards 0 Modify XP and leaves "${badgeName.en}" locked. Click Reset Code and solve independently to earn full credit.`}
                </p>
              </div>
            )}

            <div className="space-y-2 border-t border-slate-200 dark:border-slate-800 pt-3">
              <p className="text-xs font-bold text-slate-500 dark:text-slate-400">
                {lang === 'ar' ? 'معايير التحقق التلقائي' : 'Automated Test Bench Checks'}
              </p>
              {modifyResult.rules.map((rule) => (
                <div
                  key={rule.id}
                  className={`p-3 rounded-lg border text-xs space-y-1 ${
                    rule.passed
                      ? 'border-emerald-300 dark:border-emerald-800 bg-emerald-50/70 dark:bg-emerald-950/30 text-emerald-950 dark:text-emerald-200'
                      : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 font-semibold">
                    <span>
                      <BidiText text={t(rule.label, lang)} lang={lang} />
                    </span>
                    <span className="shrink-0">
                      {rule.passed
                        ? lang === 'ar'
                          ? 'ناجح'
                          : 'PASS'
                        : lang === 'ar'
                        ? 'مطلوب'
                        : 'PENDING'}
                    </span>
                  </div>
                  <p className="opacity-90 leading-relaxed">
                    <BidiText text={t(rule.detail, lang)} lang={lang} />
                  </p>
                </div>
              ))}
            </div>

            {modifyResult.passed && (
              <button
                type="button"
                onClick={() => setActiveStage('make')}
                className="w-full py-2.5 px-4 rounded-lg bg-teal-700 hover:bg-teal-800 dark:bg-teal-500 dark:hover:bg-teal-400 text-white dark:text-slate-950 text-sm font-semibold"
              >
                {t(UI_STRINGS.lab.continueToMake, lang)}
              </button>
            )}
          </aside>

          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-950 overflow-hidden">
            <div
              dir="ltr"
              className="px-4 py-2.5 border-b border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs font-mono"
            >
              <span className="text-slate-200 font-semibold">{modifyFilename} (Editable C++)</span>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setCodeDraft(modifyStarterCode);
                    setModifyResult(validateModify(modifyStarterCode));
                    setUsedSolutionShortcut(false);
                  }}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300"
                >
                  <RotateCcw className="w-3 h-3" aria-hidden="true" />
                  <span>{t(UI_STRINGS.lab.resetStarter, lang)}</span>
                </button>
                <button
                  type="button"
                  disabled={!solutionPatternUnlocked}
                  title={
                    solutionPatternUnlocked
                      ? lang === 'ar'
                        ? 'إدراج الحل للمعاينة فقط (0 XP وبدون شارة)'
                        : 'Insert reference solution for inspection only (0 XP, no badge)'
                      : lang === 'ar'
                      ? 'يُفتح بعد محاولتَي تحقق أو بعد طلب تلميح المستوى 3 من المرشد الذكي'
                      : 'Unlocks after 2 verification attempts or Tier 3 AI Mentor hint'
                  }
                  onClick={() => {
                    if (!solutionPatternUnlocked) return;
                    setCodeDraft(modifySolutionCode);
                    setUsedSolutionShortcut(true);
                  }}
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded transition-colors ${
                    solutionPatternUnlocked
                      ? 'bg-slate-800 hover:bg-slate-700 text-amber-300'
                      : 'bg-slate-900 text-slate-500 border border-slate-800 cursor-not-allowed'
                  }`}
                >
                  {!solutionPatternUnlocked && (
                    <Lock className="w-3 h-3 shrink-0" aria-hidden="true" />
                  )}
                  <span>{t(UI_STRINGS.lab.applyHint, lang)}</span>
                </button>
                <button
                  type="button"
                  onClick={() => void handleVerifyModify()}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded bg-teal-500 hover:bg-teal-400 text-slate-950 font-bold"
                >
                  <Play className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{t(UI_STRINGS.lab.runAndVerify, lang)}</span>
                </button>
              </div>
            </div>
            {!solutionPatternUnlocked && (
              <div className="px-4 py-1.5 bg-slate-900/90 border-b border-slate-800 text-[11px] text-slate-400">
                {lang === 'ar'
                  ? `نمط الحل المرجعي يُفتح بعد محاولتَي تحقق (${failedVerifyAttempts}/2) أو تلميح المستوى 3 من م. أسامة (0 XP عند استخدامه).`
                  : `Insert Solution Pattern unlocks after 2 verification attempts (${failedVerifyAttempts}/2) or Tier 3 AI Mentor hint (awards 0 XP).`}
              </div>
            )}
            <textarea
              dir="ltr"
              spellCheck={false}
              value={codeDraft}
              onChange={(e) => setCodeDraft(e.target.value)}
              rows={16}
              aria-label={`${modifyFilename} C++ editor`}
              className="w-full p-4 bg-slate-950 text-slate-100 font-mono text-xs sm:text-sm leading-6 focus:outline-none resize-y text-start"
            />
          </div>
        </div>
      )}

      {/* STAGE 5: MAKE (Lab Notebook + Autosave + 4-Level Rubric) */}
      {activeStage === 'make' && (
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(320px,35%)_1fr] gap-5 items-start">
          <aside className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
            <div className="space-y-1.5">
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                {t(UI_STRINGS.lab.makeTitle, lang)}
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {t(UI_STRINGS.lab.makeBody, lang)}
              </p>
            </div>

            <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-4 space-y-2 text-xs">
              <p className="font-semibold text-slate-900 dark:text-white">
                {lang === 'ar' ? 'ملخص قياساتك الحالية' : 'Your Active Calibration Summary'}
              </p>
              <div dir="ltr" className="font-mono text-slate-700 dark:text-slate-300 space-y-1 text-start tabular-nums">
                {calibrationSummary.map((row) => (
                  <p key={row.label}>
                    {row.label} = {row.value}
                  </p>
                ))}
                <p>Predict Score = {predictScore}/3</p>
                <p>
                  Rubric Score = {rubricTally.total}/{rubricTally.max} ({rubricTally.percent}%)
                </p>
              </div>
            </div>

            {nbSaved && (
              <div
                role="status"
                className="rounded-lg border border-emerald-300 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/40 p-4 space-y-2 text-sm text-emerald-900 dark:text-emerald-200"
              >
                <p className="font-semibold">
                  {lang === 'ar'
                    ? 'تم حفظ دفتر المختبر الهندسي في ملفك بنجاح.'
                    : 'Engineering Lab Notebook saved to your Portfolio.'}
                </p>
                {onGoToPortfolio && (
                  <button
                    type="button"
                    onClick={onGoToPortfolio}
                    className="inline-flex items-center gap-1.5 text-xs font-bold underline"
                  >
                    {lang === 'ar' ? 'عرض الدفتر في ملفي وإنجازاتي' : 'View saved notebook in Portfolio'}
                  </button>
                )}
              </div>
            )}
          </aside>

          <form
            onSubmit={handleNotebookSubmit}
            className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 space-y-5"
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="md:col-span-2 space-y-1.5">
                <label className="block text-sm font-semibold text-slate-900 dark:text-white">
                  {t(UI_STRINGS.lab.notebookTitleLabel, lang)}
                </label>
                <input
                  type="text"
                  value={nbTitle}
                  onChange={(e) => setNbTitle(e.target.value)}
                  placeholder={t(notebookPlaceholders.title, lang)}
                  className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-slate-100"
                />
              </div>
              <div className="space-y-1.5">
                <label className="block text-sm font-semibold text-slate-900 dark:text-white">
                  {t(UI_STRINGS.lab.hypothesisLabel, lang)}
                </label>
                <textarea
                  rows={3}
                  value={nbHypothesis}
                  onChange={(e) => setNbHypothesis(e.target.value)}
                  placeholder={t(notebookPlaceholders.hypothesis, lang)}
                  className="w-full p-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-slate-100"
                />
              </div>
              <div className="space-y-1.5">
                <label className="block text-sm font-semibold text-slate-900 dark:text-white">
                  {t(UI_STRINGS.lab.observationsLabel, lang)}
                </label>
                <textarea
                  rows={3}
                  value={nbObservations}
                  onChange={(e) => setNbObservations(e.target.value)}
                  placeholder={t(notebookPlaceholders.observations, lang)}
                  className="w-full p-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-slate-100"
                />
              </div>
              <div className="md:col-span-2 space-y-1.5">
                <label className="block text-sm font-semibold text-slate-900 dark:text-white">
                  {t(UI_STRINGS.lab.reflectionLabel, lang)}
                </label>
                <textarea
                  rows={3}
                  value={nbReflection}
                  onChange={(e) => setNbReflection(e.target.value)}
                  placeholder={t(notebookPlaceholders.reflection, lang)}
                  className="w-full p-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-slate-100"
                />
              </div>
            </div>

            <div className="space-y-3 pt-4 border-t border-slate-200 dark:border-slate-800">
              <div className="flex items-baseline justify-between gap-2">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  {t(UI_STRINGS.lab.rubricHeading, lang)}
                </h3>
                <span dir="ltr" className="text-sm font-bold text-teal-700 dark:text-teal-400 font-mono tabular-nums">
                  {rubricTally.total} / {rubricTally.max} ({rubricTally.percent}%)
                </span>
              </div>
              {rubric.map((criterion) => (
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
              <div
                role="alert"
                className="flex items-center gap-2 text-xs text-rose-700 dark:text-rose-300 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 rounded-lg p-3"
              >
                <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{nbError}</span>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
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
        </div>
      )}

      {footerTools}
    </div>
  );
};
