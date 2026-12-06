import React, { useMemo, useState } from 'react';
import {
  Activity,
  BookOpen,
  Calculator,
  Check,
  CheckCircle2,
  Code2,
  Copy,
  ShieldAlert,
  Sparkles,
  Wrench,
  Zap,
} from 'lucide-react';
import {
  INDUCTIVE_SPIKE_RULES,
  L298N_TROUBLESHOOT_TABLE,
  SOLAR_FSM_GUIDES,
  SOLAR_PINOUT_TABLE,
  SOLAR_WIPER_HIGHLIGHTS,
  SOLAR_WIPER_META,
} from '../data/solarWiperData';
import {
  calculateSolarPhysics,
  SOLAR_WIPER_CPP_CODE,
  validateSolarMathAnswers,
  type SolarMathCheckResult,
  type WiperFsmState,
} from '../lib/solarWiperSim';
import { t, UI_STRINGS } from '../lib/i18n';
import type { Language, MentorContext } from '../types';
import { BidiText } from './BidiText';
import { HardwareBridgePanel } from './HardwareBridgePanel';
import { SolarWiperWorkbenchSvg } from './SolarWiperWorkbenchSvg';

interface SolarWiperPblModuleViewProps {
  lang: Language;
  onOpenReference: () => void;
  onOpenMentor: (ctx: MentorContext) => void;
}

type SolarTab = 'simulator' | 'physics' | 'safety' | 'code';

