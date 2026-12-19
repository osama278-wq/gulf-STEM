import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  BookOpen,
  CheckCircle2,
  Code2,
  ExternalLink,
  Lightbulb,
  Lock,
  Play,
  RotateCcw,
  Save,
  Sparkles,
  Youtube,
} from 'lucide-react';
import {
  OSAMA_PHYSICS_TIPS,
  OSAMA_YOUTUBE_LESSONS,
} from '../data/academyData';
import {
  INVESTIGATE_HOTSPOTS,
  MAKE_RUBRIC,
  PREDICT_QUESTIONS,
} from '../data/curriculum';
import {
  calculateRubricTotal,
  MODIFY_STARTER_CODE,
  STARTER_LAMP_CODE,
  validateModifiedLampCode,
} from '../lib/circuitSim';
import { t, UI_STRINGS } from '../lib/i18n';
import type {
  Language,
  MentorContext,
  ModifyValidationResult,
  PrimmStage,
  StudioState,
} from '../types';
import { BidiText } from './BidiText';
import { CircuitWorkbench } from './CircuitWorkbench';
import { Esp32MqttWorkbench } from './Esp32MqttWorkbench';
import { FalajPblModuleView } from './FalajPblModuleView';
import { HardwareBridgePanel } from './HardwareBridgePanel';
import { HvacPblModuleView } from './HvacPblModuleView';
import { RoboticsHBridgeWorkbench } from './RoboticsHBridgeWorkbench';
import { SolarWiperPblModuleView } from './SolarWiperPblModuleView';
import { WadiPblModuleView } from './WadiPblModuleView';
import { WiringChallengePanel } from './WiringChallengePanel';
import { useNotebookDraft } from '../lib/useNotebookDraft';
import type { LabModuleId } from '../lib/diagnosticQuiz';
import type { BilingualText, EncyclopediaRuleTag } from '../types';

const DEFAULT_L1_RUBRIC: Record<string, 1 | 2 | 3 | 4> = {
  circuit: 3,
  code: 3,
  testing: 3,
  reflection: 3,
};

interface InteractiveLabViewProps {
  lang: Language;
  state: StudioState;
  activeLabModule: LabModuleId;
  onSelectLabModule: (moduleId: LabModuleId) => void;
  onOpenReference: () => void;
  onOpenMentor: (ctx: MentorContext) => void;
  onSubmitPredict: (answers: Record<string, string>) => Promise<void>;
  onMarkStage: (
    stage: 'run' | 'investigate',
    opts?: { hotspotId?: string; complete?: boolean },
  ) => Promise<void>;
  onVerifyModify: (
    code: string,
    usedSolutionShortcut?: boolean,
  ) => Promise<ModifyValidationResult | null>;
  onTrackPrimmStage: (payload: {
    track: 'rover' | 'esp32';
    stage: 'predict' | 'modify' | 'make';
    score?: number;
    usedSolutionShortcut?: boolean;
  }) => Promise<void>;
  onSaveNotebook: (payload: {
    lessonId: string;
    title: string;
    hypothesis: string;
    observations: string;
    reflection: string;
    rubricScores: Record<string, 1 | 2 | 3 | 4>;
  }) => Promise<boolean>;
  onResetLesson: () => Promise<void>;
  onToggleSecurityItem: (itemId: string) => Promise<void>;
  onGoToPortfolio: () => void;
  strictPredictGate?: boolean;
  onSafetyAlert?: (
    ruleTag: EncyclopediaRuleTag,
    labModule: string,
    summary: BilingualText,
  ) => void;
  onWiringPassed?: (moduleId: string) => void;
  onVerifyHardwareSilicon?: (moduleId: string) => void;
}

const PRIMM_ORDER: PrimmStage[] = [
  'predict',
  'run',
  'investigate',
  'modify',
  'make',
];

const REFERENCE_SOLUTION_CODE = `// Verified Corridor Nightlight Solution
const int LDR_PIN = A0;
const int LED_PIN = 9;
const int DARK_THRESHOLD = 620;
const int MIN_PWM = 38;

void setup() {
  pinMode(LED_PIN, OUTPUT);
  Serial.begin(9600);
}

void loop() {
  int lightRaw = analogRead(LDR_PIN);
  int pwmOut = MIN_PWM;

  if (lightRaw < DARK_THRESHOLD) {
    pwmOut = map(lightRaw, 0, DARK_THRESHOLD, 255, MIN_PWM);
    pwmOut = constrain(pwmOut, MIN_PWM, 255);
  }

  analogWrite(LED_PIN, pwmOut);
  Serial.print("ADC=");
  Serial.print(lightRaw);
  Serial.print(" | PWM=");
  Serial.print(pwmOut);
  Serial.println(" | MODE=ADAPTIVE");
  delay(200);
}`;

