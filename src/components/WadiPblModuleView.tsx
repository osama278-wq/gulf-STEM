import React, { useMemo, useState } from 'react';
import {
  Activity,
  Award,
  BookOpen,
  Calculator,
  Check,
  CheckCircle2,
  ClipboardCheck,
  Copy,
  ShieldAlert,
  Sparkles,
} from 'lucide-react';
import {
  CAPSTONE_PRESENTATION_RUBRIC,
  CIRCUIT_DIAGRAM_CHECKLIST,
  WADI_HIGHLIGHTS,
  WADI_MODULE_META,
  WADI_PINOUT_TABLE,
} from '../data/wadiModuleData';
import { calculateRubricTotal } from '../lib/circuitSim';
import { t, UI_STRINGS } from '../lib/i18n';
import {
  calculateBatteryBudget,
  computeSpeedOfSoundMs,
  validateWadiMathAnswers,
  WADI_ESP32_DEEP_SLEEP_CODE,
  type WadiMathCheckResult,
} from '../lib/wadiSim';
import type { Language, MentorContext } from '../types';
import { BidiText } from './BidiText';
import { HardwareBridgePanel } from './HardwareBridgePanel';
import { WadiWorkbenchSvg } from './WadiWorkbenchSvg';

interface WadiPblModuleViewProps {
  lang: Language;
  onOpenReference: () => void;
  onOpenMentor: (ctx: MentorContext) => void;
}

type WadiTab = 'simulator' | 'math' | 'checklist' | 'rubric';

