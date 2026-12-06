import React, { useMemo, useState } from 'react';
import {
  Activity,
  BookOpen,
  Bug,
  Calculator,
  Check,
  CheckCircle2,
  Copy,
  ShieldCheck,
  Sparkles,
  Thermometer,
  XCircle,
} from 'lucide-react';
import {
  DHT_COMPARISON_TABLE,
  FAULT_INJECTION_CASES,
  HVAC_HIGHLIGHTS,
  HVAC_MODULE_META,
  HVAC_PINOUT_TABLE,
} from '../data/hvacModuleData';
import { OWASP_IOT_CHECKLIST } from '../data/referenceData';
import {
  calculateHvacThermalSavings,
  HVAC_CPP_FIRMWARE,
  HVAC_SECRETS_H_TEMPLATE,
  validateHvacMathAnswers,
  type HvacInjectedFault,
  type HvacMathCheckResult,
} from '../lib/hvacSim';
import { t, UI_STRINGS } from '../lib/i18n';
import type { Language, MentorContext } from '../types';
import { BidiText } from './BidiText';
import { HardwareBridgePanel } from './HardwareBridgePanel';
import { HvacWorkbenchSvg } from './HvacWorkbenchSvg';

interface HvacPblModuleViewProps {
  lang: Language;
  securityChecklistIds: string[];
  onToggleSecurityItem: (itemId: string) => Promise<void>;
  onOpenReference: () => void;
  onOpenMentor: (ctx: MentorContext) => void;
}

type HvacTab = 'simulator' | 'thermal' | 'security' | 'debug';