export const InteractiveLabView: React.FC<InteractiveLabViewProps> = ({
  lang,
  state,
  activeLabModule,
  onSelectLabModule,
  onOpenReference,
  onOpenMentor,
  onSubmitPredict,
  onMarkStage,
  onVerifyModify,
  onTrackPrimmStage,
  onSaveNotebook,
  onResetLesson,
  onToggleSecurityItem,
  onGoToPortfolio,
  strictPredictGate = false,
  onSafetyAlert,
  onWiringPassed,
  onVerifyHardwareSilicon,
}) => {
  const [activeStage, setActiveStage] = useState<PrimmStage>(
    state.primm.predictSubmitted ? 'run' : 'predict',
  );
  const [selectedVideoId, setSelectedVideoId] = useState<string>(
    OSAMA_YOUTUBE_LESSONS[0].id,
  );
  const activePhysicsTip = OSAMA_PHYSICS_TIPS[activeStage];
  const activeVideo =
    OSAMA_YOUTUBE_LESSONS.find((v) => v.id === selectedVideoId) ??
    OSAMA_YOUTUBE_LESSONS[0];

  // Predict state
  const [predictDraft, setPredictDraft] = useState<Record<string, string>>(
    state.primm.predictAnswers,
  );
  const [predictError, setPredictError] = useState<string>('');
  const [submittingPredict, setSubmittingPredict] = useState(false);

  // Investigate state
  const [selectedHotspotId, setSelectedHotspotId] = useState<string>(
    INVESTIGATE_HOTSPOTS[0].id,
  );

  // Modify state
  const [codeDraft, setCodeDraft] = useState<string>(
    state.primm.modifyCode || MODIFY_STARTER_CODE,
  );
  const [modifyResult, setModifyResult] = useState<ModifyValidationResult>(() =>
    validateModifiedLampCode(state.primm.modifyCode || MODIFY_STARTER_CODE),
  );
  const [verifyingCode, setVerifyingCode] = useState(false);
  const [usedSolutionShortcut, setUsedSolutionShortcut] = useState<boolean>(
    Boolean(state.primm.modifyUsedSolutionShortcut),
  );
  const [localFailedAttempts, setLocalFailedAttempts] = useState<number>(0);

  const failedModifyAttempts = Math.max(
    localFailedAttempts,
    state.primm.modifyFailedAttempts ?? 0,
  );
  const mentorTier3Unlocked = (state.mentorTier3Count ?? 0) > 0;
  const solutionPatternUnlocked = failedModifyAttempts >= 2 || mentorTier3Unlocked;

  // Make (Notebook + Rubric) state with debounced localStorage autosave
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
  } = useNotebookDraft('L1-02', DEFAULT_L1_RUBRIC);
  const [nbError, setNbError] = useState('');
  const [nbSavedNotice, setNbSavedNotice] = useState(false);
  const [savingNotebook, setSavingNotebook] = useState(false);

  const predictUnlocked = state.primm.predictSubmitted;

  const isStageLocked = (stage: PrimmStage): boolean => {
    if (stage === 'predict') return false;
    return !predictUnlocked;
  };

  const isStageComplete = (stage: PrimmStage): boolean => {
    switch (stage) {
      case 'predict':
        return state.primm.predictSubmitted;
      case 'run':
        return state.primm.runCompleted;
      case 'investigate':
        return state.primm.investigateCompleted;
      case 'modify':
        return state.primm.modifyPassed;
      case 'make':
        return state.primm.makeCompleted;
    }
  };

  const starterLines = useMemo(() => STARTER_LAMP_CODE.split('\n'), []);
  const activeHotspot =
    INVESTIGATE_HOTSPOTS.find((h) => h.id === selectedHotspotId) ??
    INVESTIGATE_HOTSPOTS[0];

  const rubricTally = useMemo(
    () => calculateRubricTotal(rubricScores),
    [rubricScores],
  );

  const handlePredictSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const allAnswered = PREDICT_QUESTIONS.every((q) => Boolean(predictDraft[q.id]));
    if (!allAnswered) {
      setPredictError(t(UI_STRINGS.lab.predictAllRequired, lang));
      return;
    }
    setPredictError('');
    setSubmittingPredict(true);
    try {
      await onSubmitPredict(predictDraft);
    } finally {
      setSubmittingPredict(false);
    }
  };

  const handleSelectHotspot = async (hotspotId: string) => {
    setSelectedHotspotId(hotspotId);
    if (predictUnlocked) {
      await onMarkStage('investigate', { hotspotId });
    }
  };

  const handleRunVerifyCode = async () => {
    setVerifyingCode(true);
    try {
      const result = await onVerifyModify(codeDraft, usedSolutionShortcut);
      if (result) {
        setModifyResult(result);
        if (!result.passed) {
          setLocalFailedAttempts((n) => n + 1);
        }
      }
    } finally {
      setVerifyingCode(false);
    }
  };

  const handleNotebookSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setNbSavedNotice(false);
    if (nbTitle.trim().length < 4) {
      setNbError(
        lang === 'ar'
          ? 'يرجى كتابة عنوان واضح للتجربة (4 أحرف على الأقل).'
          : 'Please enter a descriptive experiment title (at least 4 characters).',
      );
      return;
    }
    if (
      nbHypothesis.trim().length < 10 ||
      nbObservations.trim().length < 10 ||
      nbReflection.trim().length < 10
    ) {
      setNbError(
        lang === 'ar'
          ? 'يرجى تعبئة الفرضية والملاحظات والتأمل (10 أحرف على الأقل لكل حقل).'
          : 'Please fill Hypothesis, Measured Observations, and Reflection (at least 10 characters each).',
      );
      return;
    }
    setNbError('');
    setSavingNotebook(true);
    try {
      const ok = await onSaveNotebook({
        lessonId: 'L1-02',
        title: nbTitle.trim(),
        hypothesis: nbHypothesis.trim(),
        observations: nbObservations.trim(),
        reflection: nbReflection.trim(),
        rubricScores,
      });
      if (ok) {
        setNbSavedNotice(true);
        clearDraft();
      }
    } finally {
      setSavingNotebook(false);
    }
  };

  const handleResetAll = async () => {
    await onResetLesson();
    setPredictDraft({});
    setCodeDraft(MODIFY_STARTER_CODE);
    setModifyResult(validateModifiedLampCode(MODIFY_STARTER_CODE));
    setUsedSolutionShortcut(false);
    setLocalFailedAttempts(0);
    clearDraft();
    setActiveStage('predict');
    setNbSavedNotice(false);
  };

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-5">
      {/* Interactive Lab Module Switcher (Level 1 Arduino Uno vs Level 4 ESP32 Smart Falaj) */}
      <div
        role="tablist"
        aria-label={
          lang === 'ar' ? 'اختيار وحدة المختبر التفاعلي' : 'Select Interactive Lab Module'
        }
        className="flex flex-wrap items-center gap-2 p-1.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 w-fit"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeLabModule === 'lamp'}
          onClick={() => onSelectLabModule('lamp')}
          className={`px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold whitespace-nowrap transition-colors ${
            activeLabModule === 'lamp'
              ? 'bg-teal-700 dark:bg-teal-500 text-white dark:text-slate-950'
              : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          {lang === 'ar'
            ? 'المستوى 1 · مصباح ذكي (Arduino Uno 5V)'
            : 'Level 1 · Smart Light-Adaptive Lamp (Uno 5V)'}
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeLabModule === 'rover'}
          onClick={() => onSelectLabModule('rover')}
          className={`px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold whitespace-nowrap transition-colors ${
            activeLabModule === 'rover'
              ? 'bg-teal-700 dark:bg-teal-500 text-white dark:text-slate-950'
              : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          {lang === 'ar'
            ? 'المستوى 2 · روبوت تفادي العوائق (L298N 7.4V)'
            : 'Level 2 · Rover & L298N Isolation (7.4V)'}
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeLabModule === 'esp32_mqtt'}
          onClick={() => onSelectLabModule('esp32_mqtt')}
          className={`px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold whitespace-nowrap transition-colors ${
            activeLabModule === 'esp32_mqtt'
              ? 'bg-teal-700 dark:bg-teal-500 text-white dark:text-slate-950'
              : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          {lang === 'ar'
            ? 'المستوى 3 · عقدة ESP32 3.3V و MQTT'
            : 'Level 3 · ESP32 3.3V MQTT Node'}
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeLabModule === 'falaj'}
          onClick={() => onSelectLabModule('falaj')}
          className={`px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold whitespace-nowrap transition-colors ${
            activeLabModule === 'falaj'
              ? 'bg-teal-700 dark:bg-teal-500 text-white dark:text-slate-950'
              : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          {lang === 'ar'
            ? 'المستوى 4 · نظام الري بالتنقيط وبوابة الفلج الذكية (ESP32 3.3V)'
            : 'Level 4 · Smart Falaj & Precision Drip Controller (ESP32 3.3V)'}
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeLabModule === 'solar'}
          onClick={() => onSelectLabModule('solar')}
          className={`px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold whitespace-nowrap transition-colors ${
            activeLabModule === 'solar'
              ? 'bg-teal-700 dark:bg-teal-500 text-white dark:text-slate-950'
              : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          {lang === 'ar'
            ? 'المستوى 4 · روبوت تنظيف الألواح الشمسية (ESP32 + L298N)'
            : 'Level 4 · Solar PV Dust-Wiper Robot (ESP32 + L298N)'}
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeLabModule === 'hvac'}
          onClick={() => onSelectLabModule('hvac')}
          className={`px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold whitespace-nowrap transition-colors ${
            activeLabModule === 'hvac'
              ? 'bg-teal-700 dark:bg-teal-500 text-white dark:text-slate-950'
              : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          {lang === 'ar'
            ? 'المستوى 4 · التحكم الذكي بالتكييف (ESP32 + OLED)'
            : 'Level 4 · Zero-Waste Classroom HVAC (ESP32 + OLED)'}
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeLabModule === 'wadi'}
          onClick={() => onSelectLabModule('wadi')}
          className={`px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold whitespace-nowrap transition-colors ${
            activeLabModule === 'wadi'
              ? 'bg-teal-700 dark:bg-teal-500 text-white dark:text-slate-950'
              : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          {lang === 'ar'
            ? 'المستوى 4 · نظام إنذار الأودية والخزانات (10 µA)'
            : 'Level 4 · Solar Wadi Flood Node (10 µA)'}
        </button>
      </div>

      {activeLabModule === 'rover' ? (
        <RoboticsHBridgeWorkbench
          lang={lang}
          wiringPassed={(state.wiringChecksPassed ?? []).includes('rover')}
          primmRecord={state.trackPrimm?.rover}
          mentorTier3Unlocked={mentorTier3Unlocked}
          onTrackPrimmStage={(stage, opts) =>
            onTrackPrimmStage({ track: 'rover', stage, ...opts })
          }
          onSaveNotebook={onSaveNotebook}
          onGoToPortfolio={onGoToPortfolio}
          onWiringPassed={onWiringPassed}
          onOpenReference={onOpenReference}
          onOpenMentor={onOpenMentor}
          onSafetyAlert={onSafetyAlert}
          onVerifyHardwareSilicon={onVerifyHardwareSilicon}
        />
      ) : activeLabModule === 'esp32_mqtt' ? (
        <Esp32MqttWorkbench
          lang={lang}
          wiringPassed={(state.wiringChecksPassed ?? []).includes('esp32_mqtt')}
          primmRecord={state.trackPrimm?.esp32}
          mentorTier3Unlocked={mentorTier3Unlocked}
          onTrackPrimmStage={(stage, opts) =>
            onTrackPrimmStage({ track: 'esp32', stage, ...opts })
          }
          onSaveNotebook={onSaveNotebook}
          onGoToPortfolio={onGoToPortfolio}
          onWiringPassed={onWiringPassed}
          onOpenReference={onOpenReference}
          onOpenMentor={onOpenMentor}
          onSafetyAlert={onSafetyAlert}
          onVerifyHardwareSilicon={onVerifyHardwareSilicon}
        />
      ) : activeLabModule === 'falaj' ? (
        <FalajPblModuleView
          lang={lang}
          mentorTier3Unlocked={mentorTier3Unlocked}
          onOpenReference={onOpenReference}
          onOpenMentor={onOpenMentor}
          onSaveNotebook={onSaveNotebook}
          onGoToPortfolio={onGoToPortfolio}
        />
      ) : activeLabModule === 'solar' ? (
        <SolarWiperPblModuleView
          lang={lang}
          onOpenReference={onOpenReference}
          onOpenMentor={onOpenMentor}
        />
      ) : activeLabModule === 'hvac' ? (
        <HvacPblModuleView
          lang={lang}
          securityChecklistIds={state.securityChecklistIds ?? []}
          onToggleSecurityItem={onToggleSecurityItem}
          onOpenReference={onOpenReference}
          onOpenMentor={onOpenMentor}
        />
      ) : activeLabModule === 'wadi' ? (
        <WadiPblModuleView
          lang={lang}
          onOpenReference={onOpenReference}
          onOpenMentor={onOpenMentor}
        />
      ) : (
        <>
          {/* Lab Top Context & PRIMM 5-Stage Bar */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="space-y-0.5">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              <span className="font-semibold text-teal-700 dark:text-teal-400">
                {t(UI_STRINGS.lab.lessonCode, lang)}
              </span>
              <span aria-hidden="true">·</span>
              <span dir="ltr" className="font-mono">
                {t(UI_STRINGS.lab.hardwareLine, lang)}
              </span>
            </div>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
              {t(UI_STRINGS.lab.lessonTitle, lang)}
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() =>
                onOpenMentor({
                  id: 'lesson-l1-02-lamp',
                  title: UI_STRINGS.lab.lessonTitle,
                  platform: 'Arduino Uno R3 (ATmega328P)',
                  voltage: '5V TTL Logic',
                  wiringSummary:
                    'LDR + 10kΩ voltage divider midpoint -> A0; PWM LED + 220Ω resistor -> ~D9; common GND rail.',
                  defaultCode: activeStage === 'modify' ? codeDraft : STARTER_LAMP_CODE,
                  quickSymptoms: [
                    {
                      en: 'LED stays ON at 100% even in bright room light (ADC always 0)',
                      ar: 'يبقى LED مضيئاً بالكامل حتى في الضوء الساطع (قراءة ADC دائماً 0)',
                    },
                    {
                      en: 'analogWrite() on pin 8 only turns LED on/off with no dimming',
                      ar: 'دالة analogWrite() على المنفذ 8 تشغل وتطفئ LED فقط بدون تدرج PWM',
                    },
                    {
                      en: 'Serial Monitor prints garbled characters instead of ADC= and PWM=',
                      ar: 'شاشة Serial Monitor تطبع رموزاً غير مفهومة بدلاً من ADC و PWM',
                    },
                  ],
                })
              }
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-teal-700 hover:bg-teal-800 dark:bg-teal-500 dark:hover:bg-teal-400 text-white dark:text-slate-950 text-xs sm:text-sm font-semibold whitespace-nowrap transition-colors"
            >
              <Sparkles className="w-4 h-4" aria-hidden="true" />
              <span>
                {lang === 'ar' ? 'اسأل م. أسامة' : 'Ask Eng. Osama'}
              </span>
            </button>
            <button
              type="button"
              onClick={onOpenReference}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:border-teal-600 dark:hover:border-teal-400 text-xs sm:text-sm font-medium text-slate-800 dark:text-slate-100 whitespace-nowrap transition-colors"
            >
              <BookOpen className="w-4 h-4 text-teal-700 dark:text-teal-400" aria-hidden="true" />
              <span>{t(UI_STRINGS.header.openReference, lang)}</span>
            </button>
            <button
              type="button"
              onClick={handleResetAll}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-800 text-xs font-medium text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white whitespace-nowrap transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{t(UI_STRINGS.lab.resetLesson, lang)}</span>
            </button>
          </div>
        </div>

        {/* PRIMM 5-Stage Stepper */}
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
                onClick={() => !locked && setActiveStage(stage)}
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

      {/* Split-Pane Workspace: 35% PRIMM Guide | 65% Interactive Workbench */}
      <div className="grid grid-cols-1 lg:grid-cols-[minmax(320px,35%)_1fr] gap-5 items-start">
        {/* LEFT/START PANE (35%): Self-Directed PRIMM Guide */}
        <aside className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-5">
          {/* PREDICT GUIDE */}
          {activeStage === 'predict' && (
            <form onSubmit={handlePredictSubmit} className="space-y-5">
              <div className="space-y-1.5">
                <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                  {lang === 'ar'
                    ? 'المرحلة 1: توقّع سلوك الدائرة قبل التشغيل'
                    : 'Stage 1: Predict Before Running'}
                </h2>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {t(UI_STRINGS.lab.lockedHint, lang)}
                </p>
              </div>

              <div className="space-y-5">
                {PREDICT_QUESTIONS.map((q, qIdx) => {
                  const chosen = predictDraft[q.id];
                  const showFeedback = state.primm.predictSubmitted;
                  const isCorrect =
                    state.primm.predictAnswers[q.id] === q.correctOptionId;

                  return (
                    <fieldset
                      key={q.id}
                      className="space-y-2.5 pb-4 border-b border-slate-200 dark:border-slate-800 last:border-b-0 last:pb-0"
                    >
                      <legend className="text-sm font-semibold text-slate-900 dark:text-white leading-snug">
                        {qIdx + 1}. <BidiText text={t(q.prompt, lang)} lang={lang} />
                      </legend>
                      {q.codeHint && (
                        <code
                          dir="ltr"
                          className="block text-xs font-mono bg-slate-100 dark:bg-slate-950 text-teal-800 dark:text-teal-300 px-2.5 py-1.5 rounded border border-slate-200 dark:border-slate-800 text-start"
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
                                  : 'border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-700'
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
                                className="mt-1 accent-teal-600 shrink-0"
                              />
                              <span className="leading-snug">
                                <BidiText text={t(opt.label, lang)} lang={lang} />
                              </span>
                            </label>
                          );
                        })}
                      </div>

                      {showFeedback && (
                        <div
                          className={`rounded-lg p-3 text-xs leading-relaxed border ${
                            isCorrect
                              ? 'border-emerald-300 dark:border-emerald-800 bg-emerald-50/70 dark:bg-emerald-950/30 text-emerald-900 dark:text-emerald-200'
                              : 'border-amber-300 dark:border-amber-800 bg-amber-50/70 dark:bg-amber-950/30 text-amber-900 dark:text-amber-200'
                          }`}
                        >
                          <p className="font-semibold mb-1">
                            {isCorrect
                              ? lang === 'ar'
                                ? 'توقّع دقيق'
                                : 'Accurate Prediction'
                              : lang === 'ar'
                              ? 'مراجعة المفهوم الهندسي'
                              : 'Concept Check'}
                          </p>
                          <p>
                            <BidiText text={t(q.explanation, lang)} lang={lang} />
                          </p>
                        </div>
                      )}
                    </fieldset>
                  );
                })}
              </div>

              {predictError && (
                <div
                  role="alert"
                  className="flex items-center gap-2 text-xs text-red-700 dark:text-red-300 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 rounded-lg p-3"
                >
                  <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{predictError}</span>
                </div>
              )}

              <div className="space-y-2.5 pt-2">
                <button
                  type="submit"
                  disabled={submittingPredict}
                  className="w-full py-2.5 px-4 rounded-lg bg-teal-700 hover:bg-teal-800 dark:bg-teal-500 dark:hover:bg-teal-400 text-white dark:text-slate-950 text-sm font-semibold transition-colors disabled:opacity-60"
                >
                  {t(UI_STRINGS.lab.submitPredict, lang)}
                </button>

                {strictPredictGate && !state.primm.predictSubmitted && (
                  <p className="text-[11px] text-amber-800 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900 rounded-lg px-3 py-2">
                    {lang === 'ar'
                      ? 'وضع البوابة الصارمة مفعّل من قِبل المشرف: يتطلب 3/3 لفتح المحاكي.'
                      : 'Strict Predict-Gate enabled by your supervisor: 3/3 correct answers required to unlock Run.'}
                  </p>
                )}

                {state.primm.predictSubmitted && (
                  <button
                    type="button"
                    onClick={() => setActiveStage('run')}
                    className="w-full py-2.5 px-4 rounded-lg border border-teal-600 dark:border-teal-400 text-teal-700 dark:text-teal-300 hover:bg-teal-50 dark:hover:bg-teal-950/40 text-sm font-semibold transition-colors"
                  >
                    {t(UI_STRINGS.lab.continueToRun, lang)} (
                    {state.primm.predictScore}/{PREDICT_QUESTIONS.length})
                  </button>
                )}
              </div>
            </form>
          )}

          {/* RUN GUIDE */}
          {activeStage === 'run' && (
            <div className="space-y-5">
              <div className="space-y-1.5">
                <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                  {t(UI_STRINGS.lab.runGuideTitle, lang)}
                </h2>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  <BidiText text={t(UI_STRINGS.lab.runGuideBody, lang)} lang={lang} />
                </p>
              </div>

              <div className="space-y-3 border-t border-slate-200 dark:border-slate-800 pt-4">
                <h3 className="text-xs font-bold text-slate-500 dark:text-slate-400">
                  {lang === 'ar' ? 'خطوات التجربة الموجهة' : 'Guided Lab Observations'}
                </h3>
                <ol className="space-y-2.5 text-sm text-slate-700 dark:text-slate-300 list-decimal ps-5">
                  <li>
                    <BidiText
                      text={
                        lang === 'ar'
                          ? 'اضبط الإضاءة على Night (5%) وتأكد أن ADC أقل من 150 وأن PWM يرتفع فوق 190.'
                          : 'Set light to Night (5%) and verify ADC drops below 150 while PWM rises above 190.'
                      }
                      lang={lang}
                    />
                  </li>
                  <li>
                    <BidiText
                      text={
                        lang === 'ar'
                          ? 'حرّك المنزلق إلى Dusk (38%) وراقب موجة ~D9 PWM تتقلص بالتوازي مع السطوع.'
                          : 'Move the slider to Dusk (38%) and watch the ~D9 PWM square-wave pulse narrow.'
                      }
                      lang={lang}
                    />
                  </li>
                  <li>
                    <BidiText
                      text={
                        lang === 'ar'
                          ? 'جرّب Gulf Noon (90%) وتأكد من تجاوز DARK_THRESHOLD (450) وانطفاء LED.'
                          : 'Test Gulf Noon (90%) and confirm ADC exceeds DARK_THRESHOLD (450), turning the LED OFF.'
                      }
                      lang={lang}
                    />
                  </li>
                </ol>
              </div>

              <div
                dir="ltr"
                className="rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-3.5 font-mono text-xs text-slate-700 dark:text-slate-300 space-y-1 text-start"
              >
                <p className="text-teal-700 dark:text-teal-400 font-semibold">
                  Key Circuit Equations
                </p>
                <p>V_A0 = 5.0V × (10kΩ / (R_LDR + 10kΩ))</p>
                <p>ADC  = round((V_A0 / 5.0V) × 1023)</p>
                <p>I_LED = ((5.0V − 2.0V) / 220Ω) × (PWM / 255)</p>
              </div>

              <button
                type="button"
                onClick={async () => {
                  await onMarkStage('run');
                  setActiveStage('investigate');
                }}
                className="w-full py-2.5 px-4 rounded-lg bg-teal-700 hover:bg-teal-800 dark:bg-teal-500 dark:hover:bg-teal-400 text-white dark:text-slate-950 text-sm font-semibold transition-colors"
              >
                {t(UI_STRINGS.lab.continueToInvestigate, lang)}
              </button>
            </div>
          )}

          {/* INVESTIGATE GUIDE */}
          {activeStage === 'investigate' && (
            <div className="space-y-5">
              <div className="space-y-1.5">
                <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                  {t(UI_STRINGS.lab.investigateTitle, lang)}
                </h2>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  <BidiText text={t(UI_STRINGS.lab.investigateBody, lang)} lang={lang} />
                </p>
              </div>

              {/* Active Hotspot Deep-Dive Card */}
              <div className="rounded-xl border border-teal-500/40 bg-teal-50/50 dark:bg-teal-950/30 p-4 space-y-3">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-semibold text-teal-800 dark:text-teal-300">
                    {t(activeHotspot.concept, lang)}
                  </span>
                  <span dir="ltr" className="font-mono text-slate-600 dark:text-slate-400">
                    Lines {activeHotspot.lineStart}–{activeHotspot.lineEnd}
                  </span>
                </div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  <BidiText text={t(activeHotspot.title, lang)} lang={lang} />
                </h3>
                <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                  <BidiText text={t(activeHotspot.explanation, lang)} lang={lang} />
                </p>
                {activeHotspot.formula && (
                  <code
                    dir="ltr"
                    className="block font-mono text-xs bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded px-3 py-2 text-teal-800 dark:text-teal-300 text-start"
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

              {/* Hotspot Index Buttons */}
              <div className="space-y-1.5">
                <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 tabular-nums">
                  {lang === 'ar'
                    ? `تم استكشاف ${state.primm.investigateVisitedIds.length} من ${INVESTIGATE_HOTSPOTS.length}`
                    : `Explored ${state.primm.investigateVisitedIds.length} of ${INVESTIGATE_HOTSPOTS.length} hotspots`}
                </p>
                <div className="space-y-1">
                  {INVESTIGATE_HOTSPOTS.map((hs) => {
                    const active = hs.id === activeHotspot.id;
                    const visited = state.primm.investigateVisitedIds.includes(hs.id);
                    return (
                      <button
                        key={hs.id}
                        type="button"
                        onClick={() => handleSelectHotspot(hs.id)}
                        className={`w-full text-start px-3 py-2 rounded-lg text-xs sm:text-sm flex items-center justify-between gap-2 transition-colors ${
                          active
                            ? 'bg-slate-900 dark:bg-slate-800 text-white font-semibold'
                            : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/60'
                        }`}
                      >
                        <span className="truncate">{t(hs.title, lang)}</span>
                        <span dir="ltr" className="font-mono text-[11px] opacity-80 shrink-0">
                          L{hs.lineStart}{hs.lineEnd !== hs.lineStart ? `–${hs.lineEnd}` : ''}
                          {visited ? ' ✓' : ''}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <button
                type="button"
                onClick={async () => {
                  await onMarkStage('investigate', { complete: true });
                  setActiveStage('modify');
                }}
                className="w-full py-2.5 px-4 rounded-lg bg-teal-700 hover:bg-teal-800 dark:bg-teal-500 dark:hover:bg-teal-400 text-white dark:text-slate-950 text-sm font-semibold transition-colors"
              >
                {t(UI_STRINGS.lab.continueToModify, lang)}
              </button>
            </div>
          )}

          {/* MODIFY GUIDE */}
          {activeStage === 'modify' && (
            <div className="space-y-5">
              <div className="space-y-1.5">
                <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                  <BidiText text={t(UI_STRINGS.lab.modifyTitle, lang)} lang={lang} />
                </h2>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  <BidiText text={t(UI_STRINGS.lab.modifyBody, lang)} lang={lang} />
                </p>
              </div>

              {(usedSolutionShortcut || state.primm.modifyUsedSolutionShortcut) && (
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
                      ? 'يمكنك تشغيل الشيفرة ومعاينتها والانتقال للتوثيق، لكن لا تُمنح نقاط XP ولا تُفتح شارة تشخيص Serial. أعد ضبط الشيفرة وحل التحدي بنفسك لاكتساب النقاط والشارة.'
                      : 'You can run and inspect the passing code, but 0 Modify XP is awarded and the Serial Telemetry Diagnostician badge stays locked. Click Reset Code and solve it yourself to earn credit.'}
                  </p>
                </div>
              )}

              {/* Automated Verification Checklist */}
              <div className="space-y-2.5 border-t border-slate-200 dark:border-slate-800 pt-4">
                <p className="text-xs font-bold text-slate-500 dark:text-slate-400">
                  {lang === 'ar' ? 'معايير التحقق التلقائي' : 'Automated Test Bench Checks'}
                </p>
                <div className="space-y-2">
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
              </div>

              {modifyResult.passed && (
                <button
                  type="button"
                  onClick={() => setActiveStage('make')}
                  className="w-full py-2.5 px-4 rounded-lg bg-teal-700 hover:bg-teal-800 dark:bg-teal-500 dark:hover:bg-teal-400 text-white dark:text-slate-950 text-sm font-semibold transition-colors"
                >
                  {t(UI_STRINGS.lab.continueToMake, lang)}
                </button>
              )}
            </div>
          )}

          {/* MAKE GUIDE */}
          {activeStage === 'make' && (
            <div className="space-y-5">
              <div className="space-y-1.5">
                <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                  {t(UI_STRINGS.lab.makeTitle, lang)}
                </h2>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  <BidiText text={t(UI_STRINGS.lab.makeBody, lang)} lang={lang} />
                </p>
              </div>

              <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-4 space-y-2 text-xs">
                <p className="font-semibold text-slate-900 dark:text-white">
                  {lang === 'ar' ? 'ملخص قياساتك الحالية' : 'Your Active Calibration Summary'}
                </p>
                <div dir="ltr" className="font-mono text-slate-700 dark:text-slate-300 space-y-1 text-start tabular-nums">
                  <p>DARK_THRESHOLD = {modifyResult.parsedThreshold}</p>
                  <p>MIN_PWM        = {modifyResult.parsedMinPwm}</p>
                  <p>Predict Score  = {state.primm.predictScore}/3</p>
                  <p>Rubric Score   = {rubricTally.total}/{rubricTally.max} ({rubricTally.percent}%)</p>
                </div>
              </div>

              {nbSavedNotice && (
                <div
                  role="status"
                  className="rounded-lg border border-emerald-300 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/40 p-4 space-y-3 text-sm text-emerald-900 dark:text-emerald-200"
                >
                  <p className="font-semibold">
                    {t(UI_STRINGS.lab.savedSuccess, lang)}
                  </p>
                  <button
                    type="button"
                    onClick={onGoToPortfolio}
                    className="inline-flex items-center gap-1.5 text-xs font-bold underline"
                  >
                    {lang === 'ar' ? 'عرض الدفتر في ملفي وإنجازاتي' : 'View saved notebook in Portfolio'}
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Osama's Physics & Lab Tip Callout (Adapts per PRIMM Stage) */}
          <div className="rounded-xl border border-amber-300/70 dark:border-amber-800/70 bg-amber-50/65 dark:bg-amber-950/25 p-4 space-y-2">
            <div className="flex items-start gap-2">
              <Lightbulb
                className="w-4 h-4 text-amber-700 dark:text-amber-400 shrink-0 mt-0.5"
                aria-hidden="true"
              />
              <p className="text-xs font-bold text-amber-950 dark:text-amber-200 leading-snug">
                <BidiText text={t(activePhysicsTip.title, lang)} lang={lang} />
              </p>
            </div>
            <p className="text-xs text-amber-950/90 dark:text-amber-200/85 leading-relaxed">
              <BidiText text={t(activePhysicsTip.body, lang)} lang={lang} />
            </p>
            <code
              dir="ltr"
              className="block font-mono text-[11px] bg-white/80 dark:bg-slate-950/80 border border-amber-200/80 dark:border-amber-900/70 rounded px-2.5 py-1.5 text-amber-900 dark:text-amber-300 text-start"
            >
              {activePhysicsTip.formula}
            </code>
          </div>
        </aside>

        {/* RIGHT/END PANE (65%): Interactive Workbench */}
        <section className="space-y-5 min-w-0">
          {/* PREDICT WORKBENCH: Read-Only Code + Locked Simulator Banner */}
          {activeStage === 'predict' && (
            <div className="space-y-4">
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-950 overflow-hidden">
                <div
                  dir="ltr"
                  className="px-4 py-2.5 border-b border-slate-800 flex items-center justify-between text-xs font-mono text-slate-300"
                >
                  <span className="inline-flex items-center gap-2">
                    <Code2 className="w-4 h-4 text-teal-400" aria-hidden="true" />
                    smart_adaptive_lamp.ino (Read-Only · Inspect Before Running)
                  </span>
                  <span className="text-slate-500">Arduino C++</span>
                </div>
                <pre
                  dir="ltr"
                  className="p-4 text-xs sm:text-sm font-mono text-slate-200 overflow-x-auto leading-6 text-start"
                >
                  {starterLines.map((line, i) => (
                    <div key={i} className="flex gap-4">
                      <span className="w-6 text-end text-slate-600 select-none tabular-nums">
                        {i + 1}
                      </span>
                      <span>{line}</span>
                    </div>
                  ))}
                </pre>
              </div>

              <div className="rounded-xl border border-amber-300 dark:border-amber-800/70 bg-amber-50/70 dark:bg-amber-950/25 p-5 flex items-start gap-3">
                <Lock
                  className="w-5 h-5 text-amber-700 dark:text-amber-400 shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <div className="space-y-1">
                  <h3 className="text-sm font-bold text-amber-950 dark:text-amber-200">
                    {lang === 'ar'
                      ? 'المحاكي التفاعلي مقفل مؤقتاً (منهجية PRIMM)'
                      : 'Virtual Circuit Simulator Locked (PRIMM Predict Gate)'}
                  </h3>
                  <p className="text-sm text-amber-900/90 dark:text-amber-200/80 leading-relaxed">
                    {lang === 'ar'
                      ? 'اقرأ الشيفرة أعلاه وأكمل أسئلة التوقّع الثلاثة في لوحة الدليل لفتح المحاكي الحي وشاشة Serial Monitor.'
                      : 'Read the C++ sketch above and submit all 3 prediction answers in the guide panel to unlock the live circuit simulator and Serial Monitor.'}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* RUN WORKBENCH: Optional Pre-Run Wiring Check + Live Virtual Circuit */}
          {activeStage === 'run' && (
            <div className="space-y-4">
              <WiringChallengePanel
                lang={lang}
                moduleId="lamp"
                alreadyPassed={(state.wiringChecksPassed ?? []).includes('lamp')}
                onPassed={onWiringPassed}
                onSafetyAlert={onSafetyAlert}
              />
              <CircuitWorkbench
                lang={lang}
                onLightInteract={() => {
                  if (!state.primm.runCompleted) {
                    void onMarkStage('run');
                  }
                }}
              />
            </div>
          )}

          {/* INVESTIGATE WORKBENCH: Clickable Annotated Code Hotspots */}
          {activeStage === 'investigate' && (
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-950 overflow-hidden">
              <div
                dir="ltr"
                className="px-4 py-2.5 border-b border-slate-800 flex items-center justify-between text-xs font-mono text-slate-300"
              >
                <span className="inline-flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-teal-400" aria-hidden="true" />
                  smart_adaptive_lamp.ino · Click any highlighted line to inspect
                </span>
                <span className="text-teal-400">
                  Hotspot: L{activeHotspot.lineStart}–{activeHotspot.lineEnd}
                </span>
              </div>

              <div
                dir="ltr"
                className="p-3 sm:p-4 font-mono text-xs sm:text-sm overflow-x-auto space-y-0.5 text-start"
              >
                {starterLines.map((line, idx) => {
                  const lineNum = idx + 1;
                  const matchingHotspot = INVESTIGATE_HOTSPOTS.find(
                    (h) => lineNum >= h.lineStart && lineNum <= h.lineEnd,
                  );
                  const isActiveLine =
                    matchingHotspot?.id === activeHotspot.id;

                  if (!matchingHotspot) {
                    return (
                      <div
                        key={lineNum}
                        className="flex gap-4 px-2 py-0.5 text-slate-400"
                      >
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
                      onClick={() => handleSelectHotspot(matchingHotspot.id)}
                      className={`w-full flex items-center justify-between gap-4 px-2 py-1 rounded text-start transition-colors ${
                        isActiveLine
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
                      {lineNum === matchingHotspot.lineStart && (
                        <span className="text-[10px] font-semibold text-amber-300 shrink-0">
                          [INSPECT]
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* MODIFY WORKBENCH: Editable LTR C++ Editor + Live Modified Simulator */}
          {activeStage === 'modify' && (
            <div className="space-y-4">
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-950 overflow-hidden">
                <div
                  dir="ltr"
                  className="px-4 py-2.5 border-b border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs font-mono"
                >
                  <span className="text-slate-200 font-semibold">
                    corridor_nightlight.ino (Editable C++)
                  </span>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setCodeDraft(MODIFY_STARTER_CODE);
                        setUsedSolutionShortcut(false);
                      }}
                      className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors"
                    >
                      {t(UI_STRINGS.lab.resetStarter, lang)}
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
                        setCodeDraft(REFERENCE_SOLUTION_CODE);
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
                      onClick={handleRunVerifyCode}
                      disabled={verifyingCode}
                      className="inline-flex items-center gap-1.5 px-3 py-1 rounded bg-teal-500 hover:bg-teal-400 text-slate-950 font-bold transition-colors disabled:opacity-60"
                    >
                      <Play className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{t(UI_STRINGS.lab.runAndVerify, lang)}</span>
                    </button>
                  </div>
                </div>
                {!solutionPatternUnlocked && (
                  <div className="px-4 py-1.5 bg-slate-900/90 border-b border-slate-800 text-[11px] text-slate-400 flex items-center justify-between gap-2">
                    <span>
                      {lang === 'ar'
                        ? `نمط الحل المرجعي يُفتح بعد محاولتَي تحقق (${failedModifyAttempts}/2) أو تلميح المستوى 3 من م. أسامة (0 XP عند استخدامه).`
                        : `Insert Solution Pattern unlocks after 2 verification attempts (${failedModifyAttempts}/2) or Tier 3 AI Mentor hint (awards 0 XP).`}
                    </span>
                  </div>
                )}

                <label htmlFor="cpp-code-editor" className="sr-only">
                  Arduino C++ Code Editor
                </label>
                <textarea
                  id="cpp-code-editor"
                  dir="ltr"
                  spellCheck={false}
                  value={codeDraft}
                  onChange={(e) => setCodeDraft(e.target.value)}
                  rows={15}
                  className="w-full p-4 bg-slate-950 text-slate-100 font-mono text-xs sm:text-sm leading-6 focus:outline-none resize-y text-start"
                />
              </div>

              {/* Live preview reacting to the student's verified constants */}
              <CircuitWorkbench
                lang={lang}
                compact
                config={{
                  darkThreshold: modifyResult.parsedThreshold,
                  minPwm: modifyResult.parsedMinPwm,
                  maxPwm: modifyResult.parsedMaxPwm,
                }}
              />
            </div>
          )}

          {/* MAKE WORKBENCH: Digital Engineering Notebook + 4-Level Rubric */}
          {activeStage === 'make' && (
            <form
              onSubmit={handleNotebookSubmit}
              className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 space-y-6"
            >
              <div className="space-y-4">
                <div className="space-y-1.5">
                  <label
                    htmlFor="nb-title"
                    className="block text-sm font-semibold text-slate-900 dark:text-white"
                  >
                    {t(UI_STRINGS.lab.notebookTitleLabel, lang)}
                  </label>
                  <input
                    id="nb-title"
                    type="text"
                    value={nbTitle}
                    onChange={(e) => setNbTitle(e.target.value)}
                    placeholder={
                      lang === 'ar'
                        ? 'مثال: معايرة مصباح الممر الذكي بجهد 5V وإضاءة أمان ليلية'
                        : 'e.g., Smart Corridor Lamp Calibration with 15% Nightlight Floor'
                    }
                    className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:border-teal-600 dark:focus:border-teal-400"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label
                      htmlFor="nb-hypothesis"
                      className="block text-sm font-semibold text-slate-900 dark:text-white"
                    >
                      {t(UI_STRINGS.lab.hypothesisLabel, lang)}
                    </label>
                    <textarea
                      id="nb-hypothesis"
                      rows={3}
                      value={nbHypothesis}
                      onChange={(e) => setNbHypothesis(e.target.value)}
                      placeholder={
                        lang === 'ar'
                          ? 'توقّع العلاقة بين مقاومة LDR وقراءة A0 ونسبة PWM...'
                          : 'Predict how LDR resistance shifts A0 voltage and PWM duty cycle...'
                      }
                      className="w-full p-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:border-teal-600 dark:focus:border-teal-400"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="nb-observations"
                      className="block text-sm font-semibold text-slate-900 dark:text-white"
                    >
                      {t(UI_STRINGS.lab.observationsLabel, lang)}
                    </label>
                    <textarea
                      id="nb-observations"
                      rows={3}
                      value={nbObservations}
                      onChange={(e) => setNbObservations(e.target.value)}
                      placeholder={
                        lang === 'ar'
                          ? 'سجل قيم ADC و V_A0 و PWM في الليل والغسق والنهار...'
                          : 'Record measured ADC, V_A0, and PWM readings across Night, Dusk, and Noon...'
                      }
                      className="w-full p-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:border-teal-600 dark:focus:border-teal-400"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="nb-reflection"
                    className="block text-sm font-semibold text-slate-900 dark:text-white"
                  >
                    {t(UI_STRINGS.lab.reflectionLabel, lang)}
                  </label>
                  <textarea
                    id="nb-reflection"
                    rows={3}
                    value={nbReflection}
                    onChange={(e) => setNbReflection(e.target.value)}
                    placeholder={
                      lang === 'ar'
                        ? 'كيف تطوّر هذا النموذج لمبنى مدرسي في الخليج (مثل إضافة ESP32 أو مستشعر حركة)؟'
                        : 'How would you upgrade this prototype for a Gulf school corridor (e.g., hysteresis, PIR motion, ESP32)?'
                    }
                    className="w-full p-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:border-teal-600 dark:focus:border-teal-400"
                  />
                </div>
              </div>

              {/* 4-Level Self-Assessment Rubric */}
              <div className="space-y-4 pt-4 border-t border-slate-200 dark:border-slate-800">
                <div className="flex items-baseline justify-between gap-2">
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">
                    {t(UI_STRINGS.lab.rubricHeading, lang)}
                  </h3>
                  <span dir="ltr" className="inline-block text-sm font-bold text-teal-700 dark:text-teal-400 font-mono tabular-nums">
                    {rubricTally.total} / {rubricTally.max} ({rubricTally.percent}%)
                  </span>
                </div>

                <div className="space-y-4">
                  {MAKE_RUBRIC.map((criterion) => (
                    <div key={criterion.id} className="space-y-2">
                      <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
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
                              className={`text-start p-3 rounded-lg border transition-colors space-y-1 ${
                                selected
                                  ? 'border-teal-600 dark:border-teal-400 bg-teal-50 dark:bg-teal-950/50 text-slate-900 dark:text-white'
                                  : 'border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950 text-slate-600 dark:text-slate-400 hover:border-slate-400 dark:hover:border-slate-600'
                              }`}
                            >
                              <p className="text-xs font-bold text-teal-700 dark:text-teal-400">
                                {t(lvl.label, lang)}
                              </p>
                              <p className="text-xs leading-snug">
                                <BidiText text={t(lvl.descriptor, lang)} lang={lang} />
                              </p>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {nbError && (
                <div
                  role="alert"
                  className="flex items-center gap-2 text-xs text-red-700 dark:text-red-300 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 rounded-lg p-3"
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
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-teal-700 hover:bg-teal-800 dark:bg-teal-500 dark:hover:bg-teal-400 text-white dark:text-slate-950 text-sm font-semibold transition-colors disabled:opacity-60"
                >
                  <Save className="w-4 h-4" aria-hidden="true" />
                  <span>{t(UI_STRINGS.lab.saveNotebook, lang)}</span>
                </button>
              </div>
            </form>
          )}
        </section>
      </div>

      {/* Video Lesson Companion: Osama El Sharief YouTube Channel */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-0.5">
            <p className="text-xs font-semibold text-teal-700 dark:text-teal-400">
              {lang === 'ar'
                ? 'دروس مرئية مرافقة · قناة Osama El Sharief على يوتيوب'
                : 'Video Lesson Companions · Osama El Sharief YouTube Channel'}
            </p>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              {lang === 'ar'
                ? 'شروحات المختبر العملي من قناة أسامة الشريف'
                : 'Hands-On Bench Walkthroughs from Osama El Sharief'}
            </h2>
          </div>
          <a
            href={activeVideo.channelUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-slate-900 dark:bg-teal-500 text-white dark:text-slate-950 text-xs sm:text-sm font-semibold hover:opacity-90 transition-opacity whitespace-nowrap shrink-0"
          >
            <Youtube className="w-4 h-4" aria-hidden="true" />
            <span>
              {lang === 'ar' ? 'مشاهدة على قناة Osama El Sharief' : 'Watch on Osama El Sharief'}
            </span>
            <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
          </a>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          {/* Interactive Video Lesson Preview Stage */}
          <div className="lg:col-span-7 rounded-xl border border-slate-800 bg-slate-950 p-5 flex flex-col justify-between gap-4 text-slate-100">
            <div className="flex items-center justify-between gap-2 text-xs font-mono text-teal-400">
              <span dir="ltr">{activeVideo.stageOrTrack}</span>
              <span dir="ltr" className="tabular-nums text-slate-400">
                {activeVideo.duration} · YouTube
              </span>
            </div>

            <div className="space-y-2.5 py-2">
              <h3 className="text-base sm:text-lg font-bold text-white leading-snug">
                <BidiText text={t(activeVideo.title, lang)} lang={lang} plain />
              </h3>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                <BidiText text={t(activeVideo.summary, lang)} lang={lang} />
              </p>
            </div>

            <div className="space-y-1.5 pt-3 border-t border-slate-800">
              <p className="text-[11px] font-semibold text-amber-300">
                {lang === 'ar' ? 'نقاط التحقق العملية في الفيديو:' : 'Lab Bench Checkpoints Covered:'}
              </p>
              <ul className="space-y-1 text-xs text-slate-300 list-disc ps-5">
                {activeVideo.keyTakeaways.map((pt, i) => (
                  <li key={i}>
                    <BidiText text={t(pt, lang)} lang={lang} />
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Chapter Playlist Selector */}
          <div className="lg:col-span-5 flex flex-col gap-2">
            {OSAMA_YOUTUBE_LESSONS.map((vid) => {
              const selected = vid.id === activeVideo.id;
              return (
                <button
                  key={vid.id}
                  type="button"
                  onClick={() => setSelectedVideoId(vid.id)}
                  className={`text-start rounded-lg border p-3.5 transition-colors space-y-1 ${
                    selected
                      ? 'border-teal-600 dark:border-teal-400 bg-teal-50/60 dark:bg-teal-950/35'
                      : 'border-slate-200 dark:border-slate-800 hover:border-slate-400 dark:hover:border-slate-600'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 text-[11px] font-mono text-slate-500 dark:text-slate-400">
                    <span dir="ltr">{vid.stageOrTrack}</span>
                    <span dir="ltr" className="tabular-nums">
                      {vid.duration}
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm font-semibold text-slate-900 dark:text-white leading-snug">
                    <BidiText text={t(vid.title, lang)} lang={lang} />
                  </p>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Physical Hardware Bridge for Level 1 Lesson */}
      <HardwareBridgePanel
        lang={lang}
        projectId="lesson-l1-02-smart-light-adaptive-lamp"
        titleEn="Smart Light-Adaptive Lamp (LDR + PWM)"
        platform="Arduino Uno R3"
        voltage="5V USB / TTL"
        code={activeStage === 'modify' ? codeDraft : STARTER_LAMP_CODE}
        labModuleId="lamp"
        onVerifyRealSilicon={onVerifyHardwareSilicon}
        wiringTable={[
          {
            componentPin: 'LDR Leg 1 / Leg 2 + 10kΩ',
            boardPin: '5V / A0 Node / GND',
            railOrSignal: '0–5V Analog Voltage Divider',
            note: {
              en: '10kΩ pull-down creates measurable voltage drop across A0.',
              ar: 'مقاومة 10kΩ تشكل مقسم جهد مقروءاً على المنفذ A0.',
            },
          },
          {
            componentPin: 'LED Anode (+) via 220Ω',
            boardPin: '~D9 (Hardware PWM)',
            railOrSignal: '5V PWM (490 Hz)',
            note: {
              en: '220Ω resistor caps current at ~13.6 mA to protect ~D9.',
              ar: 'مقاومة 220Ω تحد التيار عند ~13.6mA لحماية المنفذ ~D9.',
            },
          },
        ]}
      />
        </>
      )}
    </div>
  );
};