export const WadiPblModuleView: React.FC<WadiPblModuleViewProps> = ({
  lang,
  onOpenReference,
  onOpenMentor,
}) => {
  const [activeTab, setActiveTab] = useState<WadiTab>('simulator');

  // Speed-of-Sound & Battery-Life Math Exercise
  const [q1SpeedMs, setQ1SpeedMs] = useState('');
  const [q2DistanceCm, setQ2DistanceCm] = useState('');
  const [q3AvgCurrentMa, setQ3AvgCurrentMa] = useState('');
  const [q4AutonomyDays, setQ4AutonomyDays] = useState('');
  const [mathCheck, setMathCheck] = useState<WadiMathCheckResult | null>(null);
  const [showDerivation, setShowDerivation] = useState(false);

  // Interactive Solar Deep-Sleep Battery & Acoustics Explorer sliders
  const [expBatteryMah, setExpBatteryMah] = useState(2000);
  const [expActiveSec, setExpActiveSec] = useState(6);
  const [expWakeIntervalSec, setExpWakeIntervalSec] = useState(300);
  const [expTempC, setExpTempC] = useState(45);

  const explorerBudget = useMemo(
    () =>
      calculateBatteryBudget({
        batteryCapacityMah: expBatteryMah,
        activeCurrentMa: 120,
        activeSeconds: expActiveSec,
        wakeIntervalSeconds: expWakeIntervalSec,
        sleepCurrentUa: 10,
      }),
    [expBatteryMah, expActiveSec, expWakeIntervalSec],
  );

  const explorerSpeedMs = useMemo(
    () => computeSpeedOfSoundMs(expTempC),
    [expTempC],
  );
  const explorerSpeedErrorPct = useMemo(() => {
    const v20 = computeSpeedOfSoundMs(20);
    return Number(((Math.abs(explorerSpeedMs - v20) / explorerSpeedMs) * 100).toFixed(2));
  }, [explorerSpeedMs]);

  // Interactive 8-Point Circuit Diagram Pre-Power Checklist
  const [checkedCircuitIds, setCheckedCircuitIds] = useState<string[]>([
    'chk-divider-orient',
    'chk-common-gnd',
  ]);

  const toggleCircuitCheck = (id: string) => {
    setCheckedCircuitIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  // Interactive Capstone Presentation Rubric scores (1–4)
  const [rubricScores, setRubricScores] = useState<Record<string, 1 | 2 | 3 | 4>>({
    'cap-problem': 3,
    'cap-hardware': 3,
    'cap-power': 3,
    'cap-demo': 3,
  });

  const rubricTally = useMemo(
    () => calculateRubricTotal(rubricScores),
    [rubricScores],
  );

  const [copiedCode, setCopiedCode] = useState(false);

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(WADI_ESP32_DEEP_SLEEP_CODE);
      setCopiedCode(true);
      window.setTimeout(() => setCopiedCode(false), 1800);
    } catch {
      // Ignore clipboard failures in restricted preview frames
    }
  };

  const handleCheckMath = (e: React.FormEvent) => {
    e.preventDefault();
    setMathCheck(
      validateWadiMathAnswers({
        q1SpeedMs,
        q2DistanceCm,
        q3AvgCurrentMa,
        q4AutonomyDays,
      }),
    );
  };

  const openWadiMentor = () => {
    onOpenMentor({
      id: 'L4-04-wadi-flood',
      title: WADI_MODULE_META.title,
      platform: 'ESP32 (3.3V Deep Sleep 10 µA) + Ultrasonic (JSN-SR04T/HC-SR04) + Solar LiFePO4',
      voltage: '5V Sensor Rail / 3.33V Scaled ECHO on GPIO18 (1kΩ / 2kΩ Divider)',
      wiringSummary:
        'Ultrasonic ECHO -> 1kΩ -> GPIO18 -> 2kΩ -> GND (3.33V max); Ultrasonic TRIG -> GPIO5; Strobe LED + 220Ω -> GPIO25; Piezo Siren via 2N2222 NPN -> GPIO26; Shaded Temp Probe -> GPIO4 (+ pull-up to 3V3); Common GND across all rails.',
      defaultCode: WADI_ESP32_DEEP_SLEEP_CODE,
      quickSymptoms: [
        {
          en: 'pulseIn(PIN_ECHO, HIGH) always returns 0 after adding the 1kΩ/2kΩ divider',
          ar: 'دالة pulseIn(PIN_ECHO, HIGH) تُرجع 0 دائماً بعد تركيب مقسم 1kΩ/2kΩ',
        },
        {
          en: 'prevWaterHeightCm resets to -1 after every ESP32 Deep Sleep wake so rate-of-rise is always 0',
          ar: 'المتغير prevWaterHeightCm يعود إلى -1 بعد كل استيقاظ من النوم العميق فيبقى معدل الارتفاع 0',
        },
        {
          en: 'LiFePO4 battery drains in 4 days instead of 27 days even with esp_deep_sleep_start()',
          ar: 'بطارية LiFePO4 تفرغ خلال 4 أيام بدلاً من 27 يوماً رغم تفعيل النوم العميق Deep Sleep',
        },
      ],
    });
  };

  const allCircuitChecked =
    checkedCircuitIds.length === CIRCUIT_DIAGRAM_CHECKLIST.length;

  return (
    <div className="space-y-5">
      {/* Header & Driving Question Banner */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-2 max-w-3xl">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="font-mono font-semibold text-teal-700 dark:text-teal-400">
                {t(WADI_MODULE_META.lessonCode, lang)}
              </span>
              <span className="text-slate-300 dark:text-slate-700" aria-hidden="true">
                ·
              </span>
              <span className="text-slate-600 dark:text-slate-400">
                <BidiText text={t(WADI_MODULE_META.hardwareSummary, lang)} lang={lang} />
              </span>
            </div>

            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white leading-snug">
              <BidiText text={t(WADI_MODULE_META.title, lang)} lang={lang} plain />
            </h1>

            <div className="rounded-lg border border-sky-200 dark:border-sky-900/70 bg-sky-50/55 dark:bg-sky-950/25 px-4 py-3 space-y-1">
              <p className="text-[11px] font-bold uppercase tracking-wide text-sky-800 dark:text-sky-300">
                {lang === 'ar' ? 'السؤال المحوري للمشروع' : 'Driving Question'}
              </p>
              <p className="text-sm sm:text-base font-medium text-slate-900 dark:text-slate-100 leading-relaxed">
                <BidiText text={t(WADI_MODULE_META.drivingQuestion, lang)} lang={lang} />
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={openWadiMentor}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-teal-700 hover:bg-teal-800 dark:bg-teal-500 dark:hover:bg-teal-400 text-white dark:text-slate-950 text-xs sm:text-sm font-semibold whitespace-nowrap transition-colors"
            >
              <Sparkles className="w-4 h-4" aria-hidden="true" />
              <span>
                {lang === 'ar' ? 'المرشد الهندسي الذكي' : 'AI Engineering Mentor'}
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

        {/* 4 Key Engineering Highlights Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 border-t border-slate-200 dark:border-slate-800 pt-4">
          {WADI_HIGHLIGHTS.map((item) => (
            <div key={item.metric} className="space-y-0.5">
              <p className="text-base sm:text-lg font-bold font-mono text-teal-700 dark:text-teal-400 text-start">
                <bdi dir="ltr">{item.metric}</bdi>
              </p>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                <BidiText text={t(item.label, lang)} lang={lang} plain />
              </p>
            </div>
          ))}
        </div>

        {/* 4 Deliverable Tabs */}
        <div
          role="tablist"
          aria-label={
            lang === 'ar'
              ? 'مخرجات مشروع الإنذار المبكر للأودية وخزانات المياه'
              : 'Solar Wadi Flash-Flood & Tank Telemetry Deliverables'
          }
          className="inline-flex flex-wrap gap-1 rounded-lg bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-1"
        >
          {(
            [
              {
                id: 'simulator',
                icon: Activity,
                en: '1. Wadi/Tank & Deep Sleep Simulator',
                ar: '1. محاكي السيل والنوم العميق',
              },
              {
                id: 'math',
                icon: Calculator,
                en: '2. Speed-of-Sound & Battery Math',
                ar: '2. سرعة الصوت وميزانية البطارية',
              },
              {
                id: 'checklist',
                icon: ClipboardCheck,
                en: '3. Circuit Diagram Checklist & 1kΩ/2kΩ',
                ar: '3. قائمة فحص الدائرة ومقسم 1kΩ/2kΩ',
              },
              {
                id: 'rubric',
                icon: Award,
                en: '4. Capstone Rubric & Deep-Sleep C++',
                ar: '4. سلم تقييم التخرج وكود C++',
              },
            ] as const
          ).map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-white dark:bg-slate-800 text-teal-700 dark:text-teal-300 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <Icon className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{lang === 'ar' ? tab.ar : tab.en}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* ================================================================ */}
      {/* TAB 1: LIVE WADI / TANK & DEEP SLEEP TELEMETRY WORKBENCH         */}
      {/* ================================================================ */}
      {activeTab === 'simulator' && (
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(300px,33%)_1fr] gap-5 items-start">
          <aside className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
            <div className="space-y-1">
              <p className="text-[11px] font-bold uppercase tracking-wide text-teal-700 dark:text-teal-400">
                {lang === 'ar' ? 'بروتوكول هيدرولوجيا الأودية' : 'Field Hydrology Lab Protocol'}
              </p>
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                {lang === 'ar'
                  ? 'ميّز بين المنسوب الطبيعي وموجة السيل الجارف'
                  : 'Distinguish Normal Water Levels from Flash-Flood Surges'}
              </h2>
            </div>

            <ol className="space-y-2.5 text-xs sm:text-sm text-slate-700 dark:text-slate-300 list-decimal ps-5 leading-relaxed">
              <li>
                <BidiText
                  text={
                    lang === 'ar'
                      ? 'بدّل بين موقعي "وادي ناءٍ (300 cm)" و "خزان سطحي (200 cm)"، ثم افحص مقسم الجهد 1kΩ / 2kΩ الذي يخفض إشارة ECHO من 5.0V إلى 3.33V الآمنة على GPIO18.'
                      : 'Switch between Remote Wadi (300 cm) and Rooftop Tank (200 cm), and verify the 1kΩ / 2kΩ divider clamping 5.0V ECHO to 3.33V on GPIO18.'
                  }
                  lang={lang}
                />
              </li>
              <li>
                <BidiText
                  text={
                    lang === 'ar'
                      ? 'اضغط "موجة سيل جارف (+18)" وشاهد تفعيل حالة FLASH_FLOOD_ALERT مع المصباح التحذيري والصافرة على GPIO25/26 وإرسال بلاغ طوارئ سحابي.'
                      : 'Click "Flash-Flood Surge (+18)" to trigger FLASH_FLOOD_ALERT, activating the local strobe & piezo siren (GPIO25/26) plus the cloud SOS packet.'
                  }
                  lang={lang}
                />
              </li>
              <li>
                <BidiText
                  text={
                    lang === 'ar'
                      ? 'اختبر زر "نوم عميق (10 µA)" لترى كيف يحفظ المعالج آخر قراءة في ذاكرة RTC_DATA_ATTR ثم يستيقظ دورياً لقياس معدل الارتفاع cm/min.'
                      : 'Toggle "Enter Deep Sleep (10 µA)" to observe ultra-low-power standby while RTC_DATA_ATTR preserves the previous water height for cm/min calculations.'
                  }
                  lang={lang}
                />
              </li>
            </ol>

            <div className="rounded-lg border border-amber-200 dark:border-amber-900/70 bg-amber-50/50 dark:bg-amber-950/25 p-3.5 space-y-1.5 text-xs">
              <p className="font-bold text-amber-900 dark:text-amber-300 inline-flex items-center gap-1.5">
                <ShieldAlert className="w-3.5 h-3.5" aria-hidden="true" />
                {lang === 'ar'
                  ? 'لماذا نراقب معدل الارتفاع (cm/min) وليس المنسوب فقط؟'
                  : 'Why Track Rate-of-Rise (cm/min) Instead of Height Alone?'}
              </p>
              <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
                <BidiText
                  text={
                    lang === 'ar'
                      ? 'في الأودية الجبلية الخليجية قد يرتفع السيل بمعدل يتجاوز 10 cm/min قبل أن يصل المنسوب إلى ذروته، مما يمنح فرق السلامة والسائقين دقائق حاسمة للإخلاء، بينما ارتفاع بطيء (1–2 cm/min) قد يكون مجرد تعبئة خزان عادية.'
                      : 'In steep Gulf wadis, a flash-flood wall can surge >= 10 cm/min well before total depth peaks—buying crucial evacuation minutes—whereas a steady 1–2 cm/min rise is normal rooftop tank refilling.'
                  }
                  lang={lang}
                />
              </p>
            </div>
          </aside>

          <div>
            <WadiWorkbenchSvg lang={lang} />
          </div>
        </div>
      )}

      {/* ================================================================ */}
      {/* TAB 2: SPEED-OF-SOUND & BATTERY-LIFE ENERGY BUDGETING MATH       */}
      {/* ================================================================ */}
      {activeTab === 'math' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-start">
          {/* Checked 4-Question Engineering Calculation Form */}
          <form
            onSubmit={handleCheckMath}
            className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4"
          >
            <div className="space-y-1">
              <p className="inline-flex items-center gap-1.5 text-xs font-bold text-teal-700 dark:text-teal-400">
                <Calculator className="w-3.5 h-3.5" aria-hidden="true" />
                {lang === 'ar'
                  ? 'تمارين فيزياء الموجات فوق الصوتية وميزانية البطارية (الصفوف 11–12)'
                  : 'Speed-of-Sound Compensation & Battery-Life Budgeting Lab'}
              </p>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                {lang === 'ar'
                  ? 'احسب تعويض حرارة الصيف (45°C) وعمر بطارية 2000 mAh'
                  : 'Compensate 45°C Desert Acoustics & Size Deep-Sleep Autonomy'}
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                <BidiText
                  text={
                    lang === 'ar'
                      ? 'المعطيات: درجة حرارة هواء الوادي T = 45°C، زمن ذهاب وعودة النبضة t = 10,000 µs (0.010 s)، بطارية LiFePO4 بسعة 2000 mAh (سعة قابلة للاستخدام 80% = 1600 mAh)، يستيقظ ESP32 لمدة 6 s بتيار 120 mA كل 300 s (وينام 294 s بتيار 10 µA = 0.01 mA).'
                      : 'Given: Wadi air temperature T = 45°C, round-trip ultrasonic pulse t = 10,000 µs (0.010 s), 2000 mAh LiFePO4 pack (80% usable = 1600 mAh), ESP32 wakes 6 s @ 120 mA every 300 s (sleeping 294 s @ 10 µA = 0.01 mA).'
                  }
                  lang={lang}
                />
              </p>
            </div>

            <div
              dir="ltr"
              className="rounded-lg bg-slate-950 border border-slate-800 p-3.5 font-mono text-[11px] text-slate-200 space-y-1 text-start"
            >
              <p className="text-teal-400 font-semibold">
                // Acoustic & Deep-Sleep Duty-Cycle Equations
              </p>
              <p>v(T) = 331.3 + 0.606 × T (m/s) &nbsp;|&nbsp; d = (v(T) × t) / 2</p>
              <p>I_avg = (I_active × t_active + I_sleep × t_sleep) / T_cycle</p>
              <p>Autonomy_days = (0.80 × C_batt_mAh) / (I_avg_mA × 24 h/day)</p>
            </div>

            {/* Q1: Speed of sound at 45°C */}
            <div className="space-y-1">
              <label
                htmlFor="wadi-q1"
                className="block text-xs sm:text-sm font-semibold text-slate-900 dark:text-white"
              >
                <BidiText
                  text={
                    lang === 'ar'
                      ? '1. ما سرعة الصوت في الهواء عند حرارة الصحراء T = 45°C؟'
                      : '1. Temperature-compensated speed of sound v(45°C):'
                  }
                  lang={lang}
                />
              </label>
              <div className="flex flex-wrap items-center gap-2">
                <input
                  id="wadi-q1"
                  type="number"
                  step="0.01"
                  dir="ltr"
                  value={q1SpeedMs}
                  onChange={(e) => setQ1SpeedMs(e.target.value)}
                  placeholder="e.g. 358.57"
                  className="w-32 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm font-mono text-slate-900 dark:text-white focus:outline-none focus:border-teal-600"
                />
                <span dir="ltr" className="text-xs font-mono text-slate-500">
                  m/s
                </span>
                {mathCheck && (
                  <span
                    className={`text-xs font-semibold ${
                      mathCheck.q1Correct
                        ? 'text-emerald-700 dark:text-emerald-400'
                        : 'text-rose-700 dark:text-rose-400'
                    }`}
                  >
                    {mathCheck.q1Correct
                      ? lang === 'ar'
                        ? '✓ صحيح (358.57 m/s)'
                        : '✓ Correct (358.57 m/s)'
                      : lang === 'ar'
                      ? '✗ احسب 331.3 + 0.606 × 45'
                      : '✗ Compute 331.3 + 0.606 × 45'}
                  </span>
                )}
              </div>
            </div>

            {/* Q2: Compensated Air Gap Distance */}
            <div className="space-y-1">
              <label
                htmlFor="wadi-q2"
                className="block text-xs sm:text-sm font-semibold text-slate-900 dark:text-white"
              >
                <BidiText
                  text={
                    lang === 'ar'
                      ? '2. احسب المسافة الحقيقية للماء (Air Gap) لنبضة 10,000 µs عند 45°C:'
                      : '2. Compensated air-gap distance for t = 10,000 µs (0.010 s) at 45°C:'
                  }
                  lang={lang}
                />
              </label>
              <div className="flex flex-wrap items-center gap-2">
                <input
                  id="wadi-q2"
                  type="number"
                  step="0.1"
                  dir="ltr"
                  value={q2DistanceCm}
                  onChange={(e) => setQ2DistanceCm(e.target.value)}
                  placeholder="e.g. 179.3"
                  className="w-32 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm font-mono text-slate-900 dark:text-white focus:outline-none focus:border-teal-600"
                />
                <span dir="ltr" className="text-xs font-mono text-slate-500">
                  cm
                </span>
                {mathCheck && (
                  <span
                    className={`text-xs font-semibold ${
                      mathCheck.q2Correct
                        ? 'text-emerald-700 dark:text-emerald-400'
                        : 'text-rose-700 dark:text-rose-400'
                    }`}
                  >
                    {mathCheck.q2Correct
                      ? lang === 'ar'
                        ? '✓ صحيح (179.3 cm)'
                        : '✓ Correct (179.3 cm)'
                      : lang === 'ar'
                      ? '✗ احسب (0.010 × 358.57) / 2 ثم حوّل إلى cm'
                      : '✗ Compute (0.010 × 358.57) / 2 and convert m to cm'}
                  </span>
                )}
              </div>
            </div>

            {/* Q3: Duty-Cycle Average Current */}
            <div className="space-y-1">
              <label
                htmlFor="wadi-q3"
                className="block text-xs sm:text-sm font-semibold text-slate-900 dark:text-white"
              >
                <BidiText
                  text={
                    lang === 'ar'
                      ? '3. ما متوسط استهلاك التيار I_avg خلال دورة 300 s (6 s @ 120 mA + 294 s @ 0.01 mA)؟'
                      : '3. Duty-cycle average current I_avg over 300 s (6 s @ 120 mA + 294 s @ 10 µA):'
                  }
                  lang={lang}
                />
              </label>
              <div className="flex flex-wrap items-center gap-2">
                <input
                  id="wadi-q3"
                  type="number"
                  step="0.01"
                  dir="ltr"
                  value={q3AvgCurrentMa}
                  onChange={(e) => setQ3AvgCurrentMa(e.target.value)}
                  placeholder="e.g. 2.41"
                  className="w-32 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm font-mono text-slate-900 dark:text-white focus:outline-none focus:border-teal-600"
                />
                <span dir="ltr" className="text-xs font-mono text-slate-500">
                  mA
                </span>
                {mathCheck && (
                  <span
                    className={`text-xs font-semibold ${
                      mathCheck.q3Correct
                        ? 'text-emerald-700 dark:text-emerald-400'
                        : 'text-rose-700 dark:text-rose-400'
                    }`}
                  >
                    {mathCheck.q3Correct
                      ? lang === 'ar'
                        ? '✓ صحيح (2.41 mA)'
                        : '✓ Correct (2.41 mA)'
                      : lang === 'ar'
                      ? '✗ احسب (120×6 + 0.01×294) / 300'
                      : '✗ Compute (120×6 + 0.01×294) / 300'}
                  </span>
                )}
              </div>
            </div>

            {/* Q4: Battery Autonomy Days */}
            <div className="space-y-1">
              <label
                htmlFor="wadi-q4"
                className="block text-xs sm:text-sm font-semibold text-slate-900 dark:text-white"
              >
                <BidiText
                  text={
                    lang === 'ar'
                      ? '4. كم يوماً تعمل العقدة دون شحن شمسي على 1600 mAh قابلة للاستخدام؟'
                      : '4. Dark-sky battery autonomy (days) on 1600 mAh usable LiFePO4:'
                  }
                  lang={lang}
                />
              </label>
              <div className="flex flex-wrap items-center gap-2">
                <input
                  id="wadi-q4"
                  type="number"
                  step="0.1"
                  dir="ltr"
                  value={q4AutonomyDays}
                  onChange={(e) => setQ4AutonomyDays(e.target.value)}
                  placeholder="e.g. 27.7"
                  className="w-32 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm font-mono text-slate-900 dark:text-white focus:outline-none focus:border-teal-600"
                />
                <span dir="ltr" className="text-xs font-mono text-slate-500">
                  days
                </span>
                {mathCheck && (
                  <span
                    className={`text-xs font-semibold ${
                      mathCheck.q4Correct
                        ? 'text-emerald-700 dark:text-emerald-400'
                        : 'text-rose-700 dark:text-rose-400'
                    }`}
                  >
                    {mathCheck.q4Correct
                      ? lang === 'ar'
                        ? '✓ صحيح (27.7 days)'
                        : '✓ Correct (27.7 days)'
                      : lang === 'ar'
                      ? '✗ احسب 1600 / (2.41 × 24)'
                      : '✗ Compute 1600 / (2.41 × 24)'}
                  </span>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 pt-1">
              <button
                type="submit"
                className="px-4 py-2 rounded-lg bg-teal-700 hover:bg-teal-800 dark:bg-teal-500 dark:hover:bg-teal-400 text-white dark:text-slate-950 text-xs sm:text-sm font-semibold"
              >
                {lang === 'ar' ? 'التحقق من الحسابات' : 'Check Calculations'}
              </button>
              <button
                type="button"
                onClick={() => setShowDerivation((p) => !p)}
                className="px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-teal-600"
              >
                {showDerivation
                  ? lang === 'ar'
                    ? 'إخفاء خطوات الحل'
                    : 'Hide Worked Derivation'
                  : lang === 'ar'
                  ? 'إظهار خطوات الحل'
                  : 'Show Worked Derivation'}
              </button>
              {mathCheck && (
                <span className="text-xs font-mono font-bold text-teal-700 dark:text-teal-400">
                  {lang === 'ar'
                    ? `النتيجة: ${mathCheck.score} / 4`
                    : `Score: ${mathCheck.score} / 4`}
                </span>
              )}
            </div>

            {showDerivation && (
              <div
                dir="ltr"
                className="rounded-lg bg-slate-950 border border-slate-800 p-3.5 font-mono text-xs text-slate-200 space-y-1 text-start"
              >
                <p className="text-teal-400 font-semibold">
                  // Step-by-Step Gulf Acoustics & Deep-Sleep Energy Derivation
                </p>
                <p>1) v(45°C)   = 331.3 + (0.606 × 45) = 358.57 m/s (+4.2% vs 20°C!)</p>
                <p>2) Air Gap d = (0.010 s × 358.57 m/s) / 2 = 1.7929 m = 179.3 cm</p>
                <p>   (Uncompensated 343 m/s would misread 171.5 cm — a 7.8 cm error!)</p>
                <p>3) I_avg     = ((120 mA × 6 s) + (0.01 mA × 294 s)) / 300 s = 2.41 mA</p>
                <p>4) Autonomy  = 1600 mAh / (2.41 mA × 24 h/day) = 27.7 days</p>
              </div>
            )}
          </form>

          {/* Interactive Solar Deep-Sleep Battery & Speed-of-Sound Explorer */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
            <div className="space-y-1">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                {lang === 'ar'
                  ? 'مستكشف ميزانية البطارية وسرعة الصوت التفاعلي'
                  : 'Interactive Solar Deep-Sleep & Acoustics Explorer'}
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                {lang === 'ar'
                  ? 'غيّر سعة بطارية LiFePO4 وفترة الاستيقاظ ودرجة حرارة الصحراء لقياس الاستقلالية ودقة الصوت.'
                  : 'Tune LiFePO4 capacity, wake burst duration, sleep interval, and desert heat to size your solar node.'}
              </p>
            </div>

            <div className="space-y-3">
              <label className="block space-y-1">
                <div className="flex justify-between text-xs font-medium text-slate-700 dark:text-slate-300">
                  <span>{lang === 'ar' ? 'سعة بطارية LiFePO4' : 'LiFePO4 Battery Capacity'}</span>
                  <span dir="ltr" className="font-mono font-bold text-teal-700 dark:text-teal-400">
                    {expBatteryMah} mAh ({explorerBudget.usableCapacityMah} mAh usable)
                  </span>
                </div>
                <input
                  type="range"
                  min={1000}
                  max={5000}
                  step={250}
                  value={expBatteryMah}
                  onChange={(e) => setExpBatteryMah(Number(e.target.value))}
                  className="w-full accent-teal-600"
                />
              </label>

              <label className="block space-y-1">
                <div className="flex justify-between text-xs font-medium text-slate-700 dark:text-slate-300">
                  <span>{lang === 'ar' ? 'مدة الاستيقاظ والإرسال (120 mA)' : 'Active Burst Window (120 mA)'}</span>
                  <span dir="ltr" className="font-mono font-bold text-teal-700 dark:text-teal-400">
                    {expActiveSec} s
                  </span>
                </div>
                <input
                  type="range"
                  min={2}
                  max={20}
                  step={1}
                  value={expActiveSec}
                  onChange={(e) => setExpActiveSec(Number(e.target.value))}
                  className="w-full accent-teal-600"
                />
              </label>

              <label className="block space-y-1">
                <div className="flex justify-between text-xs font-medium text-slate-700 dark:text-slate-300">
                  <span>{lang === 'ar' ? 'فاصل الاستيقاظ الدوري' : 'Deep-Sleep Wake Interval'}</span>
                  <span dir="ltr" className="font-mono font-bold text-teal-700 dark:text-teal-400">
                    {expWakeIntervalSec} s ({(expWakeIntervalSec / 60).toFixed(1)} min)
                  </span>
                </div>
                <input
                  type="range"
                  min={60}
                  max={900}
                  step={30}
                  value={expWakeIntervalSec}
                  onChange={(e) => setExpWakeIntervalSec(Number(e.target.value))}
                  className="w-full accent-teal-600"
                />
              </label>

              <label className="block space-y-1">
                <div className="flex justify-between text-xs font-medium text-slate-700 dark:text-slate-300">
                  <span>{lang === 'ar' ? 'حرارة هواء الوادي الصحراوي' : 'Desert Air Temperature T'}</span>
                  <span dir="ltr" className="font-mono font-bold text-amber-700 dark:text-amber-400">
                    {expTempC}°C
                  </span>
                </div>
                <input
                  type="range"
                  min={10}
                  max={52}
                  step={1}
                  value={expTempC}
                  onChange={(e) => setExpTempC(Number(e.target.value))}
                  className="w-full accent-amber-600"
                />
              </label>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-1">
              <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-3">
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  {lang === 'ar' ? 'سرعة الصوت المعوضة v(T)' : 'Compensated Speed v(T)'}
                </p>
                <p dir="ltr" className="text-lg font-mono font-bold text-sky-700 dark:text-sky-400 text-start">
                  {explorerSpeedMs} m/s
                </p>
                <p dir="ltr" className="text-[10px] font-mono text-slate-500 text-start">
                  {explorerSpeedErrorPct}% drift vs 20°C
                </p>
              </div>
              <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-3">
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  {lang === 'ar' ? 'متوسط التيار I_avg (نوم 10 µA)' : 'Average Current I_avg'}
                </p>
                <p dir="ltr" className="text-lg font-mono font-bold text-teal-700 dark:text-teal-400 text-start">
                  {explorerBudget.averageCurrentMa.toFixed(2)} mA
                </p>
                <p dir="ltr" className="text-[10px] font-mono text-slate-500 text-start">
                  vs 120 mA always-on
                </p>
              </div>
              <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-3">
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  {lang === 'ar' ? 'الاستقلالية بدون شمس' : 'No-Sun Battery Autonomy'}
                </p>
                <p dir="ltr" className="text-lg font-mono font-bold text-emerald-700 dark:text-emerald-400 text-start">
                  {explorerBudget.autonomyDays} days
                </p>
                <p dir="ltr" className="text-[10px] font-mono text-slate-500 text-start">
                  ({explorerBudget.autonomyHours} hours)
                </p>
              </div>
              <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-3">
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  {lang === 'ar' ? 'استهلاك الطاقة اليومي' : 'Daily Energy Demand'}
                </p>
                <p dir="ltr" className="text-lg font-mono font-bold text-amber-700 dark:text-amber-400 text-start">
                  {explorerBudget.dailyEnergyWh} Wh/day
                </p>
                <p dir="ltr" className="text-[10px] font-mono text-slate-500 text-start">
                  6V 2W panel yields ~8 Wh/day
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ================================================================ */}
      {/* TAB 3: CIRCUIT DIAGRAM CHECKLIST & SAFE 1kΩ / 2kΩ PINOUT         */}
      {/* ================================================================ */}
      {activeTab === 'checklist' && (
        <div className="space-y-5">
          {/* Interactive 8-Point Pre-Power Circuit Diagram Checklist */}
          <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <ClipboardCheck className="w-4 h-4 text-teal-700 dark:text-teal-400" aria-hidden="true" />
                  <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                    {lang === 'ar'
                      ? 'قائمة فحص مخطط الدائرة قبل توصيل الطاقة (8 نقاط)'
                      : 'Pre-Power Circuit Diagram Verification Checklist (8 Points)'}
                  </h2>
                </div>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
                  <BidiText
                    text={
                      lang === 'ar'
                        ? 'تحقق من كل نقطة بالملتيميتر قبل توصيل بطارية LiFePO4 أو منفذ USB لحماية ESP32 وضمان نوم عميق حقيقي بـ 10 µA.'
                        : 'Verify each schematic checkpoint with a multimeter before connecting LiFePO4 or USB power to protect GPIO18 and achieve true 10 µA Deep Sleep.'
                    }
                    lang={lang}
                  />
                </p>
              </div>

              <span
                dir="ltr"
                className={`text-xs font-mono font-bold px-3 py-1.5 rounded-lg border ${
                  allCircuitChecked
                    ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300'
                    : 'border-amber-400/70 bg-amber-50 dark:bg-amber-950/30 text-amber-800 dark:text-amber-300'
                }`}
              >
                {checkedCircuitIds.length} / {CIRCUIT_DIAGRAM_CHECKLIST.length}{' '}
                {allCircuitChecked ? 'READY TO POWER ON' : 'CHECKS VERIFIED'}
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {CIRCUIT_DIAGRAM_CHECKLIST.map((item) => {
                const checked = checkedCircuitIds.includes(item.id);
                return (
                  <label
                    key={item.id}
                    className={`flex items-start gap-3 rounded-lg border p-3.5 cursor-pointer transition-colors ${
                      checked
                        ? 'border-emerald-400 dark:border-emerald-800 bg-emerald-50/45 dark:bg-emerald-950/20'
                        : 'border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-950 hover:border-teal-600'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleCircuitCheck(item.id)}
                      className="mt-1 h-4 w-4 accent-teal-700 shrink-0"
                    />
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          dir="ltr"
                          className="text-[11px] font-mono font-bold text-teal-700 dark:text-teal-400"
                        >
                          {item.code}
                        </span>
                        <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                          · {t(item.category, lang)}
                        </span>
                      </div>
                      <p className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white leading-snug">
                        <BidiText text={t(item.title, lang)} lang={lang} />
                      </p>
                      <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                        <BidiText text={t(item.verifyStep, lang)} lang={lang} />
                      </p>
                    </div>
                  </label>
                );
              })}
            </div>
          </section>

          {/* Safe Pinout Wiring Table highlighting 5.0V -> 3.33V ECHO Divider */}
          <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                {lang === 'ar'
                  ? 'جدول التوصيل الآمن لـ ESP32 ومقسم الجهد 1kΩ / 2kΩ'
                  : 'ESP32 Safe Pinout Table & 1kΩ / 2kΩ (5.0V → 3.33V) Divider'}
              </h3>
              <span
                dir="ltr"
                className="text-xs font-mono font-semibold text-emerald-700 dark:text-emerald-400"
              >
                V_GPIO18 = 5.0V × (2kΩ / 3kΩ) = 3.33V SAFE
              </span>
            </div>

            <div className="overflow-x-auto rounded-lg border border-slate-200 dark:border-slate-800">
              <table className="w-full text-xs sm:text-sm border-collapse">
                <thead className="bg-slate-50 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300">
                  <tr>
                    <th className="py-2.5 px-3 text-start font-semibold">
                      {lang === 'ar' ? 'المكوّن / المسار' : 'Component / Signal Path'}
                    </th>
                    <th className="py-2.5 px-3 text-start font-semibold">
                      {lang === 'ar' ? 'منفذ ESP32' : 'ESP32 Pin'}
                    </th>
                    <th className="py-2.5 px-3 text-start font-semibold">
                      {lang === 'ar' ? 'مواصفات الجهد' : 'Voltage Spec'}
                    </th>
                    <th className="py-2.5 px-3 text-start font-semibold">
                      {lang === 'ar' ? 'ملاحظة السلامة الهندسية' : 'Engineering Safety Note'}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                  {WADI_PINOUT_TABLE.map((row) => (
                    <tr key={row.component} className="align-top">
                      <td
                        dir="ltr"
                        className="py-2.5 px-3 font-mono text-xs font-semibold text-slate-900 dark:text-white text-start"
                      >
                        {row.component}
                      </td>
                      <td
                        dir="ltr"
                        className="py-2.5 px-3 font-mono text-xs font-semibold text-teal-700 dark:text-teal-400 text-start"
                      >
                        {row.esp32Pin}
                      </td>
                      <td
                        dir="ltr"
                        className="py-2.5 px-3 font-mono text-xs text-amber-800 dark:text-amber-300 text-start"
                      >
                        {row.voltageSpec}
                      </td>
                      <td className="py-2.5 px-3 text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                        <BidiText text={t(row.safetyNote, lang)} lang={lang} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}

      {/* ================================================================ */}
      {/* TAB 4: CAPSTONE PRESENTATION RUBRIC & DEEP-SLEEP C++ HARDWARE    */}
      {/* ================================================================ */}
      {activeTab === 'rubric' && (
        <div className="space-y-5">
          {/* Interactive 4-Level x 4-Criterion Capstone Presentation Rubric */}
          <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <Award className="w-4 h-4 text-teal-700 dark:text-teal-400" aria-hidden="true" />
                  <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                    {lang === 'ar'
                      ? 'سلم تقييم عرض مشروع التخرج (4 معايير × 4 مستويات)'
                      : 'Capstone Presentation Rubric (Interactive Self-Assessment)'}
                  </h2>
                </div>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
                  {lang === 'ar'
                    ? 'اختر المستوى الذي يحققه فريقك في كل معيار لحساب درجة جاهزية العرض الهندسي قبل المناقشة.'
                    : 'Select your team’s mastery level across each criterion to score capstone defense readiness.'}
                </p>
              </div>

              <div className="rounded-lg border border-teal-500/50 bg-teal-50/70 dark:bg-teal-950/35 px-4 py-2 text-end">
                <p className="text-[11px] font-semibold text-teal-800 dark:text-teal-300">
                  {lang === 'ar' ? 'الدرجة الإجمالية للتخرج' : 'Capstone Rubric Score'}
                </p>
                <p
                  dir="ltr"
                  className="text-lg font-mono font-bold text-teal-700 dark:text-teal-300 tabular-nums"
                >
                  {rubricTally.total} / {rubricTally.max} ({rubricTally.percent}%)
                </p>
              </div>
            </div>

            <div className="space-y-4">
              {CAPSTONE_PRESENTATION_RUBRIC.map((criterion) => {
                const selectedLevel = rubricScores[criterion.id] ?? 3;
                return (
                  <div
                    key={criterion.id}
                    className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-950 p-4 space-y-3"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                        <BidiText text={t(criterion.title, lang)} lang={lang} />
                      </h3>
                      <span
                        dir="ltr"
                        className="text-xs font-mono font-bold text-teal-700 dark:text-teal-400"
                      >
                        Level {selectedLevel} / 4
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                      {criterion.levels.map((lvl) => {
                        const isSelected = selectedLevel === lvl.level;
                        return (
                          <button
                            key={lvl.level}
                            type="button"
                            onClick={() =>
                              setRubricScores((prev) => ({
                                ...prev,
                                [criterion.id]: lvl.level,
                              }))
                            }
                            aria-pressed={isSelected}
                            className={`text-start rounded-lg border p-3 space-y-1.5 transition-colors ${
                              isSelected
                                ? 'border-teal-600 dark:border-teal-400 bg-teal-50/80 dark:bg-teal-950/45 ring-1 ring-teal-500/40'
                                : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-slate-400 dark:hover:border-slate-600'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-1 text-xs font-bold">
                              <span
                                className={
                                  isSelected
                                    ? 'text-teal-800 dark:text-teal-300'
                                    : 'text-slate-800 dark:text-slate-200'
                                }
                              >
                                {lvl.level} · {t(lvl.label, lang)}
                              </span>
                              {isSelected && (
                                <CheckCircle2
                                  className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400 shrink-0"
                                  aria-hidden="true"
                                />
                              )}
                            </div>
                            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                              <BidiText text={t(lvl.descriptor, lang)} lang={lang} />
                            </p>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Complete ESP32 Deep-Sleep C++ Firmware */}
          <section className="rounded-xl border border-slate-800 bg-slate-950 overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 border-b border-slate-800 bg-slate-900/80">
              <span dir="ltr" className="text-xs font-mono font-semibold text-teal-400">
                solar_wadi_flash_flood_node.ino · ESP32 Deep Sleep (10 µA) + 1kΩ/2kΩ GPIO18
              </span>
              <button
                type="button"
                onClick={handleCopyCode}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded border border-slate-700 hover:border-teal-500 text-xs font-medium text-slate-200"
              >
                {copiedCode ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" />
                    <span>{t(UI_STRINGS.projects.copied, lang)}</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{t(UI_STRINGS.projects.copyCode, lang)}</span>
                  </>
                )}
              </button>
            </div>
            <pre
              dir="ltr"
              className="p-4 text-xs font-mono text-slate-100 leading-6 overflow-x-auto max-h-[420px] text-start"
            >
              <code>{WADI_ESP32_DEEP_SLEEP_CODE}</code>
            </pre>
          </section>

          {/* Physical Hardware Bridge (WebSerial USB + .ino Download) */}
          <HardwareBridgePanel
            lang={lang}
            projectId="L4-04-wadi-flood"
            titleEn={WADI_MODULE_META.title.en}
            platform="ESP32-WROOM-32E (10 µA Deep Sleep) · JSN-SR04T / HC-SR04 + Solar LiFePO4"
            voltage="5V Sensor Rail / 3.33V Scaled ECHO on GPIO18 (1kΩ / 2kΩ Divider)"
            code={WADI_ESP32_DEEP_SLEEP_CODE}
            wiringTable={WADI_PINOUT_TABLE.map((row) => ({
              componentPin: row.component,
              boardPin: row.esp32Pin,
              railOrSignal: row.voltageSpec,
              note: row.safetyNote,
            }))}
          />
        </div>
      )}
    </div>
  );
};