export const SolarWiperPblModuleView: React.FC<SolarWiperPblModuleViewProps> = ({
  lang,
  onOpenReference,
  onOpenMentor,
}) => {
  const [activeTab, setActiveTab] = useState<SolarTab>('simulator');

  // Physics / Math Exercise state
  const [q1SarPct, setQ1SarPct] = useState('');
  const [q2PowerLossW, setQ2PowerLossW] = useState('');
  const [q3DailyKwh, setQ3DailyKwh] = useState('');
  const [mathCheck, setMathCheck] = useState<SolarMathCheckResult | null>(null);
  const [showDerivation, setShowDerivation] = useState(false);

  // Interactive Solar Farm Recovery Explorer sliders
  const [expIrradiance, setExpIrradiance] = useState(1000);
  const [expVRef, setExpVRef] = useState(2.8);
  const [expVPanel, setExpVPanel] = useState(2.1);
  const [expPanels, setExpPanels] = useState(20);
  const [expSunHours, setExpSunHours] = useState(6.5);

  const explorerCalc = useMemo(
    () =>
      calculateSolarPhysics({
        irradianceWm2: expIrradiance,
        panelAreaM2: 2.0,
        panelEfficiencyPct: 20,
        vRef: expVRef,
        vPanel: Math.min(expVPanel, expVRef),
        peakSunHours: expSunHours,
        panelCount: expPanels,
      }),
    [expIrradiance, expVRef, expVPanel, expSunHours, expPanels],
  );

  // L298N Troubleshooting filter
  const [troubleQuery, setTroubleQuery] = useState('');
  const filteredTroubleshoot = useMemo(() => {
    const q = troubleQuery.trim().toLowerCase();
    if (!q) return L298N_TROUBLESHOOT_TABLE;
    return L298N_TROUBLESHOOT_TABLE.filter(
      (row) =>
        row.symptom.en.toLowerCase().includes(q) ||
        row.symptom.ar.toLowerCase().includes(q) ||
        row.rootCause.en.toLowerCase().includes(q) ||
        row.rootCause.ar.toLowerCase().includes(q) ||
        row.measurementCheck.toLowerCase().includes(q),
    );
  }, [troubleQuery]);

  // C++ State-Machine inspector & copy button
  const [selectedFsmState, setSelectedFsmState] =
    useState<WiperFsmState>('SWEEP_FORWARD');
  const [copiedCode, setCopiedCode] = useState(false);

  const activeFsmGuide =
    SOLAR_FSM_GUIDES.find((g) => g.state === selectedFsmState) ??
    SOLAR_FSM_GUIDES[0];

  const handleCheckMath = (e: React.FormEvent) => {
    e.preventDefault();
    setMathCheck(
      validateSolarMathAnswers({
        q1SarPct,
        q2PowerLossW,
        q3DailyKwh,
      }),
    );
  };

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(SOLAR_WIPER_CPP_CODE);
      setCopiedCode(true);
      window.setTimeout(() => setCopiedCode(false), 1800);
    } catch {
      // Ignore clipboard permission errors in restricted iframes
    }
  };

  const openSolarMentor = () => {
    onOpenMentor({
      id: 'L4-02-solar-wiper',
      title: SOLAR_WIPER_META.title,
      platform: 'ESP32 (3.3V) + L298N (Isolated 7.4V 2S LiPo)',
      voltage:
        '3.3V ADC1 Logic (GPIO34/35) / 7.4V Isolated Motor Rail + Shared Star-GND',
      wiringSummary:
        'Clean Ref LDR -> GPIO34 (ADC1), Panel Dust LDR -> GPIO35 (ADC1), L298N ENA/IN1/IN2 -> GPIO25/26/27, ENB/IN3/IN4 -> GPIO33/32/14, Isolated 7.4V 2S LiPo -> L298N +12V/VS + 470uF cap + Shared Star-GND.',
      defaultCode: SOLAR_WIPER_CPP_CODE,
      quickSymptoms: [
        {
          en: 'Motors hum and stall on 7.4V battery through L298N',
          ar: 'المحركات تصدر أزيزاً وتتوقف مع بطارية 7.4V عبر L298N',
        },
        {
          en: 'ESP32 brownout resets when reversing wiper direction',
          ar: 'معالج ESP32 يعيد التشغيل عند عكس اتجاه المسّاحة',
        },
        {
          en: 'Dual-LDR triggers false cleaning passes at sunset',
          ar: 'مجسا LDR يشغلان التنظيف خطأً عند الغروب',
        },
      ],
    });
  };

  return (
    <div className="space-y-5">
      {/* Header & Driving Question Banner */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-2 max-w-3xl">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="font-mono font-semibold text-teal-700 dark:text-teal-400">
                {t(SOLAR_WIPER_META.lessonCode, lang)}
              </span>
              <span className="text-slate-300 dark:text-slate-700" aria-hidden="true">
                ·
              </span>
              <span className="text-slate-600 dark:text-slate-400">
                <BidiText text={t(SOLAR_WIPER_META.hardwareSummary, lang)} lang={lang} />
              </span>
            </div>

            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white leading-snug">
              <BidiText text={t(SOLAR_WIPER_META.title, lang)} lang={lang} plain />
            </h1>

            <div className="rounded-lg border border-amber-200 dark:border-amber-900/70 bg-amber-50/55 dark:bg-amber-950/25 px-4 py-3 space-y-1">
              <p className="text-[11px] font-bold uppercase tracking-wide text-amber-800 dark:text-amber-300">
                {lang === 'ar' ? 'السؤال المحوري للتحدي' : 'Driving Question'}
              </p>
              <p className="text-sm sm:text-base font-medium text-slate-900 dark:text-slate-100 leading-relaxed">
                <BidiText
                  text={t(SOLAR_WIPER_META.drivingQuestion, lang)}
                  lang={lang}
                />
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={openSolarMentor}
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

        {/* 4 Key Engineering Metrics Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 border-t border-slate-200 dark:border-slate-800 pt-4">
          {SOLAR_WIPER_HIGHLIGHTS.map((item) => (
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
              ? 'مخرجات تحدي روبوت تنظيف الألواح الشمسية'
              : 'Autonomous Solar PV Dust-Wiper Robot Deliverables'
          }
          className="inline-flex flex-wrap gap-1 rounded-lg bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-1"
        >
          {(
            [
              {
                id: 'simulator',
                icon: Activity,
                en: '1. Dual-LDR Simulator & Dashboard',
                ar: '1. المحاكي ولوحة الاستعادة',
              },
              {
                id: 'physics',
                icon: Calculator,
                en: '2. Solar Irradiance Physics & Math',
                ar: '2. فيزياء الإشعاع وحساب الفقد',
              },
              {
                id: 'safety',
                icon: ShieldAlert,
                en: '3. Inductive Spikes & L298N Faults',
                ar: '3. حماية النبضات وأعطال L298N',
              },
              {
                id: 'code',
                icon: Code2,
                en: '4. C++ State-Machine & USB',
                ar: '4. كود آلة الحالات ورفع USB',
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
      {/* TAB 1: LIVE DUAL-LDR ROBOT WORKBENCH & RECOVERY CURVES DASHBOARD */}
      {/* ================================================================ */}
      {activeTab === 'simulator' && (
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(300px,33%)_1fr] gap-5 items-start">
          {/* Left Guide Pane */}
          <aside className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
            <div className="space-y-1.5">
              <p className="text-[11px] font-bold uppercase tracking-wide text-teal-700 dark:text-teal-400">
                {lang === 'ar' ? 'دليل التجربة الميدانية' : 'Field Robotics Lab Protocol'}
              </p>
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                {lang === 'ar'
                  ? 'اختبر نسبة الغبار وهبوط جهد L298N ومنحنى الاستعادة'
                  : 'Test Dual-LDR Soiling, L298N Drop & Recovery Curves'}
              </h2>
            </div>

            <ol className="space-y-3 text-xs sm:text-sm text-slate-700 dark:text-slate-300 list-decimal ps-5 leading-relaxed">
              <li>
                <BidiText
                  text={
                    lang === 'ar'
                      ? 'قارن بين قراءة المجس المرجعي النظيف GPIO34 ومجس سطح اللوح GPIO35 عند اختيار عاصفة غبار (24%)؛ لاحظ تفعيل قرار التنظيف فوق عتبة 15%.'
                      : 'Compare Clean Reference LDR (GPIO34) vs. Panel-Surface LDR (GPIO35) on Haboob Dust (24%); notice the cleaning rule arm above 15%.'
                  }
                  lang={lang}
                />
              </li>
              <li>
                <BidiText
                  text={
                    lang === 'ar'
                      ? 'اضغط "تشغيل دورة التنظيف" لمراقبة تسلسل آلة الحالات VERIFY → SWEEP_FORWARD → DWELL_REVERSAL (800 ms) → SWEEP_RETURN → LOG_TELEMETRY وتسجيل شريط جديد في لوحة الاستعادة.'
                      : 'Click "Run Autonomous Wiper Pass & Log" to watch VERIFY → SWEEP_FORWARD → DWELL_REVERSAL → SWEEP_RETURN → LOG_TELEMETRY append a new before/after bar.'
                  }
                  lang={lang}
                />
              </li>
              <li>
                <BidiText
                  text={
                    lang === 'ar'
                      ? 'اختر "غروب (150 W/m²)" لتتأكد من أن قفل ضوء النهار يمنع التشغيل الكاذب ليلاً رغم ارتفاع الغبار.'
                      : 'Select "Dusk Gate (150 W/m²)" to verify the daylight minimum blocks false nighttime sweeps.'
                  }
                  lang={lang}
                />
              </li>
              <li>
                <BidiText
                  text={
                    lang === 'ar'
                      ? 'اخفض منزلق بطارية 2S LiPo نحو 6.2V ولاحظ كيف يؤدي هبوط جهد L298N (~2.0V) لهبوط جهد المحركات دون 4.5V (خطر توقف العزم).'
                      : 'Slide the isolated 2S LiPo battery down to 6.2V to observe how the ~2.0V L298N Darlington drop pulls motor voltage below 4.5V.'
                  }
                  lang={lang}
                />
              </li>
            </ol>

            <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-3.5 space-y-1.5 text-xs">
              <p className="font-bold text-slate-900 dark:text-white">
                {lang === 'ar' ? 'معادلة التنظيف الجاف' : 'Real-Time Trigger Formula'}
              </p>
              <code
                dir="ltr"
                className="block font-mono text-[11px] text-teal-800 dark:text-teal-300 text-start"
              >
                SAR = ((ADC34 − ADC35) / ADC34) × 100%
              </code>
              <code
                dir="ltr"
                className="block font-mono text-[11px] text-amber-800 dark:text-amber-300 text-start"
              >
                CLEAN_IF: (ADC34 ≥ 1100) && (SAR ≥ 15.0%)
              </code>
            </div>
          </aside>

          {/* Right Live SVG + Recovery Curves Web Dashboard */}
          <div>
            <SolarWiperWorkbenchSvg lang={lang} />
          </div>
        </div>
      )}

      {/* ================================================================ */}
      {/* TAB 2: SOLAR IRRADIANCE & PERCENTAGE LOSS PHYSICS / MATH LAB     */}
      {/* ================================================================ */}
      {activeTab === 'physics' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-start">
          {/* Guided 3-Question Grade 11-12 Physics & Math Exercise */}
          <form
            onSubmit={handleCheckMath}
            className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4"
          >
            <div className="space-y-1">
              <p className="inline-flex items-center gap-1.5 text-xs font-bold text-teal-700 dark:text-teal-400">
                <Calculator className="w-3.5 h-3.5" aria-hidden="true" />
                {lang === 'ar'
                  ? 'فيزياء الإشعاع الشمسي وحساب الفقد (الصفوف 11–12)'
                  : 'Solar Irradiance & Soiling Loss Physics Exercise (Grades 11–12)'}
              </p>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                {lang === 'ar'
                  ? 'احسب نسبة الغبار والقدرة المفقودة والطاقة المستعادة يومياً'
                  : 'Calculate Soiling Attenuation Ratio, Power Loss & Daily Energy Recovery'}
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                <BidiText
                  text={
                    lang === 'ar'
                      ? 'سيناريو ميداني: لوح شمسي مساحته A = 2.0 m² وكفاءته η = 20% تحت إشعاع G = 1000 W/m² (قدرته النظيفة P_clean = 400 W). بعد عاصفة غبار قرأ ESP32 جهد المجس المرجعي V_ref = 2.80V ومجس اللوح V_panel = 2.10V في مصفوفة من 20 لوحاً بمتوسط 6.5 ساعات ذروة شمسية يومياً.'
                      : 'Gulf Field Scenario: A solar PV module with area A = 2.0 m² and efficiency η = 20% receives G = 1000 W/m² (clean output P_clean = 400 W). After a dust storm, ESP32 measures V_ref = 2.80 V on GPIO34 and V_panel = 2.10 V on GPIO35 across a 20-panel array with 6.5 peak sun hours/day.'
                  }
                  lang={lang}
                />
              </p>
            </div>

            {/* Reference Governing Equations */}
            <div
              dir="ltr"
              className="rounded-lg bg-slate-950 border border-slate-800 p-3.5 font-mono text-[11px] text-slate-200 space-y-1 text-start"
            >
              <p className="text-teal-400 font-semibold">
                // Governing Solar Optics & Power Equations
              </p>
              <p>SAR (%) = ((V_ref − V_panel) / V_ref) × 100</p>
              <p>P_clean = G × A × η &nbsp;|&nbsp; P_loss = P_clean × (SAR / 100)</p>
              <p>ΔE_daily (kWh) = (P_loss / 1000) × Peak_Sun_Hours × N_panels</p>
            </div>

            {/* Question 1 */}
            <div className="space-y-1">
              <label
                htmlFor="solar-q1"
                className="block text-xs sm:text-sm font-semibold text-slate-900 dark:text-white"
              >
                <BidiText
                  text={
                    lang === 'ar'
                      ? '1. احسب نسبة التوهين بالغبار SAR (%) عند V_ref = 2.80V و V_panel = 2.10V:'
                      : '1. Compute Soiling Attenuation Ratio SAR (%) for V_ref = 2.80 V and V_panel = 2.10 V:'
                  }
                  lang={lang}
                />
              </label>
              <div className="flex items-center gap-2">
                <input
                  id="solar-q1"
                  type="number"
                  step="0.1"
                  dir="ltr"
                  value={q1SarPct}
                  onChange={(e) => setQ1SarPct(e.target.value)}
                  placeholder="e.g. 25"
                  className="w-32 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm font-mono text-slate-900 dark:text-white focus:outline-none focus:border-teal-600"
                />
                <span dir="ltr" className="text-xs font-mono text-slate-500">
                  %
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
                        ? '✓ صحيح (25%)'
                        : '✓ Correct (25%)'
                      : lang === 'ar'
                      ? '✗ راجع (2.80 − 2.10) ÷ 2.80'
                      : '✗ Check (2.80 − 2.10) / 2.80'}
                  </span>
                )}
              </div>
            </div>

            {/* Question 2 */}
            <div className="space-y-1">
              <label
                htmlFor="solar-q2"
                className="block text-xs sm:text-sm font-semibold text-slate-900 dark:text-white"
              >
                <BidiText
                  text={
                    lang === 'ar'
                      ? '2. كم واط (W) يفقد اللوح الواحد (P_clean = 400W) عند هذه النسبة؟'
                      : '2. Instantaneous Power Loss (W) on one 400 W panel at this soiling ratio:'
                  }
                  lang={lang}
                />
              </label>
              <div className="flex items-center gap-2">
                <input
                  id="solar-q2"
                  type="number"
                  step="0.5"
                  dir="ltr"
                  value={q2PowerLossW}
                  onChange={(e) => setQ2PowerLossW(e.target.value)}
                  placeholder="e.g. 100"
                  className="w-32 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm font-mono text-slate-900 dark:text-white focus:outline-none focus:border-teal-600"
                />
                <span dir="ltr" className="text-xs font-mono text-slate-500">
                  W / panel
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
                        ? '✓ صحيح (100 W)'
                        : '✓ Correct (100 W)'
                      : lang === 'ar'
                      ? '✗ اضرب 400W × 0.25'
                      : '✗ Multiply 400 W × 0.25'}
                  </span>
                )}
              </div>
            </div>

            {/* Question 3 */}
            <div className="space-y-1">
              <label
                htmlFor="solar-q3"
                className="block text-xs sm:text-sm font-semibold text-slate-900 dark:text-white"
              >
                <BidiText
                  text={
                    lang === 'ar'
                      ? '3. ما الطاقة اليومية المستعادة (kWh/day) عبر 20 لوحاً خلال 6.5 ساعات ذروة شمسية؟'
                      : '3. Daily Energy Recovered (kWh/day) across 20 panels over 6.5 peak sun hours:'
                  }
                  lang={lang}
                />
              </label>
              <div className="flex items-center gap-2">
                <input
                  id="solar-q3"
                  type="number"
                  step="0.1"
                  dir="ltr"
                  value={q3DailyKwh}
                  onChange={(e) => setQ3DailyKwh(e.target.value)}
                  placeholder="e.g. 13.0"
                  className="w-32 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm font-mono text-slate-900 dark:text-white focus:outline-none focus:border-teal-600"
                />
                <span dir="ltr" className="text-xs font-mono text-slate-500">
                  kWh / day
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
                        ? '✓ صحيح (13.0 kWh)'
                        : '✓ Correct (13.0 kWh)'
                      : lang === 'ar'
                      ? '✗ احسب 0.100 kW × 6.5 h × 20'
                      : '✗ Compute 0.100 kW × 6.5 h × 20'}
                  </span>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 pt-1">
              <button
                type="submit"
                className="px-4 py-2 rounded-lg bg-teal-700 hover:bg-teal-800 dark:bg-teal-500 dark:hover:bg-teal-400 text-white dark:text-slate-950 text-xs sm:text-sm font-semibold"
              >
                {lang === 'ar' ? 'التحقق من الحسابات' : 'Check Physics Calculations'}
              </button>
              <button
                type="button"
                onClick={() => setShowDerivation((prev) => !prev)}
                className="px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-teal-600"
              >
                {showDerivation
                  ? lang === 'ar'
                    ? 'إخفاء خطوات الحل'
                    : 'Hide Worked Derivation'
                  : lang === 'ar'
                  ? 'إظهار خطوات الحل الفيزيائي'
                  : 'Show Worked Derivation'}
              </button>
              {mathCheck && (
                <span className="text-xs font-mono font-bold text-teal-700 dark:text-teal-400">
                  {lang === 'ar'
                    ? `النتيجة: ${mathCheck.score} / 3`
                    : `Score: ${mathCheck.score} / 3`}
                </span>
              )}
            </div>

            {showDerivation && (
              <div
                dir="ltr"
                className="rounded-lg bg-slate-950 border border-slate-800 p-3.5 font-mono text-xs text-slate-200 space-y-1 text-start"
              >
                <p className="text-teal-400 font-semibold">
                  // Step-by-Step Solar Irradiance & Soiling Derivation
                </p>
                <p>1) SAR = ((2.80 V − 2.10 V) / 2.80 V) × 100 = 25.0%</p>
                <p>2) P_clean = 1000 W/m² × 2.0 m² × 0.20 = 400 W</p>
                <p>   P_loss = 400 W × 0.25 = 100 W (P_soiled = 300 W)</p>
                <p>3) ΔE_farm = (100 W / 1000) × 6.5 h/day × 20 panels = 13.0 kWh/day</p>
              </div>
            )}
          </form>

          {/* Interactive Gulf Solar Farm Recovery Explorer */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
            <div className="space-y-1">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                {lang === 'ar'
                  ? 'مستكشف طاقة مزرعة الخليج الشمسية التفاعلي'
                  : 'Interactive Gulf Solar Farm Recovery Explorer'}
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                {lang === 'ar'
                  ? 'غيّر الإشعاع الشمسي وجهد مجسي LDR وعدد الألواح لحساب الطاقة المستعادة سنوياً بدون ماء.'
                  : 'Adjust Gulf solar irradiance, dual-LDR voltages, and array size to model annual dry-cleaning recovery.'}
              </p>
            </div>

            <div className="space-y-3">
              <label className="block space-y-1">
                <div className="flex justify-between text-xs font-medium text-slate-700 dark:text-slate-300">
                  <span>{lang === 'ar' ? 'الإشعاع الشمسي (G)' : 'Solar Irradiance (G)'}</span>
                  <span dir="ltr" className="font-mono font-bold text-teal-700 dark:text-teal-400">
                    {expIrradiance} W/m²
                  </span>
                </div>
                <input
                  type="range"
                  min={400}
                  max={1100}
                  step={50}
                  value={expIrradiance}
                  onChange={(e) => setExpIrradiance(Number(e.target.value))}
                  className="w-full accent-teal-600"
                />
              </label>

              <label className="block space-y-1">
                <div className="flex justify-between text-xs font-medium text-slate-700 dark:text-slate-300">
                  <span>
                    {lang === 'ar'
                      ? 'جهد المجس المرجعي النظيف (GPIO34)'
                      : 'Clean Reference LDR (GPIO34)'}
                  </span>
                  <span dir="ltr" className="font-mono font-bold text-teal-700 dark:text-teal-400">
                    {expVRef.toFixed(2)} V
                  </span>
                </div>
                <input
                  type="range"
                  min={1.8}
                  max={3.2}
                  step={0.1}
                  value={expVRef}
                  onChange={(e) => {
                    const nextRef = Number(e.target.value);
                    setExpVRef(nextRef);
                    if (expVPanel > nextRef) setExpVPanel(nextRef);
                  }}
                  className="w-full accent-teal-600"
                />
              </label>

              <label className="block space-y-1">
                <div className="flex justify-between text-xs font-medium text-slate-700 dark:text-slate-300">
                  <span>
                    {lang === 'ar'
                      ? 'جهد مجس سطح اللوح المغبّر (GPIO35)'
                      : 'Panel-Surface Dust LDR (GPIO35)'}
                  </span>
                  <span dir="ltr" className="font-mono font-bold text-amber-700 dark:text-amber-400">
                    {expVPanel.toFixed(2)} V
                  </span>
                </div>
                <input
                  type="range"
                  min={0.8}
                  max={expVRef}
                  step={0.05}
                  value={expVPanel}
                  onChange={(e) => setExpVPanel(Number(e.target.value))}
                  className="w-full accent-amber-600"
                />
              </label>

              <div className="grid grid-cols-2 gap-3">
                <label className="block space-y-1">
                  <div className="flex justify-between text-xs font-medium text-slate-700 dark:text-slate-300">
                    <span>{lang === 'ar' ? 'عدد الألواح' : 'Panels in Array'}</span>
                    <span dir="ltr" className="font-mono font-bold text-teal-700 dark:text-teal-400">
                      {expPanels}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={5}
                    max={100}
                    step={5}
                    value={expPanels}
                    onChange={(e) => setExpPanels(Number(e.target.value))}
                    className="w-full accent-teal-600"
                  />
                </label>

                <label className="block space-y-1">
                  <div className="flex justify-between text-xs font-medium text-slate-700 dark:text-slate-300">
                    <span>{lang === 'ar' ? 'ساعات الذروة' : 'Peak Sun Hours'}</span>
                    <span dir="ltr" className="font-mono font-bold text-teal-700 dark:text-teal-400">
                      {expSunHours.toFixed(1)} h
                    </span>
                  </div>
                  <input
                    type="range"
                    min={4.0}
                    max={8.0}
                    step={0.5}
                    value={expSunHours}
                    onChange={(e) => setExpSunHours(Number(e.target.value))}
                    className="w-full accent-teal-600"
                  />
                </label>
              </div>
            </div>

            {/* Live Physics Output Cards */}
            <div className="grid grid-cols-2 gap-3 pt-2">
              <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-3">
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  {lang === 'ar' ? 'نسبة التوهين (SAR)' : 'Soiling Attenuation (SAR)'}
                </p>
                <p
                  dir="ltr"
                  className={`text-lg font-mono font-bold text-start ${
                    explorerCalc.soilingRatioPct >= 15
                      ? 'text-rose-600 dark:text-rose-400'
                      : 'text-emerald-700 dark:text-emerald-400'
                  }`}
                >
                  {explorerCalc.soilingRatioPct}%
                </p>
              </div>
              <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-3">
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  {lang === 'ar' ? 'فقد القدرة / لوح' : 'Power Loss / Panel'}
                </p>
                <p dir="ltr" className="text-lg font-mono font-bold text-amber-700 dark:text-amber-400 text-start">
                  −{explorerCalc.powerLossW} W
                </p>
              </div>
              <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-3">
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  {lang === 'ar' ? 'الاستعادة اليومية للمصفوفة' : 'Daily Array Recovery'}
                </p>
                <p dir="ltr" className="text-lg font-mono font-bold text-teal-700 dark:text-teal-400 text-start">
                  {explorerCalc.farmDailyEnergyRecoveredKwh} kWh/day
                </p>
              </div>
              <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-3">
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  {lang === 'ar' ? 'الاستعادة السنوية (بدون ماء)' : 'Annual Dry Recovery'}
                </p>
                <p dir="ltr" className="text-lg font-mono font-bold text-emerald-700 dark:text-emerald-400 text-start">
                  {explorerCalc.farmAnnualEnergyRecoveredMwh} MWh/yr
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ================================================================ */}
      {/* TAB 3: WIRING SAFETY (INDUCTIVE SPIKES) & L298N TROUBLESHOOTING  */}
      {/* ================================================================ */}
      {activeTab === 'safety' && (
        <div className="space-y-5">
          {/* Section A: Isolated 7.4V + 3.3V Pinout Table */}
          <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
            <div className="space-y-1">
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                {lang === 'ar'
                  ? 'جدول التوصيل الآمن: عزل بطارية 7.4V عن منطق ESP32 (3.3V)'
                  : 'Safe Pinout Table: Isolating 7.4V Motor Power from 3.3V ESP32 Logic'}
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
                <BidiText
                  text={
                    lang === 'ar'
                      ? 'تُغذّى محركات L298N من بطارية 2S LiPo المعزولة بجهد 7.4V مع ربط خط Star-GND مشترك، بينما تبقى مجسات LDR على ADC1 بجهد 3.3V وتُتجنب منافذ الإقلاع مثل GPIO12.'
                      : 'L298N gearmotors draw current exclusively from the isolated 7.4V 2S LiPo pack with a single-point Star-GND link; dual LDR dividers remain strictly <= 3.3V on ADC1 and avoid GPIO12.'
                  }
                  lang={lang}
                />
              </p>
            </div>

            <div className="overflow-x-auto rounded-lg border border-slate-200 dark:border-slate-800">
              <table className="w-full text-xs sm:text-sm border-collapse">
                <thead className="bg-slate-50 dark:bg-slate-950 text-slate-600 dark:text-slate-300 border-b border-slate-200 dark:border-slate-800">
                  <tr>
                    <th className="py-2.5 px-3 text-start font-semibold">
                      {lang === 'ar' ? 'المكوّن والطرف' : 'Component & Terminal'}
                    </th>
                    <th className="py-2.5 px-3 text-start font-semibold">
                      {lang === 'ar' ? 'منفذ ESP32 / المسار' : 'ESP32 Pin / Rail'}
                    </th>
                    <th className="py-2.5 px-3 text-start font-semibold">
                      {lang === 'ar' ? 'نطاق الجهد' : 'Voltage Domain'}
                    </th>
                    <th className="py-2.5 px-3 text-start font-semibold">
                      {lang === 'ar' ? 'قاعدة السلامة الهندسية' : 'Engineering Safety Note'}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                  {SOLAR_PINOUT_TABLE.map((row) => (
                    <tr key={row.component} className="align-top">
                      <td dir="ltr" className="py-2.5 px-3 font-mono text-xs font-semibold text-slate-900 dark:text-white text-start">
                        {row.component}
                      </td>
                      <td dir="ltr" className="py-2.5 px-3 font-mono text-xs text-teal-700 dark:text-teal-400 text-start">
                        {row.esp32Pin}
                      </td>
                      <td
                        dir="ltr"
                        className={`py-2.5 px-3 font-mono text-xs font-semibold text-start ${
                          row.domainTone === '3v3'
                            ? 'text-emerald-700 dark:text-emerald-400'
                            : row.domainTone === '7v4'
                            ? 'text-amber-700 dark:text-amber-300'
                            : 'text-slate-600 dark:text-slate-400'
                        }`}
                      >
                        {row.voltageDomain}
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

          {/* Section B: Inductive Motor Spike Protection Guide */}
          <section className="rounded-xl border border-amber-200 dark:border-amber-900/70 bg-white dark:bg-slate-900 p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Zap className="w-4 h-4 text-amber-600 dark:text-amber-400" aria-hidden="true" />
                <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                  {lang === 'ar'
                    ? 'دليل الحماية من نبضات الحث العكسي للمحركات (Inductive Motor Spikes)'
                    : 'Wiring Safety Guide: Suppressing Inductive Motor Spikes'}
                </h2>
              </div>
              <code
                dir="ltr"
                className="px-2.5 py-1 rounded bg-amber-50 dark:bg-amber-950/40 border border-amber-300 dark:border-amber-800 text-xs font-mono font-bold text-amber-800 dark:text-amber-300"
              >
                V_spike = −L · (di / dt)
              </code>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {INDUCTIVE_SPIKE_RULES.map((rule) => (
                <div
                  key={rule.id}
                  className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950 p-4 space-y-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                      <BidiText text={t(rule.title, lang)} lang={lang} plain />
                    </h3>
                    <span
                      dir="ltr"
                      className="text-[11px] font-mono font-semibold text-amber-700 dark:text-amber-300 shrink-0"
                    >
                      {rule.code}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                    <strong className="text-slate-800 dark:text-slate-200">
                      {lang === 'ar' ? 'الفيزياء: ' : 'Physics: '}
                    </strong>
                    <BidiText text={t(rule.mechanism, lang)} lang={lang} />
                  </p>
                  <p className="text-xs text-teal-800 dark:text-teal-300 leading-relaxed">
                    <strong>{lang === 'ar' ? 'الحماية العملية: ' : 'Protection Fix: '}</strong>
                    <BidiText text={t(rule.mitigation, lang)} lang={lang} />
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* Section C: Searchable L298N Voltage Drop & Robotics Troubleshooting Table */}
          <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Wrench className="w-4 h-4 text-teal-700 dark:text-teal-400" aria-hidden="true" />
                <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                  {lang === 'ar'
                    ? 'جدول تشخيص هبوط جهد L298N وأعطال الروبوت الميدانية'
                    : 'L298N Voltage Drop & Robotics Troubleshooting Table'}
                </h2>
              </div>
              <input
                type="search"
                value={troubleQuery}
                onChange={(e) => setTroubleQuery(e.target.value)}
                placeholder={
                  lang === 'ar'
                    ? 'ابحث عن عطل (هبوط جهد، سخونة، brownout...)'
                    : 'Filter faults (voltage drop, stall, heat, GND...)'
                }
                aria-label="Filter L298N troubleshooting table"
                className="w-full sm:w-72 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-1.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-teal-600"
              />
            </div>

            <div className="overflow-x-auto rounded-lg border border-slate-200 dark:border-slate-800">
              <table className="w-full text-xs sm:text-sm border-collapse">
                <thead className="bg-slate-50 dark:bg-slate-950 text-slate-600 dark:text-slate-300 border-b border-slate-200 dark:border-slate-800">
                  <tr>
                    <th className="py-2.5 px-3 text-start font-semibold">
                      {lang === 'ar' ? 'العَرَض الميداني' : 'Observed Symptom'}
                    </th>
                    <th className="py-2.5 px-3 text-start font-semibold">
                      {lang === 'ar' ? 'السبب الكهربائي الجذري' : 'Electrical Root Cause'}
                    </th>
                    <th className="py-2.5 px-3 text-start font-semibold">
                      {lang === 'ar' ? 'فحص القياس (DMM)' : 'Bench Measurement Check'}
                    </th>
                    <th className="py-2.5 px-3 text-start font-semibold">
                      {lang === 'ar' ? 'الحل الهندسي المعتمد' : 'Verified Engineering Fix'}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                  {filteredTroubleshoot.map((row) => (
                    <tr key={row.id} className="align-top">
                      <td className="py-2.5 px-3 text-xs font-semibold text-rose-800 dark:text-rose-300 leading-relaxed">
                        <BidiText text={t(row.symptom, lang)} lang={lang} />
                      </td>
                      <td className="py-2.5 px-3 text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                        <BidiText text={t(row.rootCause, lang)} lang={lang} />
                      </td>
                      <td dir="ltr" className="py-2.5 px-3 font-mono text-[11px] text-amber-800 dark:text-amber-300 text-start">
                        {row.measurementCheck}
                      </td>
                      <td className="py-2.5 px-3 text-xs text-teal-800 dark:text-teal-300 leading-relaxed">
                        <BidiText text={t(row.verifiedFix, lang)} lang={lang} />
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
      {/* TAB 4: COMMENTED C++ STATE-MACHINE CODE & USB HARDWARE BRIDGE    */}
      {/* ================================================================ */}
      {activeTab === 'code' && (
        <div className="space-y-5">
          {/* Interactive 7-State FSM Walkthrough */}
          <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
            <div className="space-y-1">
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                {lang === 'ar'
                  ? 'معمارية آلة الحالات المنتهية (Non-Blocking millis() FSM)'
                  : 'Non-Blocking C++ Finite State Machine Walkthrough'}
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
                {lang === 'ar'
                  ? 'انقر على أي حالة لاستعراض شروط الدخول والانتقال وقواعد حماية L298N و ESP32 قبل تحميل الشيفرة.'
                  : 'Select any FSM state to inspect entry guards, motor PWM actions, and inductive-spike safety interlocks.'}
              </p>
            </div>

            <div className="flex flex-wrap gap-1.5" dir="ltr">
              {SOLAR_FSM_GUIDES.map((g) => {
                const selected = g.state === selectedFsmState;
                return (
                  <button
                    key={g.state}
                    type="button"
                    onClick={() => setSelectedFsmState(g.state)}
                    className={`px-2.5 py-1.5 rounded-lg border font-mono text-[11px] font-semibold transition-colors ${
                      selected
                        ? 'border-teal-600 bg-teal-50 dark:bg-teal-950/50 text-teal-800 dark:text-teal-300'
                        : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-600 dark:text-slate-400 hover:border-slate-400'
                    }`}
                  >
                    {g.state}
                  </button>
                );
              })}
            </div>

            <div className="rounded-lg border border-teal-200 dark:border-teal-900 bg-teal-50/40 dark:bg-teal-950/25 p-4 grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
              <div className="space-y-1">
                <p className="font-bold text-slate-900 dark:text-white">
                  <BidiText text={t(activeFsmGuide.title, lang)} lang={lang} plain />{' '}
                  <span dir="ltr" className="font-mono text-teal-700 dark:text-teal-400">
                    ({activeFsmGuide.codeLines})
                  </span>
                </p>
                <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
                  <BidiText text={t(activeFsmGuide.entryGuard, lang)} lang={lang} />
                </p>
              </div>
              <div className="space-y-1">
                <p className="font-bold text-slate-900 dark:text-white">
                  {lang === 'ar' ? 'الإجراء والانتقال' : 'Action & Transition'}
                </p>
                <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
                  <BidiText text={t(activeFsmGuide.actionSummary, lang)} lang={lang} />
                </p>
              </div>
              <div className="space-y-1">
                <p className="font-bold text-amber-800 dark:text-amber-300 inline-flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                  {lang === 'ar' ? 'حماية العتاد' : 'Hardware Safety Guard'}
                </p>
                <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
                  <BidiText text={t(activeFsmGuide.hardwareSafety, lang)} lang={lang} />
                </p>
              </div>
            </div>

            {/* Full Commented C++ State-Machine Code Block */}
            <div className="rounded-xl border border-slate-800 bg-slate-950 overflow-hidden">
              <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 border-b border-slate-800 bg-slate-900/80">
                <span dir="ltr" className="text-xs font-mono font-semibold text-teal-400">
                  autonomous_solar_pv_dust_wiper_robot.ino · ESP32 Arduino C++ (158 lines)
                </span>
                <button
                  type="button"
                  onClick={handleCopyCode}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded border border-slate-700 hover:border-teal-500 text-xs font-medium text-slate-200 transition-colors"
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
                className="p-4 text-xs font-mono text-slate-100 leading-6 overflow-x-auto max-h-[440px] text-start"
              >
                <code>{SOLAR_WIPER_CPP_CODE}</code>
              </pre>
            </div>
          </section>

          {/* Physical Hardware Bridge (WebSerial USB + .ino download) */}
          <HardwareBridgePanel
            lang={lang}
            projectId="L4-02-solar-wiper"
            titleEn={SOLAR_WIPER_META.title.en}
            platform="ESP32-WROOM-32E (3.3V) + L298N (Isolated 7.4V)"
            voltage="3.3V ADC1 / 7.4V Isolated Motor Rail + Shared Star-GND"
            code={SOLAR_WIPER_CPP_CODE}
            wiringTable={SOLAR_PINOUT_TABLE.map((row) => ({
              componentPin: row.component,
              boardPin: row.esp32Pin,
              railOrSignal: row.voltageDomain,
              note: row.safetyNote,
            }))}
          />
        </div>
      )}
    </div>
  );
};
