import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Check,
  ClipboardCheck,
  Code2,
  Copy,
  Download,
  Droplets,
  Gauge,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  Terminal,
  Trophy,
  Wrench,
  X,
} from 'lucide-react';
import {
  FLAGSHIP_BOM,
  FLAGSHIP_CALIBRATION_STEPS,
  FLAGSHIP_FIRMWARE,
  FLAGSHIP_IRRIGATION_META as META,
  FLAGSHIP_PHASES,
  FLAGSHIP_PINOUT,
  FLAGSHIP_PYTHON,
  FLAGSHIP_REALITY_CHECKS,
  FLAGSHIP_RUBRIC,
} from '../data/flagshipIrrigationModule';
import {
  adcToVoltage,
  arduinoMapPercent,
  decidePump,
  litresPumped,
  moisturePercent,
  naivePercent,
  type PumpReason,
} from '../lib/irrigationCalibration';
import { t } from '../lib/i18n';
import type { Language, MentorContext } from '../types';
import { BidiText } from './BidiText';

type ModuleTab = 'overview' | 'pinout' | 'firmware' | 'python' | 'calibration' | 'rubric';

interface FlagshipIrrigationModuleViewProps {
  lang: Language;
  open: boolean;
  onClose: () => void;
  onOpenMentor: (ctx: MentorContext) => void;
}

const REASON_TEXT: Record<PumpReason, { en: string; ar: string }> = {
  HOLD: { en: 'Holding state (inside hysteresis band)', ar: 'المحافظة على الحالة (داخل نطاق التخلف)' },
  BELOW_LOW: { en: 'Moisture below LOW → watering', ar: 'الرطوبة أقل من LOW ← بدء الري' },
  CRITICAL_DRY: { en: 'Critical dryness overrides heat lockout', ar: 'الجفاف الحرج يتجاوز منع الري وقت الحر' },
  TARGET_REACHED: { en: 'HIGH reached → pump off', ar: 'تم بلوغ HIGH ← إيقاف المضخة' },
  MAX_RUNTIME: { en: 'Safety: 20 s max runtime hit', ar: 'أمان: بلوغ الحد الأقصى 20 ثانية' },
  RESERVOIR_EMPTY: { en: 'Safety: reservoir empty (float switch)', ar: 'أمان: الخزان فارغ (مفتاح العوامة)' },
  SOAKING: { en: 'Soak delay: letting water spread', ar: 'زمن التشرّب: انتظار انتشار الماء' },
  HEAT_LOCKOUT: { en: 'Heat lockout ≥ 40 °C (evaporation)', ar: 'منع الري عند ≥ 40 °C (التبخر)' },
};

const SIM_TICK_S = 2; // simulated seconds per tick
const SIM_HISTORY = 120;

function mentorContext(): MentorContext {
  return {
    id: 'flagship-irrigation',
    title: META.title,
    platform: META.platform,
    voltage: '5V logic · isolated 5V pump via active-LOW relay',
    wiringSummary: FLAGSHIP_PINOUT.map((r) => `${r.componentPin} -> ${r.boardPin} (${r.railOrSignal})`).join('; '),
    defaultCode: FLAGSHIP_FIRMWARE,
    quickSymptoms: [
      {
        en: 'Pump turns ON the moment the Uno boots, before any reading',
        ar: 'تعمل المضخة لحظة إقلاع Uno قبل أي قراءة',
      },
      {
        en: 'Moisture % goes DOWN when I water the soil',
        ar: 'نسبة الرطوبة تنخفض عندما أروي التربة',
      },
      {
        en: 'Python prints JSONDecodeError right after connecting',
        ar: 'يطبع Python الخطأ JSONDecodeError مباشرة بعد الاتصال',
      },
    ],
  };
}