export const HvacPblModuleView: React.FC<HvacPblModuleViewProps> = ({
  lang,
  securityChecklistIds,
  onToggleSecurityItem,
  onOpenReference,
  onOpenMentor,
}) => {
  const [activeTab, setActiveTab] = useState<HvacTab>('simulator');
  const [liveFault, setLiveFault] = useState<HvacInjectedFault>('none');

  // Thermal Energy Math Exercise
  const [q1RoomDaily, setQ1RoomDaily] = useState('');
  const [q2SchoolDaily, setQ2SchoolDaily] = useState('');
  const [q3Monthly, setQ3Monthly] = useState('');
  const [mathCheck, setMathCheck] = useState<HvacMathCheckResult | null>(null);
  const [showDerivation, setShowDerivation] = useState(false);

  // Interactive Gulf School HVAC Energy Explorer sliders
  const [expAcKw, setExpAcKw] = useState(3.5);
  const [expCop, setExpCop] = useState(3.0);
  const [expEmptyHours, setExpEmptyHours] = useState(4.0);
  const [expClassrooms, setExpClassrooms] = useState(24);
  const [expDaysMonth, setExpDaysMonth] = useState(22);

  const thermalCalc = useMemo(
    () =>
      calculateHvacThermalSavings({
        acPowerKw: expAcKw,
        cop: expCop,
        setbackReductionPct: 50,
        emptyHoursPerDay: expEmptyHours,
        classroomsCount: expClassrooms,
        schoolDaysPerMonth: expDaysMonth,
      }),
    [expAcKw, expCop, expEmptyHours, expClassrooms, expDaysMonth],
  );

  // Fault-Injection Debugging Challenge state
  const [faultSelections, setFaultSelections] = useState<Record<string, string>>(
    {},
  );
  const [faultSubmitted, setFaultSubmitted] = useState(false);

  const faultScore = useMemo(
    () =>
      FAULT_INJECTION_CASES.filter(
        (c) => faultSelections[c.id] === c.correctOptionId,
      ).length,
    [faultSelections],
  );

  // Copy states
  const [copiedSecrets, setCopiedSecrets] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);

  const copyText = async (
    value: string,
    setter: React.Dispatch<React.SetStateAction<boolean>>,
  ) => {
    try {
      await navigator.clipboard.writeText(value);
      setter(true);
      window.setTimeout(() => setter(false), 1800);
    } catch {
      // Ignore clipboard failures in restricted preview frames
    }
  };

  const handleCheckThermal = (e: React.FormEvent) => {
    e.preventDefault();
    setMathCheck(
      validateHvacMathAnswers({
        q1RoomDailyKwh: q1RoomDaily,
        q2SchoolDailyKwh: q2SchoolDaily,
        q3MonthlyKwh: q3Monthly,
      }),
    );
  };

  const openHvacMentor = (extraCode?: string) => {
    onOpenMentor({
      id: 'L4-03-smart-hvac',
      title: HVAC_MODULE_META.title,
      platform: 'ESP32 (3.3V) + DHT22 + HC-SR501 PIR + Door Reed + SSD1306 OLED (0x3C)',
      voltage: '3.3V Logic (GPIO4 10kΩ pull-up, GPIO27 PIR, GPIO32 INPUT_PULLUP, I2C 21/22)',
      wiringSummary:
        'DHT22 -> GPIO4 with external 10kΩ pull-up to 3V3; HC-SR501 PIR -> GPIO27; Door Reed Switch -> GPIO32 (INPUT_PULLUP) to GND; SSD1306 OLED (0x3C) -> GPIO21(SDA)/GPIO22(SCL); HVAC Opto-Relay -> GPIO19.',
      defaultCode: extraCode ?? HVAC_CPP_FIRMWARE,
      quickSymptoms: [
        {
          en: 'DHT22 prints NaN on GPIO4 or reads wrong above 50°C',
          ar: 'مجس DHT22 يطبع NaN على GPIO4 أو يتعطل فوق 50°C',
        },
        {
          en: 'Door reed switch on GPIO32 flickers OPEN/CLOSED randomly',
          ar: 'مفتاح الباب على GPIO32 يتذبذب عشوائياً بين مفتوح ومغلق',
        },
        {
          en: '2-minute setback timer freezes OLED and ignores PIR motion',
          ar: 'مؤقت الدقيقتين يجمّد شاشة OLED ويتجاهل حركة الطلاب',
        },
      ],
    });
  };

  const owaspCompletedCount = OWASP_IOT_CHECKLIST.filter((item) =>
    securityChecklistIds.includes(item.id),
  ).length;

  return (
    <div className="space-y-5">
      {/* Header & Driving Question Banner */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-2 max-w-3xl">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="font-mono font-semibold text-teal-700 dark:text-teal-400">
                {t(HVAC_MODULE_META.lessonCode, lang)}
              </span>
              <span className="text-slate-300 dark:text-slate-700" aria-hidden="true">
                ·
              </span>
              <span className="text-slate-600 dark:text-slate-400">
                <BidiText text={t(HVAC_MODULE_META.hardwareSummary, lang)} lang={lang} />
              </span>
            </div>

            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white leading-snug">
              <BidiText text={t(HVAC_MODULE_META.title, lang)} lang={lang} plain />
            </h1>

            <div className="rounded-lg border border-sky-200 dark:border-sky-900/70 bg-sky-50/55 dark:bg-sky-950/25 px-4 py-3 space-y-1">
              <p className="text-[11px] font-bold uppercase tracking-wide text-sky-800 dark:text-sky-300">
                {lang === 'ar' ? 'السؤال المحوري للمشروع' : 'Driving Question'}
              </p>
              <p className="text-sm sm:text-base font-medium text-slate-900 dark:text-slate-100 leading-relaxed">
                <BidiText
                  text={t(HVAC_MODULE_META.drivingQuestion, lang)}
                  lang={lang}
                />
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => openHvacMentor()}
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

        {/* 4 Key Metrics Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 border-t border-slate-200 dark:border-slate-800 pt-4">
          {HVAC_HIGHLIGHTS.map((item) => (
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
              ? 'مخرجات مشروع التحكم الذكي بالتكييف'
              : 'Zero-Waste Smart Classroom HVAC Deliverables'
          }
          className="inline-flex flex-wrap gap-1 rounded-lg bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-1"
        >
          {(
            [
              {
                id: 'simulator',
                icon: Activity,
                en: '1. Sensor-Fusion & OLED (0x3C)',
                ar: '1. محاكي المستشعرات و OLED',
              },
              {
                id: 'thermal',
                icon: Calculator,
                en: '2. Thermal Energy Math Lab',
                ar: '2. حسابات الطاقة الحرارية',
              },
              {
                id: 'security',
                icon: ShieldCheck,
                en: '3. OWASP IoT (secrets.h) & Wiring',
                ar: '3. أمن OWASP (secrets.h) والتوصيل',
              },
              {
                id: 'debug',
                icon: Bug,
                en: '4. Fault-Injection Debug & C++',
                ar: '4. تحدي حقن الأعطال وكود C++',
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
      {/* TAB 1: LIVE SENSOR-FUSION WORKBENCH & SSD1306 OLED (0x3C)        */}
      {/* ================================================================ */}
      {activeTab === 'simulator' && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 lg:grid-cols-[minmax(300px,33%)_1fr] gap-5 items-start">
            <aside className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
              <div className="space-y-1">
                <p className="text-[11px] font-bold uppercase tracking-wide text-teal-700 dark:text-teal-400">
                  {lang === 'ar' ? 'بروتوكول دمج المستشعرات' : 'Sensor-Fusion Lab Protocol'}
                </p>
                <h2 className="text-base font-bold text-slate-900 dark:text-white">
                  {lang === 'ar'
                    ? 'اختبر مؤقت الدقيقتين وفشل DHT11 فوق 50°C'
                    : 'Verify 2-Min millis() Setback, Door Pause & DHT11 >50°C Limit'}
                </h2>
              </div>

              <ol className="space-y-2.5 text-xs sm:text-sm text-slate-700 dark:text-slate-300 list-decimal ps-5 leading-relaxed">
                <li>
                  <BidiText
                    text={
                      lang === 'ar'
                        ? 'اضغط "PIR: الفصل مشغول" لتبديله إلى "فارغ (LOW)" ثم اضغط "+30ث فارغ" أو "تفعيل توفير 2 د" وراقب انتقال شاشة SSD1306 OLED (0x3C) إلى ECO 27C.'
                        : 'Toggle PIR to Empty (LOW) and click "+30s Empty" or "Trigger 2-Min Eco (27°C)" to watch the 0x3C OLED transition to AC:ECO 27C.'
                    }
                    lang={lang}
                  />
                </li>
                <li>
                  <BidiText
                    text={
                      lang === 'ar'
                        ? 'اضغط "باب مفتوح 30ث" لتشاهد مفتاح GPIO32 (INPUT_PULLUP) يرتفع إلى HIGH ويوقف الضاغط تلقائياً في وضع DOOR_OPEN_PAUSE.'
                        : 'Click "Door Open 30s" to watch GPIO32 (INPUT_PULLUP) rise to HIGH and pause the AC compressor in DOOR_OPEN_PAUSE.'
                    }
                    lang={lang}
                  />
                </li>
                <li>
                  <BidiText
                    text={
                      lang === 'ar'
                        ? 'اضغط "اختبار فشل DHT11 (52.5°C)" لمشاهدة سبب تعطل DHT11 في صيف الخليج بينما يظل DHT22 دقيقاً حتى 80°C.'
                        : 'Click "Test DHT11 >50°C Fail" to see why DHT11 saturates in Gulf summer temperatures while DHT22 stays accurate up to 80°C.'
                    }
                    lang={lang}
                  />
                </li>
              </ol>

              {/* Compact DHT22 vs DHT11 Explanation Box */}
              <div className="rounded-lg border border-amber-200 dark:border-amber-900/70 bg-amber-50/50 dark:bg-amber-950/25 p-3.5 space-y-1.5 text-xs">
                <p className="font-bold text-amber-900 dark:text-amber-300 inline-flex items-center gap-1.5">
                  <Thermometer className="w-3.5 h-3.5" aria-hidden="true" />
                  {lang === 'ar'
                    ? 'لماذا يفشل DHT11 فوق 50°C في الخليج؟'
                    : 'Why Does DHT11 Fail Above 50°C?'}
                </p>
                <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
                  <BidiText
                    text={
                      lang === 'ar'
                        ? 'حساس DHT11 مصمم لمدى 0–50°C فقط بدقة ±2°C ويستخدم مقاومة حرارية بسيطة تتشبع في حرارة الأسقف والنوافذ الخليجية (>50°C). أما DHT22 (على GPIO4 مع مقاومة رفع 10kΩ) فيعمل من −40°C حتى +80°C بدقة ±0.5°C.'
                        : 'DHT11 is only rated 0–50°C (±2°C) and saturates or emits corrupted bytes in Gulf sunlit windows and HVAC plenums. DHT22 (GPIO4 + 10kΩ pull-up) operates across −40°C to +80°C at ±0.5°C.'
                    }
                    lang={lang}
                  />
                </p>
              </div>
            </aside>

            <div>
              <HvacWorkbenchSvg
                lang={lang}
                injectedFault={liveFault}
                onChangeFault={setLiveFault}
              />
            </div>
          </div>
        </div>
      )}

      {/* ================================================================ */}
      {/* TAB 2: THERMAL ENERGY MATH CALCULATION ACTIVITY                  */}
      {/* ================================================================ */}
      {activeTab === 'thermal' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-start">
          {/* Guided 3-Step Gulf Classroom Thermal Math Exercise */}
          <form
            onSubmit={handleCheckThermal}
            className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4"
          >
            <div className="space-y-1">
              <p className="inline-flex items-center gap-1.5 text-xs font-bold text-teal-700 dark:text-teal-400">
                <Calculator className="w-3.5 h-3.5" aria-hidden="true" />
                {lang === 'ar'
                  ? 'نشاط حساب الطاقة الحرارية والكهربائية (الصفوف 10–12)'
                  : 'Gulf Classroom Thermal Energy Calculation Activity'}
              </p>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                {lang === 'ar'
                  ? 'احسب وفر الكهرباء من وضع التوفير 27°C في مدرسة خليجية'
                  : 'Quantify Classroom & School-Wide AC Energy Savings'}
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                <BidiText
                  text={
                    lang === 'ar'
                      ? 'سيناريو: يستخدم كل فصل مكيفاً بقدرة كهربائية 3.5 kW (معامل أداء COP = 3.0 أي قدرة تبريد 10.5 kW). رفع الحرارة تلقائياً إلى 27°C خلال 4 ساعات فراغ يومياً يخفض استهلاك الضاغط بنسبة 50% (توفير 1.75 kW) عبر 24 فصلاً ولمدة 22 يوم دراسة شهرياً.'
                      : 'Scenario: Each Gulf classroom runs a 3.5 kW split AC (COP = 3.0 → 10.5 kW cooling). Shifting empty rooms to 27°C Eco Setback for 4.0 unoccupied hours/day cuts compressor load by 50% (saving 1.75 kW) across 24 classrooms for 22 school days/month.'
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
                // Classroom HVAC Thermodynamics & Electricity Formulas
              </p>
              <p>Q_cool = P_elec × COP = 3.5 kW × 3.0 = 10.5 kW_thermal</p>
              <p>P_saved = P_elec × 50% = 1.75 kW during unoccupied setback</p>
              <p>E_room = P_saved × t_empty &nbsp;|&nbsp; E_school = E_room × N_rooms</p>
            </div>

            {/* Q1 */}
            <div className="space-y-1">
              <label
                htmlFor="hvac-q1"
                className="block text-xs sm:text-sm font-semibold text-slate-900 dark:text-white"
              >
                <BidiText
                  text={
                    lang === 'ar'
                      ? '1. كم kWh يوفر الفصل الواحد يومياً (1.75 kW × 4.0 ساعات)؟'
                      : '1. Daily electrical energy saved per classroom (1.75 kW × 4.0 h):'
                  }
                  lang={lang}
                />
              </label>
              <div className="flex items-center gap-2">
                <input
                  id="hvac-q1"
                  type="number"
                  step="0.1"
                  dir="ltr"
                  value={q1RoomDaily}
                  onChange={(e) => setQ1RoomDaily(e.target.value)}
                  placeholder="e.g. 7.0"
                  className="w-32 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm font-mono text-slate-900 dark:text-white focus:outline-none focus:border-teal-600"
                />
                <span dir="ltr" className="text-xs font-mono text-slate-500">
                  kWh / room / day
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
                        ? '✓ صحيح (7.0 kWh)'
                        : '✓ Correct (7.0 kWh)'
                      : lang === 'ar'
                      ? '✗ اضرب 1.75 × 4.0'
                      : '✗ Multiply 1.75 × 4.0'}
                  </span>
                )}
              </div>
            </div>

            {/* Q2 */}
            <div className="space-y-1">
              <label
                htmlFor="hvac-q2"
                className="block text-xs sm:text-sm font-semibold text-slate-900 dark:text-white"
              >
                <BidiText
                  text={
                    lang === 'ar'
                      ? '2. إجمالي التوفير اليومي لمدرسة تضم 24 فصلاً دراسياً:'
                      : '2. Total daily electricity saved across 24 classrooms:'
                  }
                  lang={lang}
                />
              </label>
              <div className="flex items-center gap-2">
                <input
                  id="hvac-q2"
                  type="number"
                  step="1"
                  dir="ltr"
                  value={q2SchoolDaily}
                  onChange={(e) => setQ2SchoolDaily(e.target.value)}
                  placeholder="e.g. 168"
                  className="w-32 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm font-mono text-slate-900 dark:text-white focus:outline-none focus:border-teal-600"
                />
                <span dir="ltr" className="text-xs font-mono text-slate-500">
                  kWh / day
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
                        ? '✓ صحيح (168 kWh)'
                        : '✓ Correct (168 kWh)'
                      : lang === 'ar'
                      ? '✗ اضرب 7.0 × 24'
                      : '✗ Multiply 7.0 × 24'}
                  </span>
                )}
              </div>
            </div>

            {/* Q3 */}
            <div className="space-y-1">
              <label
                htmlFor="hvac-q3"
                className="block text-xs sm:text-sm font-semibold text-slate-900 dark:text-white"
              >
                <BidiText
                  text={
                    lang === 'ar'
                      ? '3. التوفير الشهري الكلي خلال 22 يوم دراسة:'
                      : '3. Monthly electricity saved over 22 school days:'
                  }
                  lang={lang}
                />
              </label>
              <div className="flex items-center gap-2">
                <input
                  id="hvac-q3"
                  type="number"
                  step="1"
                  dir="ltr"
                  value={q3Monthly}
                  onChange={(e) => setQ3Monthly(e.target.value)}
                  placeholder="e.g. 3696"
                  className="w-32 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm font-mono text-slate-900 dark:text-white focus:outline-none focus:border-teal-600"
                />
                <span dir="ltr" className="text-xs font-mono text-slate-500">
                  kWh / month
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
                        ? '✓ صحيح (3696 kWh)'
                        : '✓ Correct (3696 kWh)'
                      : lang === 'ar'
                      ? '✗ اضرب 168 × 22'
                      : '✗ Multiply 168 × 22'}
                  </span>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 pt-1">
              <button
                type="submit"
                className="px-4 py-2 rounded-lg bg-teal-700 hover:bg-teal-800 dark:bg-teal-500 dark:hover:bg-teal-400 text-white dark:text-slate-950 text-xs sm:text-sm font-semibold"
              >
                {lang === 'ar' ? 'التحقق من الحسابات' : 'Check Thermal Calculations'}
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
                  // Step-by-Step Gulf Classroom HVAC Energy Math
                </p>
                <p>1) E_room_day   = 1.75 kW × 4.0 h = 7.0 kWh/room/day</p>
                <p>2) E_school_day = 7.0 kWh × 24 rooms = 168 kWh/day</p>
                <p>3) E_month      = 168 kWh/day × 22 days = 3,696 kWh/month</p>
                <p>   CO2 Avoided  ≈ 3,696 × 0.55 kg/kWh = 2,032.8 kg CO2/month</p>
              </div>
            )}
          </form>

          {/* Interactive School HVAC Energy Explorer */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
            <div className="space-y-1">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                {lang === 'ar'
                  ? 'مستكشف كفاءة التكييف المدرسي التفاعلي'
                  : 'Interactive Gulf School HVAC Energy Explorer'}
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                {lang === 'ar'
                  ? 'اضبط قدرة المكيف وساعات الفراغ وعدد الفصول لحساب وفر الكهرباء وانبعاثات CO₂.'
                  : 'Adjust AC electrical rating, unoccupied hours, and school size to model kWh and CO₂ avoided.'}
              </p>
            </div>

            <div className="space-y-3">
              <label className="block space-y-1">
                <div className="flex justify-between text-xs font-medium text-slate-700 dark:text-slate-300">
                  <span>{lang === 'ar' ? 'قدرة المكيف الكهربائية' : 'Split AC Electrical Power'}</span>
                  <span dir="ltr" className="font-mono font-bold text-teal-700 dark:text-teal-400">
                    {expAcKw.toFixed(1)} kW (COP {expCop.toFixed(1)})
                  </span>
                </div>
                <input
                  type="range"
                  min={2.0}
                  max={5.5}
                  step={0.5}
                  value={expAcKw}
                  onChange={(e) => setExpAcKw(Number(e.target.value))}
                  className="w-full accent-teal-600"
                />
              </label>

              <label className="block space-y-1">
                <div className="flex justify-between text-xs font-medium text-slate-700 dark:text-slate-300">
                  <span>{lang === 'ar' ? 'ساعات فراغ الفصل يومياً' : 'Empty Hours / Day'}</span>
                  <span dir="ltr" className="font-mono font-bold text-teal-700 dark:text-teal-400">
                    {expEmptyHours.toFixed(1)} h
                  </span>
                </div>
                <input
                  type="range"
                  min={1.0}
                  max={8.0}
                  step={0.5}
                  value={expEmptyHours}
                  onChange={(e) => setExpEmptyHours(Number(e.target.value))}
                  className="w-full accent-teal-600"
                />
              </label>

              <div className="grid grid-cols-2 gap-3">
                <label className="block space-y-1">
                  <div className="flex justify-between text-xs font-medium text-slate-700 dark:text-slate-300">
                    <span>{lang === 'ar' ? 'عدد الفصول' : 'Classrooms'}</span>
                    <span dir="ltr" className="font-mono font-bold text-teal-700 dark:text-teal-400">
                      {expClassrooms}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={6}
                    max={48}
                    step={2}
                    value={expClassrooms}
                    onChange={(e) => setExpClassrooms(Number(e.target.value))}
                    className="w-full accent-teal-600"
                  />
                </label>

                <label className="block space-y-1">
                  <div className="flex justify-between text-xs font-medium text-slate-700 dark:text-slate-300">
                    <span>{lang === 'ar' ? 'معامل الأداء COP' : 'AC COP Rating'}</span>
                    <span dir="ltr" className="font-mono font-bold text-teal-700 dark:text-teal-400">
                      {expCop.toFixed(1)}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={2.2}
                    max={4.0}
                    step={0.2}
                    value={expCop}
                    onChange={(e) => setExpCop(Number(e.target.value))}
                    className="w-full accent-teal-600"
                  />
                </label>
              </div>

              <label className="block space-y-1">
                <div className="flex justify-between text-xs font-medium text-slate-700 dark:text-slate-300">
                  <span>{lang === 'ar' ? 'أيام الدراسة شهرياً' : 'School Days / Month'}</span>
                  <span dir="ltr" className="font-mono font-bold text-teal-700 dark:text-teal-400">
                    {expDaysMonth} {lang === 'ar' ? 'يوم' : 'days'}
                  </span>
                </div>
                <input
                  type="range"
                  min={15}
                  max={26}
                  step={1}
                  value={expDaysMonth}
                  onChange={(e) => setExpDaysMonth(Number(e.target.value))}
                  className="w-full accent-teal-600"
                />
              </label>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-1">
              <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-3">
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  {lang === 'ar' ? 'قدرة التبريد الحرارية' : 'Thermal Cooling Capacity'}
                </p>
                <p dir="ltr" className="text-lg font-mono font-bold text-sky-700 dark:text-sky-400 text-start">
                  {thermalCalc.coolingCapacityKw} kW_th
                </p>
              </div>
              <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-3">
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  {lang === 'ar' ? 'الوفر اليومي للمدرسة' : 'School Daily Savings'}
                </p>
                <p dir="ltr" className="text-lg font-mono font-bold text-teal-700 dark:text-teal-400 text-start">
                  {thermalCalc.dailyKwhSchool} kWh/day
                </p>
              </div>
              <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-3">
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  {lang === 'ar' ? 'الوفر الشهري للكهرباء' : 'Monthly Electricity Saved'}
                </p>
                <p dir="ltr" className="text-lg font-mono font-bold text-emerald-700 dark:text-emerald-400 text-start">
                  {thermalCalc.monthlyKwhSchool.toLocaleString()} kWh
                </p>
              </div>
              <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-3">
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  {lang === 'ar' ? 'انبعاثات CO₂ المُتفاداة شهرياً' : 'Monthly CO₂ Avoided'}
                </p>
                <p dir="ltr" className="text-lg font-mono font-bold text-amber-700 dark:text-amber-400 text-start">
                  {thermalCalc.monthlyCo2SavedKg.toLocaleString()} kg
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ================================================================ */}
      {/* TAB 3: OWASP IOT SECURITY (secrets.h) & SAFE WIRING / DHT22      */}
      {/* ================================================================ */}
      {activeTab === 'security' && (
        <div className="space-y-5">
          {/* Section A: Hiding Wi-Fi Credentials in secrets.h */}
          <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="space-y-1">
                <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                  {lang === 'ar' ? (
                    <>
                      حماية بيانات <bdi dir="ltr">Wi-Fi</bdi> و <bdi dir="ltr">MQTT</bdi>{' '}
                      باستخدام ملف <bdi dir="ltr">secrets.h</bdi> و{' '}
                      <bdi dir="ltr">.gitignore</bdi>
                    </>
                  ) : (
                    'OWASP IoT Hygiene: Hiding Wi-Fi & MQTT Credentials in secrets.h'
                  )}
                </h2>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
                  {lang === 'ar' ? (
                    <>
                      لا تكتب كلمة مرور <bdi dir="ltr" className="font-mono text-teal-800 dark:text-teal-300">Wi-Fi</bdi> أو رمز{' '}
                      <bdi dir="ltr" className="font-mono text-teal-800 dark:text-teal-300">MQTT</bdi> أبداً داخل الملف الرئيسي{' '}
                      <bdi dir="ltr" className="font-mono text-teal-800 dark:text-teal-300">.ino</bdi>؛ افصلها في ملف{' '}
                      <bdi dir="ltr" className="font-mono text-teal-800 dark:text-teal-300">secrets.h</bdi> وأدرجه في{' '}
                      <bdi dir="ltr" className="font-mono text-teal-800 dark:text-teal-300">.gitignore</bdi> لحماية شبكة المدرسة.
                    </>
                  ) : (
                    'Never hardcode school Wi-Fi passwords or MQTT tokens inside your .ino sketch; isolate them in a gitignored secrets.h file.'
                  )}
                </p>
              </div>
              <button
                type="button"
                onClick={() => copyText(HVAC_SECRETS_H_TEMPLATE, setCopiedSecrets)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-teal-600"
              >
                {copiedSecrets ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-500" aria-hidden="true" />
                    <span>{t(UI_STRINGS.projects.copied, lang)}</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>
                      {lang === 'ar' ? 'نسخ قالب secrets.h' : 'Copy secrets.h Template'}
                    </span>
                  </>
                )}
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="rounded-lg border border-rose-300 dark:border-rose-900 bg-rose-50/40 dark:bg-rose-950/20 p-3.5 space-y-2">
                <p className="text-xs font-bold text-rose-800 dark:text-rose-300 inline-flex items-center gap-1.5">
                  <XCircle className="w-4 h-4" aria-hidden="true" />
                  {lang === 'ar'
                    ? 'ممارسة غير آمنة (كشف كلمات المرور في GitHub)'
                    : 'Unsafe Pattern (Leaks Credentials in GitHub)'}
                </p>
                <pre
                  dir="ltr"
                  className="rounded bg-slate-950 p-3 text-[11px] font-mono text-rose-300 overflow-x-auto text-start"
                >{`// DO NOT DO THIS inside classroom_hvac.ino!
const char* ssid = "GulfSchool_Staff_WiFi";
const char* pass = "SchoolAdmin2026!"; // Exposed on commit!`}</pre>
              </div>

              <div className="rounded-lg border border-emerald-300 dark:border-emerald-900 bg-emerald-50/40 dark:bg-emerald-950/20 p-3.5 space-y-2">
                <p className="text-xs font-bold text-emerald-800 dark:text-emerald-300 inline-flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                  {lang === 'ar'
                    ? 'النمط الآمن (secrets.h + .gitignore)'
                    : 'Secure OWASP Pattern (secrets.h + .gitignore)'}
                </p>
                <pre
                  dir="ltr"
                  className="rounded bg-slate-950 p-3 text-[11px] font-mono text-emerald-300 overflow-x-auto text-start"
                >
                  {HVAC_SECRETS_H_TEMPLATE}
                </pre>
              </div>
            </div>
          </section>

          {/* Section B: Interactive Persisted OWASP IoT Security Checklist */}
          <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-teal-700 dark:text-teal-400" aria-hidden="true" />
                <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                  {lang === 'ar'
                    ? 'قائمة تدقيق أمان OWASP IoT قبل نشر متحكم التكييف'
                    : 'Pre-Deployment OWASP IoT Security Checklist (Saved)'}
                </h2>
              </div>
              <span
                dir="ltr"
                className="text-xs font-mono font-bold text-teal-700 dark:text-teal-400"
              >
                {owaspCompletedCount} / {OWASP_IOT_CHECKLIST.length} VERIFIED
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {OWASP_IOT_CHECKLIST.map((item) => {
                const checked = securityChecklistIds.includes(item.id);
                return (
                  <label
                    key={item.id}
                    className={`flex items-start gap-3 rounded-lg border p-3.5 cursor-pointer transition-colors ${
                      checked
                        ? 'border-emerald-400 dark:border-emerald-800 bg-emerald-50/40 dark:bg-emerald-950/20'
                        : 'border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-950 hover:border-teal-600'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => void onToggleSecurityItem(item.id)}
                      className="mt-1 h-4 w-4 accent-teal-700 shrink-0"
                    />
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          dir="ltr"
                          className="text-[11px] font-mono font-bold text-teal-700 dark:text-teal-400"
                        >
                          {item.owaspRef}
                        </span>
                        <span className="text-xs font-bold text-slate-900 dark:text-white">
                          <BidiText text={t(item.title, lang)} lang={lang} plain />
                        </span>
                      </div>
                      <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                        <BidiText text={t(item.detail, lang)} lang={lang} />
                      </p>
                    </div>
                  </label>
                );
              })}
            </div>
          </section>

          {/* Section C: Safe Pinout Table & DHT22 vs DHT11 Comparison */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                {lang === 'ar'
                  ? 'جدول توصيل ESP32 الآمن (3.3V + مقاومات الرفع)'
                  : 'ESP32 Safe Pinout Table (3.3V & Pull-Up Rules)'}
              </h3>
              <div className="overflow-x-auto rounded-lg border border-slate-200 dark:border-slate-800">
                <table className="w-full text-xs border-collapse">
                  <thead className="bg-slate-50 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300">
                    <tr>
                      <th className="py-2 px-2.5 text-start font-semibold">
                        {lang === 'ar' ? 'المكوّن' : 'Component'}
                      </th>
                      <th className="py-2 px-2.5 text-start font-semibold">
                        {lang === 'ar' ? 'منفذ ESP32' : 'ESP32 Pin'}
                      </th>
                      <th className="py-2 px-2.5 text-start font-semibold">
                        {lang === 'ar' ? 'ملاحظة السلامة' : 'Safety Note'}
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                    {HVAC_PINOUT_TABLE.map((row) => (
                      <tr key={row.component} className="align-top">
                        <td dir="ltr" className="py-2 px-2.5 font-mono font-semibold text-slate-900 dark:text-white text-start">
                          {row.component}
                        </td>
                        <td dir="ltr" className="py-2 px-2.5 font-mono text-teal-700 dark:text-teal-400 text-start">
                          {row.esp32Pin}
                        </td>
                        <td className="py-2 px-2.5 text-slate-700 dark:text-slate-300 leading-relaxed">
                          <BidiText text={t(row.safetyNote, lang)} lang={lang} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            <section className="rounded-xl border border-amber-200 dark:border-amber-900/70 bg-white dark:bg-slate-900 p-5 space-y-3">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                {lang === 'ar'
                  ? 'مقارنة DHT22 مقابل DHT11 في مناخ الخليج الحار'
                  : 'DHT22 vs. DHT11 in Gulf Summer Heat (>50°C)'}
              </h3>
              <div className="overflow-x-auto rounded-lg border border-slate-200 dark:border-slate-800">
                <table className="w-full text-xs border-collapse">
                  <thead className="bg-slate-50 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300">
                    <tr>
                      <th className="py-2 px-2.5 text-start font-semibold">
                        {lang === 'ar' ? 'المعيار' : 'Spec'}
                      </th>
                      <th className="py-2 px-2.5 text-start font-semibold">DHT11</th>
                      <th className="py-2 px-2.5 text-start font-semibold">DHT22</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                    {DHT_COMPARISON_TABLE.map((row) => (
                      <tr key={row.spec.en} className="align-top">
                        <td className="py-2 px-2.5 font-semibold text-slate-900 dark:text-white">
                          <BidiText text={t(row.spec, lang)} lang={lang} plain />
                          <p className="font-normal text-[11px] text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">
                            <BidiText text={t(row.gulfImpact, lang)} lang={lang} />
                          </p>
                        </td>
                        <td dir="ltr" className="py-2 px-2.5 font-mono text-rose-700 dark:text-rose-400 text-start">
                          {row.dht11}
                        </td>
                        <td dir="ltr" className="py-2 px-2.5 font-mono font-semibold text-emerald-700 dark:text-emerald-400 text-start">
                          {row.dht22}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          </div>
        </div>
      )}

      {/* ================================================================ */}
      {/* TAB 4: FAULT-INJECTION DEBUGGING CHALLENGE & C++ FIRMWARE        */}
      {/* ================================================================ */}
      {activeTab === 'debug' && (
        <div className="space-y-5">
          {/* 4-Scenario Interactive Fault-Injection Debugging Lab */}
          <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="space-y-1">
                <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                  {lang === 'ar'
                    ? 'تحدي تشخيص الأعطال المحقونة (Fault-Injection Debugging Challenge)'
                    : 'Fault-Injection Debugging Challenge (4 Field Failures)'}
                </h2>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
                  {lang === 'ar'
                    ? 'افحص سجل Serial Monitor والشيفرة المعطّلة لكل عطل واختر الإصلاح الهندسي الدقيق، أو استعن بالمرشد الذكي لتلميحات متدرجة.'
                    : 'Inspect the injected Serial Monitor trace and buggy C++ snippet for each classroom fault, then select the verified engineering fix.'}
                </p>
              </div>
              {faultSubmitted && (
                <span
                  dir="ltr"
                  className="text-sm font-mono font-bold text-teal-700 dark:text-teal-400"
                >
                  Debug Score: {faultScore} / {FAULT_INJECTION_CASES.length}
                </span>
              )}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {FAULT_INJECTION_CASES.map((fault) => {
                const chosen = faultSelections[fault.id];
                const isCorrect =
                  faultSubmitted && chosen === fault.correctOptionId;
                const isWrong =
                  faultSubmitted && chosen && chosen !== fault.correctOptionId;

                return (
                  <fieldset
                    key={fault.id}
                    className={`rounded-xl border p-4 space-y-3 ${
                      isCorrect
                        ? 'border-emerald-400 dark:border-emerald-800 bg-emerald-50/30 dark:bg-emerald-950/15'
                        : isWrong
                        ? 'border-rose-400 dark:border-rose-900 bg-rose-50/30 dark:bg-rose-950/15'
                        : 'border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span
                          dir="ltr"
                          className="text-[11px] font-mono font-bold text-amber-700 dark:text-amber-400"
                        >
                          {fault.code}
                        </span>
                        <legend className="text-sm font-bold text-slate-900 dark:text-white">
                          <BidiText text={t(fault.title, lang)} lang={lang} plain />
                        </legend>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => {
                            setLiveFault(fault.id as HvacInjectedFault);
                            setActiveTab('simulator');
                          }}
                          className="inline-flex items-center gap-1 px-2 py-1 rounded border border-amber-300 dark:border-amber-800 bg-amber-50/70 dark:bg-amber-950/30 text-[11px] font-medium text-amber-800 dark:text-amber-300 hover:border-amber-500"
                        >
                          <Bug className="w-3 h-3" aria-hidden="true" />
                          <span>{lang === 'ar' ? 'محاكاة حية' : 'Simulate'}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => openHvacMentor(fault.buggyCode)}
                          className="inline-flex items-center gap-1 px-2 py-1 rounded border border-slate-300 dark:border-slate-700 text-[11px] font-medium text-teal-700 dark:text-teal-400 hover:border-teal-600"
                        >
                          <Sparkles className="w-3 h-3" aria-hidden="true" />
                          <span>{lang === 'ar' ? 'تلميح' : 'Hint'}</span>
                        </button>
                      </div>
                    </div>

                    <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                      <BidiText text={t(fault.injectedSymptom, lang)} lang={lang} />
                    </p>

                    <div
                      dir="ltr"
                      className="rounded-lg bg-slate-950 border border-slate-800 p-2.5 space-y-1.5 font-mono text-[11px] text-start"
                    >
                      <p className="text-amber-300 break-words">
                        SERIAL&gt; {fault.serialSnippet}
                      </p>
                      <pre className="text-rose-300 overflow-x-auto leading-relaxed">
                        {fault.buggyCode}
                      </pre>
                    </div>

                    <div className="space-y-1.5">
                      {fault.options.map((opt) => (
                        <label
                          key={opt.id}
                          className={`flex items-start gap-2 rounded-lg border px-3 py-2 text-xs cursor-pointer transition-colors ${
                            chosen === opt.id
                              ? 'border-teal-600 bg-teal-50/70 dark:bg-teal-950/40 text-slate-900 dark:text-white font-medium'
                              : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:border-slate-400'
                          }`}
                        >
                          <input
                            type="radio"
                            name={fault.id}
                            value={opt.id}
                            checked={chosen === opt.id}
                            onChange={() => {
                              setFaultSelections((prev) => ({
                                ...prev,
                                [fault.id]: opt.id,
                              }));
                              setFaultSubmitted(false);
                            }}
                            className="mt-0.5 accent-teal-700 shrink-0"
                          />
                          <span>
                            <BidiText text={t(opt.label, lang)} lang={lang} />
                          </span>
                        </label>
                      ))}
                    </div>

                    {faultSubmitted && (
                      <p
                        className={`text-xs leading-relaxed rounded-lg p-2.5 ${
                          isCorrect
                            ? 'bg-emerald-100/70 dark:bg-emerald-950/50 text-emerald-900 dark:text-emerald-200'
                            : 'bg-rose-100/70 dark:bg-rose-950/50 text-rose-900 dark:text-rose-200'
                        }`}
                      >
                        <strong>
                          {isCorrect
                            ? lang === 'ar'
                              ? '✓ تشخيص صحيح: '
                              : '✓ Verified Fix: '
                            : lang === 'ar'
                            ? '✗ راجع السبب الجذري: '
                            : '✗ Engineering Root Cause: '}
                        </strong>
                        <BidiText
                          text={t(fault.verifiedExplanation, lang)}
                          lang={lang}
                        />
                      </p>
                    )}
                  </fieldset>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => setFaultSubmitted(true)}
                className="px-4 py-2 rounded-lg bg-teal-700 hover:bg-teal-800 dark:bg-teal-500 dark:hover:bg-teal-400 text-white dark:text-slate-950 text-xs sm:text-sm font-semibold"
              >
                {lang === 'ar'
                  ? 'التحقق من تشخيص الأعطال الأربعة'
                  : 'Verify All 4 Fault Diagnoses'}
              </button>
              {faultSubmitted && (
                <span className="text-xs font-semibold text-teal-800 dark:text-teal-300">
                  {faultScore === FAULT_INJECTION_CASES.length
                    ? lang === 'ar'
                      ? 'ممتاز! نجحت في عزل وإصلاح جميع الأعطال الأربعة (4 / 4).'
                      : 'Excellent! All 4 injected classroom HVAC faults diagnosed (4 / 4).'
                    : lang === 'ar'
                    ? `النتيجة: ${faultScore} / 4 — راجع الشروح أعلاه وأعد الاختبار.`
                    : `Score: ${faultScore} / 4 — review the root-cause notes above and re-test.`}
                </span>
              )}
            </div>
          </section>

          {/* Complete Non-Blocking C++ Firmware & WebSerial Hardware Bridge */}
          <section className="rounded-xl border border-slate-800 bg-slate-950 overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 border-b border-slate-800 bg-slate-900/80">
              <span dir="ltr" className="text-xs font-mono font-semibold text-teal-400">
                zero_waste_smart_classroom_hvac.ino · ESP32 + DHT22 + PIR + Reed + OLED (0x3C)
              </span>
              <button
                type="button"
                onClick={() => copyText(HVAC_CPP_FIRMWARE, setCopiedCode)}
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
              <code>{HVAC_CPP_FIRMWARE}</code>
            </pre>
          </section>

          <HardwareBridgePanel
            lang={lang}
            projectId="L4-03-smart-hvac"
            titleEn={HVAC_MODULE_META.title.en}
            platform="ESP32-WROOM-32E (3.3V) · DHT22 + PIR + Reed + SSD1306 (0x3C)"
            voltage="3.3V Logic (GPIO4 10kΩ Pull-Up, GPIO32 INPUT_PULLUP, I2C 21/22)"
            code={HVAC_CPP_FIRMWARE}
            wiringTable={HVAC_PINOUT_TABLE.map((row) => ({
              componentPin: row.component,
              boardPin: row.esp32Pin,
              railOrSignal: row.pullupOrBus,
              note: row.safetyNote,
            }))}
          />
        </div>
      )}
    </div>
  );
};