function downloadText(filename: string, text: string) {
  const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export const FlagshipIrrigationModuleView: React.FC<FlagshipIrrigationModuleViewProps> = ({
  lang,
  open,
  onClose,
  onOpenMentor,
}) => {
  const [tab, setTab] = useState<ModuleTab>('overview');
  const [copied, setCopied] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const copy = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(key);
      window.setTimeout(() => setCopied(null), 1600);
    } catch {
      setCopied(null);
    }
  };

  const tabs: Array<{ id: ModuleTab; icon: typeof Wrench; label: { en: string; ar: string } }> = [
    { id: 'overview', icon: Droplets, label: { en: 'Overview & PBL Plan', ar: 'نظرة عامة وخطة المشروع' } },
    { id: 'pinout', icon: Wrench, label: { en: 'Pinout & Wiring', ar: 'المنافذ والتوصيل' } },
    { id: 'firmware', icon: Code2, label: { en: 'Arduino Firmware', ar: 'برنامج Arduino' } },
    { id: 'python', icon: Terminal, label: { en: 'Python Controller', ar: 'متحكم Python' } },
    { id: 'calibration', icon: Gauge, label: { en: 'Calibration Lab', ar: 'مختبر المعايرة' } },
    { id: 'rubric', icon: ClipboardCheck, label: { en: '4-Level Rubric', ar: 'سلم التقييم الرباعي' } },
  ];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="flagship-title"
      className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-stretch sm:items-center justify-center p-0 sm:p-4"
    >
      <div className="w-full max-w-6xl h-full sm:h-auto sm:max-h-[94vh] flex flex-col sm:rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="p-5 sm:p-6 border-b border-slate-200 dark:border-slate-800 bg-gradient-to-br from-teal-50 via-white to-amber-50 dark:from-teal-950/40 dark:via-slate-900 dark:to-amber-950/30 space-y-4">
          <div className="flex items-start justify-between gap-4">
            <div className="space-y-2 min-w-0">
              <div className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/70 bg-amber-100/80 dark:bg-amber-900/40 px-3 py-1 text-xs font-semibold text-amber-900 dark:text-amber-200">
                <Trophy className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{t(META.award, lang)}</span>
              </div>
              <h2 id="flagship-title" className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
                {t(META.title, lang)}
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed max-w-3xl">
                <BidiText text={t(META.tagline, lang)} lang={lang} />
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed max-w-3xl">
                <BidiText text={t(META.awardNote, lang)} lang={lang} />
              </p>
              <p dir="ltr" className="text-xs font-mono text-slate-500 dark:text-slate-400 text-start">
                {META.platform} · {lang === 'ar' ? META.gradeBandAr : META.gradeBand} · {META.durationHours}h
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label={lang === 'ar' ? 'إغلاق' : 'Close'}
              className="p-2 rounded-md text-slate-500 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 shrink-0"
            >
              <X className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>

          <div
            role="tablist"
            aria-label={lang === 'ar' ? 'أقسام الوحدة' : 'Module sections'}
            className="flex flex-wrap items-center gap-1.5 p-1 rounded-lg bg-white/80 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 w-fit"
          >
            {tabs.map(({ id, icon: Icon, label }) => {
              const active = tab === id;
              return (
                <button
                  key={id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setTab(id)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs sm:text-sm font-medium whitespace-nowrap transition-colors ${
                    active
                      ? 'bg-teal-700 text-white dark:bg-teal-500 dark:text-slate-950 shadow-sm'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>{t(label, lang)}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6">
          {tab === 'overview' && <OverviewTab lang={lang} />}
          {tab === 'pinout' && <PinoutTab lang={lang} />}
          {tab === 'firmware' && (
            <CodeTab
              lang={lang}
              title={{ en: 'Arduino C++ Firmware (smart_irrigation.ino)', ar: 'برنامج Arduino بلغة C++ (smart_irrigation.ino)' }}
              note={{
                en: 'Install "DHT sensor library" + "Adafruit Unified Sensor" from the Library Manager. Upload, then open the Serial Monitor at 115200 baud — you should see one JSON object per second.',
                ar: 'ثبّت مكتبتي "DHT sensor library" و "Adafruit Unified Sensor" من مدير المكتبات. ارفع البرنامج ثم افتح الشاشة التسلسلية على 115200 — يجب أن يظهر كائن JSON كل ثانية.',
              }}
              code={FLAGSHIP_FIRMWARE}
              filename="smart_irrigation.ino"
              copied={copied === 'fw'}
              onCopy={() => copy('fw', FLAGSHIP_FIRMWARE)}
            />
          )}
          {tab === 'python' && (
            <CodeTab
              lang={lang}
              title={{ en: 'Python Desktop / Telemetry Controller (irrigation_controller.py)', ar: 'متحكم سطح المكتب والقياس عن بعد بلغة Python (irrigation_controller.py)' }}
              note={{
                en: 'Run "pip install pyserial", plug in the Uno, then "python irrigation_controller.py --flow 1.8". Type cal to run the two-point calibration wizard; the CSV log is your evidence of litres used.',
                ar: 'نفّذ "pip install pyserial" ثم صِل Uno وشغّل "python irrigation_controller.py --flow 1.8". اكتب cal لتشغيل معالج المعايرة الثنائية؛ وسجل CSV هو دليلك على اللترات المستهلكة.',
              }}
              code={FLAGSHIP_PYTHON}
              filename="irrigation_controller.py"
              copied={copied === 'py'}
              onCopy={() => copy('py', FLAGSHIP_PYTHON)}
            />
          )}
          {tab === 'calibration' && <CalibrationLab lang={lang} />}
          {tab === 'rubric' && <RubricTab lang={lang} />}
        </div>

        {/* Footer */}
        <div className="px-5 sm:px-6 py-3.5 border-t border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-950 flex flex-wrap items-center justify-between gap-3">
          <span className="text-xs text-slate-500 dark:text-slate-400">
            {FLAGSHIP_PHASES.length} {lang === 'ar' ? 'مراحل' : 'PBL phases'} · {FLAGSHIP_PINOUT.length}{' '}
            {lang === 'ar' ? 'توصيلات موثقة' : 'documented connections'} · {FLAGSHIP_RUBRIC.length}{' '}
            {lang === 'ar' ? 'معايير تقييم' : 'rubric criteria'}
          </span>
          <button
            type="button"
            onClick={() => onOpenMentor(mentorContext())}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-teal-700 hover:bg-teal-800 dark:bg-teal-500 dark:hover:bg-teal-400 text-white dark:text-slate-950 text-xs sm:text-sm font-semibold"
          >
            <Sparkles className="w-4 h-4" aria-hidden="true" />
            <span>{lang === 'ar' ? 'اسأل م. أسامة' : 'Ask Eng. Osama'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};

/* ------------------------------------------------------------------ */

const OverviewTab: React.FC<{ lang: Language }> = ({ lang }) => (
  <div className="space-y-7">
    <section className="grid grid-cols-2 lg:grid-cols-4 gap-3">
      {META.highlights.map((h) => (
        <div key={h.value} className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-3.5">
          <p dir="ltr" className="font-mono text-sm sm:text-base font-bold text-teal-700 dark:text-teal-400 text-start">
            {h.value}
          </p>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">{t(h.label, lang)}</p>
        </div>
      ))}
    </section>

    <section className="grid grid-cols-1 lg:grid-cols-2 gap-5">
      <div className="rounded-lg border border-teal-200 dark:border-teal-900 bg-teal-50/60 dark:bg-teal-950/30 p-4 space-y-2">
        <h3 className="text-sm font-bold text-teal-900 dark:text-teal-300">
          {lang === 'ar' ? 'السؤال المحفّز' : 'Driving Question'}
        </h3>
        <p className="text-sm text-slate-800 dark:text-slate-200 leading-relaxed">
          <BidiText text={t(META.drivingQuestion, lang)} lang={lang} />
        </p>
      </div>
      <div className="rounded-lg border border-amber-200 dark:border-amber-900 bg-amber-50/60 dark:bg-amber-950/25 p-4 space-y-2">
        <h3 className="text-sm font-bold text-amber-900 dark:text-amber-300">
          {lang === 'ar' ? 'التحدي الخليجي' : 'The Gulf Challenge'}
        </h3>
        <p className="text-sm text-slate-800 dark:text-slate-200 leading-relaxed">
          <BidiText text={t(META.gulfChallenge, lang)} lang={lang} />
        </p>
      </div>
    </section>

    <section className="space-y-2.5">
      <h3 className="text-sm font-bold text-slate-900 dark:text-white">
        {lang === 'ar' ? 'نواتج التعلم' : 'Learning Objectives'}
      </h3>
      <ol className="space-y-2 list-decimal ps-5 text-sm text-slate-700 dark:text-slate-300">
        {META.learningObjectives.map((o, i) => (
          <li key={i} className="leading-relaxed">
            <BidiText text={t(o, lang)} lang={lang} />
          </li>
        ))}
      </ol>
    </section>

    <section className="space-y-3">
      <h3 className="text-sm font-bold text-slate-900 dark:text-white">
        {lang === 'ar' ? 'خطة المشروع (7 أسابيع)' : 'PBL Roadmap (7 weeks)'}
      </h3>
      <ol className="relative border-s-2 border-teal-200 dark:border-teal-900 ms-2 space-y-4">
        {FLAGSHIP_PHASES.map((p, i) => (
          <li key={p.id} className="ps-5 relative">
            <span className="absolute -start-[11px] top-0.5 w-5 h-5 rounded-full bg-teal-700 dark:bg-teal-500 text-white dark:text-slate-950 text-[10px] font-bold flex items-center justify-center">
              {i + 1}
            </span>
            <p className="text-xs font-semibold text-teal-700 dark:text-teal-400">
              {lang === 'ar' ? `الأسبوع ${i + 1}` : p.week}
            </p>
            <p className="text-sm font-bold text-slate-900 dark:text-white">{t(p.title, lang)}</p>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              <BidiText text={t(p.outcome, lang)} lang={lang} />
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              {lang === 'ar' ? 'الدليل: ' : 'Evidence: '}
              {t(p.evidence, lang)}
            </p>
          </li>
        ))}
      </ol>
    </section>

    <section className="space-y-2">
      <h3 className="text-sm font-bold text-slate-900 dark:text-white">
        {lang === 'ar' ? 'قائمة المكونات (BOM)' : 'Bill of Materials'}
      </h3>
      <ul dir="ltr" className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 font-mono text-xs text-slate-700 dark:text-slate-300 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg p-4 text-start">
        {FLAGSHIP_BOM.map((b) => (
          <li key={b}>• {b}</li>
        ))}
      </ul>
    </section>
  </div>
);

/* ------------------------------------------------------------------ */

const PinoutTab: React.FC<{ lang: Language }> = ({ lang }) => (
  <div className="space-y-6">
    {/* Block diagram */}
    <section className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-950 p-3 overflow-x-auto" dir="ltr">
      <svg viewBox="0 0 760 250" className="w-full min-w-[640px] h-auto" role="img" aria-label="Smart irrigation block diagram">
        <defs>
          <marker id="arr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M0 0 L10 5 L0 10 z" fill="#94a3b8" />
          </marker>
        </defs>
        {/* Sensors */}
        {[
          { y: 20, label: 'Capacitive Soil v1.2', pin: 'AOUT → A0', c: '#2dd4bf' },
          { y: 90, label: 'DHT22 / AM2302', pin: 'DATA → D2 (10kΩ↑)', c: '#2dd4bf' },
          { y: 160, label: 'Float switch', pin: 'D5 ↔ GND (PULLUP)', c: '#2dd4bf' },
        ].map((s) => (
          <g key={s.label}>
            <rect x="10" y={s.y} width="180" height="54" rx="6" fill="#0f172a" stroke={s.c} />
            <text x="100" y={s.y + 22} textAnchor="middle" fill="#e2e8f0" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono">{s.label}</text>
            <text x="100" y={s.y + 40} textAnchor="middle" fill="#5eead4" fontSize="10.5" fontFamily="IBM Plex Mono">{s.pin}</text>
            <line x1="190" y1={s.y + 27} x2="275" y2={125} stroke="#475569" strokeWidth="1.4" markerEnd="url(#arr)" />
          </g>
        ))}
        {/* Uno */}
        <rect x="280" y="70" width="150" height="110" rx="8" fill="#0f172a" stroke="#38bdf8" strokeWidth="1.8" />
        <text x="355" y="108" textAnchor="middle" fill="#7dd3fc" fontSize="14" fontWeight="700" fontFamily="IBM Plex Mono">ARDUINO UNO</text>
        <text x="355" y="128" textAnchor="middle" fill="#94a3b8" fontSize="10.5" fontFamily="IBM Plex Mono">5V · millis() · JSON</text>
        <text x="355" y="146" textAnchor="middle" fill="#fbbf24" fontSize="10.5" fontFamily="IBM Plex Mono">D7 → RELAY IN</text>
        {/* USB / Python */}
        <line x1="355" y1="180" x2="355" y2="208" stroke="#a78bfa" strokeWidth="1.4" markerEnd="url(#arr)" />
        <rect x="270" y="208" width="170" height="34" rx="6" fill="#1e1b4b" stroke="#a78bfa" />
        <text x="355" y="230" textAnchor="middle" fill="#ddd6fe" fontSize="11" fontFamily="IBM Plex Mono">USB · Python pyserial</text>
        {/* Relay */}
        <line x1="430" y1="125" x2="505" y2="125" stroke="#fbbf24" strokeWidth="1.6" markerEnd="url(#arr)" />
        <rect x="505" y="95" width="105" height="60" rx="6" fill="#0f172a" stroke="#fbbf24" />
        <text x="557" y="120" textAnchor="middle" fill="#fde68a" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono">RELAY</text>
        <text x="557" y="138" textAnchor="middle" fill="#94a3b8" fontSize="10" fontFamily="IBM Plex Mono">active-LOW</text>
        {/* Isolated pump loop */}
        <rect x="625" y="30" width="125" height="190" rx="8" fill="none" stroke="#f97316" strokeDasharray="5 4" />
        <text x="687" y="48" textAnchor="middle" fill="#fdba74" fontSize="10" fontFamily="IBM Plex Mono">ISOLATED LOOP</text>
        <rect x="640" y="62" width="95" height="40" rx="5" fill="#0f172a" stroke="#f97316" />
        <text x="687" y="87" textAnchor="middle" fill="#fed7aa" fontSize="11" fontFamily="IBM Plex Mono">5V 2A PSU</text>
        <rect x="640" y="150" width="95" height="40" rx="5" fill="#0f172a" stroke="#38bdf8" />
        <text x="687" y="170" textAnchor="middle" fill="#bae6fd" fontSize="11" fontFamily="IBM Plex Mono">PUMP</text>
        <text x="687" y="184" textAnchor="middle" fill="#94a3b8" fontSize="9" fontFamily="IBM Plex Mono">+1N4007</text>
        <line x1="610" y1="115" x2="640" y2="82" stroke="#f97316" strokeWidth="1.4" />
        <line x1="610" y1="135" x2="640" y2="170" stroke="#f97316" strokeWidth="1.4" />
        <line x1="687" y1="102" x2="687" y2="150" stroke="#f97316" strokeWidth="1.4" />
      </svg>
    </section>

    <section className="space-y-2.5">
      <h3 className="text-sm font-bold text-slate-900 dark:text-white">
        {lang === 'ar' ? 'جدول المنافذ الكامل' : 'Full Pinout Table'}
      </h3>
      <div className="rounded-lg border border-slate-200 dark:border-slate-800 overflow-x-auto">
        <table className="w-full text-start border-collapse text-xs sm:text-sm">
          <thead>
            <tr className="bg-slate-50 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300">
              <th className="py-2.5 px-3 text-start font-semibold">{lang === 'ar' ? 'طرف المكوّن' : 'Component Pin'}</th>
              <th className="py-2.5 px-3 text-start font-semibold">{lang === 'ar' ? 'منفذ اللوحة' : 'Board Pin'}</th>
              <th className="py-2.5 px-3 text-start font-semibold">{lang === 'ar' ? 'الجهد / الإشارة' : 'Rail / Signal'}</th>
              <th className="py-2.5 px-3 text-start font-semibold">{lang === 'ar' ? 'ملاحظة هندسية' : 'Engineering Note'}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
            {FLAGSHIP_PINOUT.map((r) => (
              <tr key={r.componentPin} className="align-top">
                <td dir="ltr" className="py-2.5 px-3 font-mono text-xs text-slate-900 dark:text-slate-100 text-start">{r.componentPin}</td>
                <td dir="ltr" className="py-2.5 px-3 font-mono text-xs font-semibold text-teal-700 dark:text-teal-400 text-start">{r.boardPin}</td>
                <td dir="ltr" className="py-2.5 px-3 font-mono text-xs text-slate-600 dark:text-slate-300 text-start">{r.railOrSignal}</td>
                <td className="py-2.5 px-3 text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                  <BidiText text={t(r.note, lang)} lang={lang} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>

    <section className="rounded-lg border border-amber-300 dark:border-amber-800/70 bg-amber-50/75 dark:bg-amber-950/30 p-4 space-y-3">
      <div className="flex items-center gap-2 text-amber-900 dark:text-amber-300">
        <AlertTriangle className="w-4 h-4 shrink-0" aria-hidden="true" />
        <h3 className="text-sm font-bold">{lang === 'ar' ? 'تحذيرات الواقع العتادي' : 'Hardware Reality Checks'}</h3>
      </div>
      <ul className="space-y-2 text-sm text-amber-950 dark:text-amber-200/90 list-disc ps-5">
        {FLAGSHIP_REALITY_CHECKS.map((c, i) => (
          <li key={i} className="leading-relaxed">
            <BidiText text={t(c, lang)} lang={lang} />
          </li>
        ))}
      </ul>
    </section>
  </div>
);

/* ------------------------------------------------------------------ */

interface CodeTabProps {
  lang: Language;
  title: { en: string; ar: string };
  note: { en: string; ar: string };
  code: string;
  filename: string;
  copied: boolean;
  onCopy: () => void;
}

const CodeTab: React.FC<CodeTabProps> = ({ lang, title, note, code, filename, copied, onCopy }) => (
  <section className="space-y-3">
    <div className="flex flex-wrap items-center justify-between gap-2">
      <h3 className="text-sm font-bold text-slate-900 dark:text-white">{t(title, lang)}</h3>
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={onCopy}
          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border border-slate-300 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-teal-600"
        >
          {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" aria-hidden="true" /> : <Copy className="w-3.5 h-3.5" aria-hidden="true" />}
          <span>{copied ? (lang === 'ar' ? 'تم النسخ' : 'Copied') : lang === 'ar' ? 'نسخ' : 'Copy'}</span>
        </button>
        <button
          type="button"
          onClick={() => downloadText(filename, code)}
          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border border-slate-300 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-teal-600"
        >
          <Download className="w-3.5 h-3.5" aria-hidden="true" />
          <span dir="ltr">{filename}</span>
        </button>
      </div>
    </div>
    <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
      <BidiText text={t(note, lang)} lang={lang} />
    </p>
    <pre dir="ltr" className="rounded-lg bg-slate-950 border border-slate-800 p-4 text-xs font-mono text-slate-100 overflow-x-auto leading-6 text-start max-h-[60vh]">
      <code>{code}</code>
    </pre>
  </section>
);

/* ------------------------------------------------------------------ */

const CalibrationLab: React.FC<{ lang: Language }> = ({ lang }) => {
  const [dryAdc, setDryAdc] = useState(560);
  const [wetAdc, setWetAdc] = useState(270);
  const [raw, setRaw] = useState(415);
  const [lowPct, setLowPct] = useState(35);
  const [highPct, setHighPct] = useState(55);
  const [tempC, setTempC] = useState(34);
  const [reservoirOk, setReservoirOk] = useState(true);
  const [flowLpm, setFlowLpm] = useState(1.8);

  // Time-lapse simulation
  const [running, setRunning] = useState(false);
  const [simMoist, setSimMoist] = useState(48);
  const [history, setHistory] = useState<Array<{ m: number; p: boolean }>>([]);
  const sim = useRef({ m: 48, pumpOn: false, startedAt: 0, stoppedAt: null as number | null, clock: 0, pumpSec: 0, cycles: 0, reason: 'HOLD' as PumpReason });

  const volts = adcToVoltage(raw);
  const naive = naivePercent(raw);
  const calibrated = moisturePercent(raw, dryAdc, wetAdc);
  const mapped = arduinoMapPercent(raw, dryAdc, wetAdc);
  const bandOk = highPct >= lowPct + 5;

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      const s = sim.current;
      s.clock += SIM_TICK_S;
      const decision = decidePump({
        pumpOn: s.pumpOn,
        moisturePct: s.m,
        lowPct,
        highPct: Math.max(highPct, lowPct + 5),
        tempC,
        reservoirOk,
        msSincePumpStart: (s.clock - s.startedAt) * 1000,
        msSincePumpStop: s.stoppedAt === null ? null : (s.clock - s.stoppedAt) * 1000,
      });
      if (decision.pumpOn && !s.pumpOn) {
        s.startedAt = s.clock;
        s.cycles += 1;
      }
      if (!decision.pumpOn && s.pumpOn) s.stoppedAt = s.clock;
      s.pumpOn = decision.pumpOn;
      s.reason = decision.reason;
      if (s.pumpOn) s.pumpSec += SIM_TICK_S;

      // Physics (time-lapse): evaporation grows with temperature; pump adds water.
      const evap = 0.25 + Math.max(0, tempC - 25) * 0.035;
      const gain = s.pumpOn ? 2.8 : 0;
      s.m = Math.min(100, Math.max(0, s.m - evap + gain));
      const point = { m: s.m, p: s.pumpOn };
      setHistory((h) => [...h.slice(-(SIM_HISTORY - 1)), point]);
      setSimMoist(s.m);
    }, 220);
    return () => window.clearInterval(id);
  }, [running, lowPct, highPct, tempC, reservoirOk]);

  const resetSim = () => {
    setRunning(false);
    sim.current = { m: 48, pumpOn: false, startedAt: 0, stoppedAt: null, clock: 0, pumpSec: 0, cycles: 0, reason: 'HOLD' };
    setSimMoist(48);
    setHistory([]);
  };

  const simRaw = Math.round(dryAdc - (simMoist / 100) * (dryAdc - wetAdc));
  const s = sim.current;

  const chart = useMemo(() => {
    const W = 600, H = 160;
    const pts = history.map((d, i) => `${(i / (SIM_HISTORY - 1)) * W},${H - (d.m / 100) * H}`);
    return { W, H, path: pts.length ? `M${pts.join(' L')}` : '' };
  }, [history]);

  const slider = (
    label: string,
    value: number,
    set: (n: number) => void,
    min: number,
    max: number,
    step = 1,
    unit = '',
  ) => (
    <label className="block space-y-1">
      <span className="flex items-center justify-between text-xs text-slate-600 dark:text-slate-300">
        <span>{label}</span>
        <span dir="ltr" className="font-mono font-semibold text-slate-900 dark:text-white tabular-nums">
          {value}
          {unit}
        </span>
      </span>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => set(Number(e.target.value))}
        className="w-full accent-teal-600"
      />
    </label>
  );

  return (
    <div className="space-y-7">
      {/* Part A: calculator */}
      <section className="grid grid-cols-1 lg:grid-cols-5 gap-5">
        <div className="lg:col-span-2 rounded-lg border border-slate-200 dark:border-slate-800 p-4 space-y-3.5">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">
            {lang === 'ar' ? 'أ · حاسبة المعايرة (0–1023 ← %)' : 'A · Calibration Calculator (0–1023 → %)'}
          </h3>
          {slider(lang === 'ar' ? 'القراءة الخام raw' : 'Raw ADC reading', raw, setRaw, 0, 1023)}
          {slider(lang === 'ar' ? 'قيمة الجفاف DRY (في الهواء)' : 'DRY value (open air)', dryAdc, setDryAdc, 300, 1023)}
          {slider(lang === 'ar' ? 'قيمة البلل WET (في الماء)' : 'WET value (in water)', wetAdc, setWetAdc, 0, 700)}
          {dryAdc - wetAdc < 100 && (
            <p className="text-xs text-rose-700 dark:text-rose-300 flex items-start gap-1.5">
              <AlertTriangle className="w-3.5 h-3.5 mt-0.5 shrink-0" aria-hidden="true" />
              <BidiText
                text={lang === 'ar' ? 'الفرق بين DRY و WET أقل من 100 عدّة — المجس قد يكون معيباً أو مركّباً بشكل خاطئ.' : 'DRY − WET is under 100 counts — the sensor may be faulty or badly seated.'}
                lang={lang}
              />
            </p>
          )}
        </div>

        <div className="lg:col-span-3 grid grid-cols-2 gap-3 content-start">
          <ResultTile label={lang === 'ar' ? 'الجهد على A0' : 'Voltage on A0'} value={`${volts.toFixed(2)} V`} formula={`${raw} × 5 / 1023`} />
          <ResultTile label={lang === 'ar' ? 'الطريقة البسيطة ✗' : 'Naive raw/1023 ✗'} value={`${naive.toFixed(1)} %`} formula={`${raw} / 1023 × 100`} tone="bad" />
          <ResultTile label={lang === 'ar' ? 'المعايرة الثنائية ✓' : 'Two-point calibrated ✓'} value={`${calibrated.toFixed(1)} %`} formula={`(${dryAdc} − ${raw}) / (${dryAdc} − ${wetAdc}) × 100`} tone="good" />
          <ResultTile label={lang === 'ar' ? 'map() في Arduino' : 'Arduino map()'} value={`${mapped} %`} formula={`map(${raw}, ${dryAdc}, ${wetAdc}, 0, 100)`} />
          <div className="col-span-2 space-y-1.5">
            <div className="h-4 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden relative" aria-hidden="true">
              <div className="absolute inset-y-0 bg-teal-200/70 dark:bg-teal-800/50" style={{ insetInlineStart: `${lowPct}%`, width: `${Math.max(0, highPct - lowPct)}%` }} />
              <div className="absolute inset-y-0 start-0 bg-teal-600 dark:bg-teal-400 transition-all" style={{ width: `${calibrated}%`, opacity: 0.85 }} />
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {lang === 'ar' ? 'الشريط الفاتح = نطاق التخلف LOW–HIGH' : 'Light band = LOW–HIGH hysteresis band'}
            </p>
          </div>
        </div>
      </section>

      {/* Worked maths */}
      <section className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
        {FLAGSHIP_CALIBRATION_STEPS.map((c) => (
          <article key={c.id} className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950 p-3.5 space-y-1.5">
            <h4 className="text-xs font-bold text-slate-900 dark:text-white">{t(c.title, lang)}</h4>
            <p dir="ltr" className="font-mono text-[11px] text-teal-800 dark:text-teal-300 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded px-2 py-1 text-start">
              {c.formula}
            </p>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              <BidiText text={t(c.explanation, lang)} lang={lang} />
            </p>
          </article>
        ))}
      </section>

      {/* Part B: closed-loop simulation */}
      <section className="rounded-lg border border-slate-200 dark:border-slate-800 p-4 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">
            {lang === 'ar' ? 'ب · محاكاة الحلقة المغلقة (تسريع زمني للتبخر)' : 'B · Closed-Loop Simulator (evaporation time-lapse)'}
          </h3>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setRunning((r) => !r)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-teal-700 dark:bg-teal-500 text-white dark:text-slate-950 text-xs font-semibold"
            >
              {running ? <Pause className="w-3.5 h-3.5" aria-hidden="true" /> : <Play className="w-3.5 h-3.5" aria-hidden="true" />}
              <span>{running ? (lang === 'ar' ? 'إيقاف مؤقت' : 'Pause') : lang === 'ar' ? 'تشغيل' : 'Run'}</span>
            </button>
            <button
              type="button"
              onClick={resetSim}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-slate-300 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{lang === 'ar' ? 'إعادة' : 'Reset'}</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          <div className="space-y-3">
            {slider('LOW %', lowPct, setLowPct, 10, 80)}
            {slider('HIGH %', highPct, setHighPct, 15, 95)}
            {!bandOk && (
              <p className="text-xs text-amber-700 dark:text-amber-300">
                <BidiText text={lang === 'ar' ? 'البرنامج يفرض HIGH ≥ LOW + 5 للحفاظ على نطاق التخلف.' : 'Firmware enforces HIGH ≥ LOW + 5 to keep a hysteresis band.'} lang={lang} />
              </p>
            )}
            {slider(lang === 'ar' ? 'حرارة الهواء (DHT22)' : 'Air temperature (DHT22)', tempC, setTempC, 20, 50, 1, ' °C')}
            {slider(lang === 'ar' ? 'تدفق المضخة' : 'Pump flow', flowLpm, setFlowLpm, 0.5, 4, 0.1, ' L/min')}
            <label className="flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300">
              <input type="checkbox" checked={reservoirOk} onChange={(e) => setReservoirOk(e.target.checked)} className="accent-teal-600" />
              <span>{lang === 'ar' ? 'الخزان فيه ماء (مفتاح العوامة مغلق)' : 'Reservoir has water (float switch closed)'}</span>
            </label>
          </div>

          <div className="lg:col-span-2 space-y-3">
            <div className="rounded-lg bg-slate-950 border border-slate-800 p-2" dir="ltr">
              <svg viewBox={`0 0 ${chart.W} ${chart.H}`} className="w-full h-40" role="img" aria-label="Soil moisture over time">
                <rect x="0" y={chart.H - (Math.max(highPct, lowPct + 5) / 100) * chart.H} width={chart.W} height={((Math.max(highPct, lowPct + 5) - lowPct) / 100) * chart.H} fill="#14b8a6" opacity="0.15" />
                {history.map((d, i) =>
                  d.p ? (
                    <rect key={i} x={(i / (SIM_HISTORY - 1)) * chart.W - 2.5} y="0" width="5" height={chart.H} fill="#38bdf8" opacity="0.18" />
                  ) : null,
                )}
                <line x1="0" x2={chart.W} y1={chart.H - (lowPct / 100) * chart.H} y2={chart.H - (lowPct / 100) * chart.H} stroke="#f59e0b" strokeDasharray="4 4" />
                <line x1="0" x2={chart.W} y1={chart.H - (Math.max(highPct, lowPct + 5) / 100) * chart.H} y2={chart.H - (Math.max(highPct, lowPct + 5) / 100) * chart.H} stroke="#2dd4bf" strokeDasharray="4 4" />
                <path d={chart.path} fill="none" stroke="#5eead4" strokeWidth="2" />
                <text x="6" y="14" fill="#94a3b8" fontSize="11" fontFamily="IBM Plex Mono">moisture % · blue = pump ON</text>
              </svg>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              <ResultTile label={lang === 'ar' ? 'الرطوبة' : 'Moisture'} value={`${simMoist.toFixed(1)} %`} formula={`raw ≈ ${simRaw}`} />
              <ResultTile label={lang === 'ar' ? 'المضخة' : 'Pump'} value={s.pumpOn ? 'ON' : 'OFF'} formula={`${s.cycles} ${lang === 'ar' ? 'دورات' : 'cycles'}`} tone={s.pumpOn ? 'good' : undefined} />
              <ResultTile label={lang === 'ar' ? 'الماء المستخدم' : 'Water used'} value={`${litresPumped(s.pumpSec, flowLpm).toFixed(2)} L`} formula={`${s.pumpSec} s × ${flowLpm} / 60`} />
              <ResultTile label={lang === 'ar' ? 'الزمن المحاكى' : 'Sim clock'} value={`${Math.floor(s.clock / 60)}:${String(s.clock % 60).padStart(2, '0')}`} formula={`${SIM_TICK_S} s / tick`} />
            </div>
            <p className="text-xs rounded-md border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-slate-700 dark:text-slate-300">
              <span dir="ltr" className="font-mono font-semibold text-teal-700 dark:text-teal-400">reason: {s.reason}</span>
              {' — '}
              {t(REASON_TEXT[s.reason], lang)}
            </p>
          </div>
        </div>
      </section>
    </div>
  );
};

const ResultTile: React.FC<{ label: string; value: string; formula?: string; tone?: 'good' | 'bad' }> = ({ label, value, formula, tone }) => (
  <div
    className={`rounded-lg border p-3 ${
      tone === 'good'
        ? 'border-emerald-300 dark:border-emerald-800 bg-emerald-50/70 dark:bg-emerald-950/30'
        : tone === 'bad'
        ? 'border-rose-300 dark:border-rose-900 bg-rose-50/70 dark:bg-rose-950/30'
        : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900'
    }`}
  >
    <p className="text-[11px] text-slate-500 dark:text-slate-400">{label}</p>
    <p dir="ltr" className="font-mono text-lg font-bold text-slate-900 dark:text-white tabular-nums text-start">
      {value}
    </p>
    {formula && (
      <p dir="ltr" className="font-mono text-[10.5px] text-slate-500 dark:text-slate-400 truncate text-start" title={formula}>
        {formula}
      </p>
    )}
  </div>
);

/* ------------------------------------------------------------------ */

const RubricTab: React.FC<{ lang: Language }> = ({ lang }) => {
  const [scores, setScores] = useState<Record<string, 1 | 2 | 3 | 4>>({});
  const total = Object.values(scores).reduce<number>((a, b) => a + b, 0);
  const max = FLAGSHIP_RUBRIC.length * 4;
  const complete = Object.keys(scores).length === FLAGSHIP_RUBRIC.length;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-slate-600 dark:text-slate-300 max-w-2xl">
          <BidiText
            text={
              lang === 'ar'
                ? 'اختر المستوى الذي يصف عملك لكل معيار. استخدمه للتقييم الذاتي وتقييم الأقران قبل العرض أمام اللجنة.'
                : 'Click the level that best describes your work for each criterion — use it for self- and peer-assessment before the panel showcase.'
            }
            lang={lang}
          />
        </p>
        <div className="rounded-lg border border-teal-300 dark:border-teal-800 bg-teal-50 dark:bg-teal-950/40 px-4 py-2 text-center">
          <p className="text-[11px] text-teal-800 dark:text-teal-300">{lang === 'ar' ? 'المجموع' : 'Total'}</p>
          <p dir="ltr" className="font-mono text-xl font-bold text-teal-900 dark:text-teal-200 tabular-nums">
            {total} / {max}
          </p>
        </div>
      </div>

      <div className="space-y-4">
        {FLAGSHIP_RUBRIC.map((crit) => (
          <article key={crit.id} className="rounded-lg border border-slate-200 dark:border-slate-800 p-4 space-y-3">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">{t(crit.title, lang)}</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-2.5">
              {crit.levels.map((lvl) => {
                const active = scores[crit.id] === lvl.level;
                return (
                  <button
                    key={lvl.level}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setScores((s) => ({ ...s, [crit.id]: lvl.level }))}
                    className={`text-start rounded-md border p-3 space-y-1 transition-colors ${
                      active
                        ? 'border-teal-600 dark:border-teal-400 bg-teal-50 dark:bg-teal-950/50 ring-1 ring-teal-600/40'
                        : 'border-slate-200 dark:border-slate-800 hover:border-slate-400 dark:hover:border-slate-600'
                    }`}
                  >
                    <p className="text-xs font-bold text-teal-700 dark:text-teal-400">
                      {lvl.level} · {t(lvl.label, lang)}
                    </p>
                    <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                      <BidiText text={t(lvl.descriptor, lang)} lang={lang} />
                    </p>
                  </button>
                );
              })}
            </div>
          </article>
        ))}
      </div>

      {complete && (
        <p className="text-sm rounded-md bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 px-4 py-3 text-slate-700 dark:text-slate-300">
          {total >= 17
            ? lang === 'ar'
              ? 'جاهز للمسابقة: عملك في مستوى متميز في معظم المعايير.'
              : 'Competition-ready: your work is exemplary across most criteria.'
            : total >= 12
            ? lang === 'ar'
              ? 'متقن: ركّز على أضعف معيار قبل العرض.'
              : 'Proficient: target your lowest criterion before the showcase.'
            : lang === 'ar'
            ? 'في طور النمو: راجع طبقة الأمان والمعايرة أولاً.'
            : 'Developing: revisit the safety layer and calibration first.'}
        </p>
      )}
    </div>
  );
};
