import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  CheckCircle2,
  Compass,
  Cpu,
  ExternalLink,
  Play,
  Sparkles,
  Wrench,
  X,
  Youtube,
} from 'lucide-react';
import {
  ACADEMY_IMAGES,
  ACADEMY_TRACKS,
  MENTOR_PROFILE,
} from '../data/academyData';
import {
  DIAGNOSTIC_QUESTIONS,
  evaluateDiagnosticPlacement,
  type DiagnosticPlacementResult,
  type LabModuleId,
  type TrackNumber,
} from '../lib/diagnosticQuiz';
import { GULF_PROJECTS } from '../data/curriculum';
import { t } from '../lib/i18n';
import { computeXp } from '../lib/xp';
import type { Language, NavSection, StudioState } from '../types';
import { BidiText } from './BidiText';

interface HomeMentorViewProps {
  lang: Language;
  state: StudioState;
  onNavigate: (nav: NavSection) => void;
  onSelectTrack: (track: TrackNumber) => void;
  onLaunchLab: (moduleId: LabModuleId) => void;
}

export const HomeMentorView: React.FC<HomeMentorViewProps> = ({
  lang,
  state,
  onNavigate,
  onSelectTrack,
  onLaunchLab,
}) => {
  const [kitImgFailed, setKitImgFailed] = useState(false);
  const [diagnosticOpen, setDiagnosticOpen] = useState(false);
  const [diagAnswers, setDiagAnswers] = useState<Record<string, string>>({});
  const [diagResult, setDiagResult] = useState<DiagnosticPlacementResult | null>(
    null,
  );
  const [diagError, setDiagError] = useState('');

  const ArrowIcon = lang === 'ar' ? ArrowLeft : ArrowRight;
  const xp = computeXp(state);

  const primmDone = [
    state.primm.predictSubmitted,
    state.primm.runCompleted,
    state.primm.investigateCompleted,
    state.primm.modifyPassed,
    state.primm.makeCompleted,
  ].filter(Boolean).length;

  const handleSubmitDiagnostic = (e: React.FormEvent) => {
    e.preventDefault();
    const res = evaluateDiagnosticPlacement(diagAnswers);
    if (!res.valid) {
      setDiagError(t(res.headline, lang));
      setDiagResult(null);
      return;
    }
    setDiagError('');
    setDiagResult(res);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12 space-y-12">
      {/* Hero: Arab Gulf STEM Lab — falaj channels become circuit traces */}
      <section className="space-y-6">
        <div className="falaj-traces relative overflow-hidden rounded-[28px] border border-slate-800 text-white">
          <div className="relative grid grid-cols-1 lg:grid-cols-12 gap-8 p-6 sm:p-10 lg:p-12 items-center">
            <div className="lg:col-span-7 space-y-6">
              <p className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs sm:text-sm text-slate-200">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-400" aria-hidden="true" />
                {lang === 'ar'
                  ? 'للأعمار 11–14 والصفوف 10–12 في دول الخليج العربي'
                  : 'For ages 11–14 and Grades 10–12 across the Arab Gulf'}
              </p>

              <h1 className="text-4xl sm:text-5xl lg:text-[3.6rem] font-extrabold tracking-tight leading-[1.05] [text-wrap:balance]">
                {t(MENTOR_PROFILE.academyName, lang)}
              </h1>

              <p className="text-base sm:text-lg text-slate-200 leading-relaxed max-w-xl">
                {lang === 'ar'
                  ? 'تعلّم بناء الأنظمة التي يحتاجها الخليج — من فيزياء الدوائر إلى أنظمة ESP32 المتصلة — بالسرعة التي تناسبك، بالعربية أو الإنجليزية.'
                  : 'Learn to build the machines the Gulf needs — from circuit physics to connected ESP32 systems — at your own pace, in Arabic or English.'}
              </p>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setDiagnosticOpen(true);
                    setDiagError('');
                  }}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-sm font-bold transition-colors whitespace-nowrap"
                >
                  <Compass className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{lang === 'ar' ? 'اكتشف مسارك في 5 أسئلة' : 'Find your track in 5 questions'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => onLaunchLab('lamp')}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-xl border border-white/25 hover:border-white/60 hover:bg-white/5 text-white text-sm font-semibold transition-colors whitespace-nowrap"
                >
                  <Play className="w-4 h-4 shrink-0 text-teal-300" aria-hidden="true" />
                  <span>{lang === 'ar' ? 'افتح مختبر PRIMM' : 'Open the PRIMM lab'}</span>
                </button>
              </div>

              <button
                type="button"
                onClick={() => onNavigate('pathway')}
                className="group flex w-full max-w-md items-center justify-between gap-3 rounded-2xl border border-amber-300/30 bg-amber-300/10 px-4 py-3 text-start hover:border-amber-300/70 transition-colors"
              >
                <span className="space-y-0.5">
                  <span className="block text-sm font-semibold text-amber-200">
                    {lang === 'ar' ? 'عمرك 11–14 أو مبتدئ تماماً؟' : 'Aged 11–14 or a complete beginner?'}
                  </span>
                  <span className="block text-xs text-slate-300">
                    {lang === 'ar'
                      ? 'ابدأ المسار التأسيسي: 9 مراحل · 160 ساعة · من Scratch إلى ESP32'
                      : 'Start the Foundation Pathway: 9 stages · 160 h · Scratch to ESP32'}
                  </span>
                </span>
                <ArrowIcon className="w-5 h-5 shrink-0 text-amber-300 transition-transform group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5" aria-hidden="true" />
              </button>

              {/* Student XP milestone */}
              <div className="max-w-md rounded-2xl border border-white/10 bg-white/[0.04] p-4 space-y-2.5">
                <div className="flex items-baseline justify-between gap-3 text-sm">
                  <span className="font-semibold text-white">{t(xp.current.title, lang)}</span>
                  <span dir="ltr" className="font-mono text-amber-300 tabular-nums">{xp.xp} XP</span>
                </div>
                <div className="h-2 rounded-full bg-white/10 overflow-hidden">
                  <div className="h-full rounded-full bg-gradient-to-r from-teal-400 to-amber-400 rtl:bg-gradient-to-l" style={{ width: `${xp.progressPct}%` }} />
                </div>
                <p className="text-xs text-slate-300">
                  {xp.next
                    ? lang === 'ar'
                      ? `${xp.next.xp - xp.xp} XP حتى مستوى «${xp.next.title.ar}»`
                      : `${xp.next.xp - xp.xp} XP to ${xp.next.title.en}`
                    : lang === 'ar'
                    ? 'وصلت إلى أعلى مستوى — أنت مبتكر الخليج!'
                    : 'Top milestone reached — you are a Gulf Innovator.'}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-slate-300 pt-1">
                <span>
                  {lang === 'ar' ? 'بإشراف ' : 'Led by '}
                  <span className="font-semibold text-white">{t(MENTOR_PROFILE.fullName, lang)}</span>
                </span>
                <button
                  type="button"
                  onClick={() => onNavigate('cv')}
                  className="inline-flex items-center gap-1 font-semibold text-teal-300 hover:text-teal-200"
                >
                  {lang === 'ar' ? 'السيرة والإنجازات' : 'Mentor profile'}
                  <ArrowIcon className="w-4 h-4" aria-hidden="true" />
                </button>
                <a
                  href={MENTOR_PROFILE.youtubeChannelUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 hover:text-white"
                >
                  <Youtube className="w-4 h-4 text-amber-300" aria-hidden="true" />
                  <span dir="ltr">Osama El Sharief</span>
                  <ExternalLink className="w-3 h-3 opacity-70" aria-hidden="true" />
                </a>
              </div>
            </div>

            {/* Signature illustration: mountain aquifer → falaj → circuit pins */}
            <div className="lg:col-span-5" dir="ltr">
              <svg
                viewBox="0 0 440 380"
                className="w-full h-auto"
                role="img"
                aria-label={
                  lang === 'ar'
                    ? 'رسم: قناة فلج تنحدر من الجبل وتتفرع إلى مسارات دائرة كهربائية تنتهي بمنافذ المتحكم'
                    : 'Illustration: a falaj channel flows down from the mountain and branches into circuit traces ending at microcontroller pins'
                }
              >
                <defs>
                  <linearGradient id="hero-mtn" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0" stopColor="#1488bb" stopOpacity="0.55" />
                    <stop offset="1" stopColor="#1488bb" stopOpacity="0" />
                  </linearGradient>
                </defs>
                {/* Hajar mountains & mother well */}
                <path d="M0 120 L60 52 L96 88 L142 30 L196 96 L232 70 L280 120 Z" fill="url(#hero-mtn)" />
                <circle cx="142" cy="96" r="9" fill="none" stroke="#6cc1e3" strokeWidth="2" />
                <circle cx="142" cy="96" r="3" fill="#ffffff" />

                {/* Main channel (falaj) */}
                <path id="falaj-main" d="M142 105 C142 150 96 160 96 200 S150 250 210 250 L300 250" fill="none" stroke="#35a4d2" strokeWidth="7" strokeLinecap="round" opacity="0.35" />
                <path d="M142 105 C142 150 96 160 96 200 S150 250 210 250 L300 250" fill="none" stroke="#a6dbf0" strokeWidth="3" strokeLinecap="round" className="falaj-flow" />

                {/* Branches become PCB traces (right angles) */}
                <path d="M210 250 L210 300 L300 300" fill="none" stroke="#35a4d2" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M170 236 L170 190 L300 190" fill="none" stroke="#35a4d2" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M250 250 L250 345 L300 345" fill="none" stroke="#35a4d2" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />

                {/* Microcontroller edge with pins */}
                <rect x="318" y="138" width="104" height="230" rx="12" fill="#0d1528" stroke="#2a3654" strokeWidth="2" />
                <text x="370" y="162" textAnchor="middle" fill="#929cb2" fontSize="11" fontFamily="IBM Plex Mono">ESP32</text>
                {[
                  { y: 190, label: 'GPIO34' },
                  { y: 250, label: 'A0' },
                  { y: 300, label: 'D7' },
                  { y: 345, label: '3V3' },
                ].map((p) => (
                  <g key={p.label}>
                    <line x1="300" y1={p.y} x2="318" y2={p.y} stroke="#f2b33d" strokeWidth="3" />
                    <circle cx="300" cy={p.y} r="6.5" fill="#f2b33d" />
                    <text x="330" y={p.y + 4} fill="#f4c968" fontSize="12" fontFamily="IBM Plex Mono">{p.label}</text>
                  </g>
                ))}

                {/* Formula annotation */}
                <text x="8" y="340" fill="#c3cad8" fontSize="13" fontFamily="IBM Plex Mono">V = I · R</text>
                <text x="8" y="360" fill="#66728c" fontSize="11" fontFamily="IBM Plex Mono">pressure = flow × channel</text>
              </svg>
            </div>
          </div>
        </div>

        {/* Full-Width 4-Column Credential Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-2">
          {MENTOR_PROFILE.credentials.map((cred) => (
            <div
              key={cred.id}
              className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-1"
            >
              <p className="text-base sm:text-lg font-bold text-teal-700 dark:text-teal-400 tabular-nums">
                {t(cred.metric, lang)}
              </p>
              <p className="text-sm font-semibold text-slate-900 dark:text-white leading-snug">
                <BidiText text={t(cred.label, lang)} lang={lang} />
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                <BidiText text={t(cred.detail, lang)} lang={lang} />
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Four Mastery-Gated Learning Tracks Overview */}
      <section className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div className="space-y-1">
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
              {lang === 'ar'
                ? 'المسارات التعليمية الأربعة القائمة على الإتقان'
                : 'Four Mastery-Gated Self-Paced Learning Tracks'}
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300">
              <BidiText
                lang={lang}
                text={
                  lang === 'ar'
                    ? 'منهج متدرج مبني على خبرات أسامة الشريف في الفيزياء و Arduino C++ و Python/ROS و ESP32 و MIT App Inventor والذكاء الطرفي.'
                    : 'Built directly on Osama Al-Sharif’s skill stack: Circuit Physics, Arduino C++, Python/ROS, 3.3V ESP32 + MIT App Inventor, 3D Printing & Edge AI.'
                }
              />
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('tracks')}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-teal-700 dark:text-teal-400 hover:underline whitespace-nowrap shrink-0"
          >
            <span>
              {lang === 'ar' ? 'استعراض المنهج الكامل' : 'Inspect Full Curriculum'}
            </span>
            <ArrowIcon className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {ACADEMY_TRACKS.map((tr) => (
            <button
              key={tr.track}
              type="button"
              onClick={() => {
                onSelectTrack(tr.track);
                onNavigate('tracks');
              }}
              className="text-start rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-teal-600 dark:hover:border-teal-400 p-5 flex flex-col justify-between gap-4 transition-colors"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-bold text-teal-700 dark:text-teal-400 tabular-nums">
                    {lang === 'ar' ? `المسار ${tr.track}` : `Track ${tr.track}`}
                  </span>
                  <span dir="ltr" className="font-mono text-slate-500 dark:text-slate-400">
                    {tr.voltageBadge}
                  </span>
                </div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white leading-snug">
                  <BidiText text={t(tr.title, lang)} lang={lang} plain />
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  <BidiText text={t(tr.subtitle, lang)} lang={lang} />
                </p>
              </div>
              <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                <span dir="ltr" className="font-mono truncate">
                  {tr.stackSummary.split(' · ')[0]}
                </span>
                <span className="font-semibold text-teal-700 dark:text-teal-400 shrink-0">
                  {tr.modules.length} {lang === 'ar' ? 'وحدات' : 'modules'}
                </span>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Hardware Studio & Student Progress Strip */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-5 rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-900 min-h-[240px]">
          {!kitImgFailed ? (
            <img
              src={ACADEMY_IMAGES.hardwareKit}
              alt={
                lang === 'ar'
                  ? 'حقيبة العتاد الهندسي: Arduino Uno و ESP32 ومجس HC-SR04 ومشغّل L298N ومقسمات المقاومات وغلاف مطبوع ثلاثياً'
                  : 'Curated STEM hardware kit with Arduino Uno, ESP32, HC-SR04 ultrasonic sensor, L298N motor driver, precision resistor divider kit, and 3D-printed enclosure'
              }
              referrerPolicy="no-referrer"
              onError={() => setKitImgFailed(true)}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center p-8 text-slate-300">
              <Wrench className="w-8 h-8 text-teal-400" aria-hidden="true" />
            </div>
          )}
        </div>

        <div className="lg:col-span-7 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 flex flex-col justify-between gap-6">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              <span className="font-semibold text-amber-700 dark:text-amber-400">
                {lang === 'ar' ? 'منهجية مختبر PRIMM الذاتي' : 'Self-Directed PRIMM Methodology'}
              </span>
              <span aria-hidden="true">·</span>
              <span dir="ltr" className="font-mono">
                Predict → Run → Investigate → Modify → Make
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
              {lang === 'ar'
                ? 'تدرّب بالمحاكاة الفيزيائية ثم ارفع الشيفرة مباشرة للعتاد الحقيقي'
                : 'Simulate Circuit Physics First, Then Flash Real Arduino & ESP32 Boards'}
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              <BidiText
                lang={lang}
                text={
                  lang === 'ar'
                    ? 'كل وحدة في المختبر التفاعلي تدمج نصائح أسامة في الفيزياء والمختبر، وفيديوهات قناة Osama El Sharief، والمرشد الهندسي الذكي ذي التلميحات التدريجية، مع رفع مباشر عبر WebSerial USB.'
                    : 'Every interactive lab combines Osama’s Physics & Lab Tips, curated Osama El Sharief YouTube companions, a 3-tier AI Engineering Mentor, and one-click WebSerial USB flashing or .ino download.'
                }
              />
            </p>
          </div>

          <div className="grid grid-cols-3 gap-4 py-4 border-y border-slate-200 dark:border-slate-800 tabular-nums">
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {lang === 'ar' ? 'مراحل PRIMM' : 'PRIMM Stages'}
              </p>
              <p className="text-xl font-bold text-teal-700 dark:text-teal-400">
                <span dir="ltr">{primmDone}/5</span>
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {lang === 'ar' ? 'مشاريع الخليج' : 'Gulf Blueprints'}
              </p>
              <p className="text-xl font-bold text-slate-900 dark:text-white">14</p>
            </div>
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {lang === 'ar' ? 'دفاتر المختبر' : 'Saved Notebooks'}
              </p>
              <p className="text-xl font-bold text-slate-900 dark:text-white">
                {state.notebooks.length}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onNavigate('projects')}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-slate-900 dark:bg-slate-800 hover:bg-slate-800 dark:hover:bg-slate-700 text-white text-sm font-semibold transition-colors whitespace-nowrap"
            >
              <Award className="w-4 h-4 text-amber-400" aria-hidden="true" />
              <span>
                {lang === 'ar'
                  ? `استوديو مشاريع الخليج (${GULF_PROJECTS.length} مشروعاً)`
                  : `Explore Gulf PBL Studio (${GULF_PROJECTS.length} Projects)`}
              </span>
            </button>
            <button
              type="button"
              onClick={() => onLaunchLab('wadi')}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-sm font-semibold text-slate-700 dark:text-slate-200 hover:border-teal-600 dark:hover:border-teal-400 transition-colors whitespace-nowrap"
            >
              <Sparkles className="w-4 h-4 text-teal-700 dark:text-teal-400" aria-hidden="true" />
              <span>
                {lang === 'ar' ? 'جرّب مشروع تخرج ESP32' : 'Try Level 4 ESP32 Capstone'}
              </span>
            </button>
          </div>
        </div>
      </section>

      {/* Quick-Start Track Placement Diagnostic Modal */}
      {diagnosticOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="diagnostic-modal-title"
          className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div className="w-full max-w-2xl max-h-[90vh] rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex flex-col overflow-hidden shadow-2xl">
            <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3">
              <div>
                <p className="text-xs font-semibold text-teal-700 dark:text-teal-400">
                  {lang === 'ar'
                    ? 'تحديد المسار الذاتي · 5 أسئلة هندسية'
                    : 'Quick-Start Placement · 5 Engineering Questions'}
                </p>
                <h2
                  id="diagnostic-modal-title"
                  className="text-lg font-bold text-slate-900 dark:text-white"
                >
                  {lang === 'ar'
                    ? 'اكتشف نقطة بدايتك في مختبر STEM للخليج العربي'
                    : 'Find Your Ideal Track at Arab Gulf STEM Lab'}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setDiagnosticOpen(false)}
                aria-label={lang === 'ar' ? 'إغلاق الاختبار' : 'Close diagnostic'}
                className="p-2 rounded-md text-slate-500 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            <form
              onSubmit={handleSubmitDiagnostic}
              className="flex-1 overflow-y-auto p-5 space-y-5"
            >
              {DIAGNOSTIC_QUESTIONS.map((q, idx) => (
                <fieldset
                  key={q.id}
                  className="space-y-2.5 pb-4 border-b border-slate-200 dark:border-slate-800 last:border-b-0"
                >
                  <legend className="text-sm font-semibold text-slate-900 dark:text-white leading-snug">
                    {idx + 1}. <BidiText text={t(q.prompt, lang)} lang={lang} />
                  </legend>
                  {q.codeOrFormula && (
                    <code
                      dir="ltr"
                      className="block font-mono text-xs bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded px-3 py-1.5 text-teal-800 dark:text-teal-300 text-start"
                    >
                      {q.codeOrFormula}
                    </code>
                  )}
                  <div className="space-y-1.5 pt-1">
                    {q.options.map((opt) => {
                      const selected = diagAnswers[q.id] === opt.id;
                      return (
                        <label
                          key={opt.id}
                          className={`flex items-start gap-2.5 p-2.5 rounded-lg border text-xs sm:text-sm cursor-pointer transition-colors ${
                            selected
                              ? 'border-teal-600 dark:border-teal-400 bg-teal-50/60 dark:bg-teal-950/40 text-slate-900 dark:text-white'
                              : 'border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-700'
                          }`}
                        >
                          <input
                            type="radio"
                            name={q.id}
                            value={opt.id}
                            checked={selected}
                            onChange={() =>
                              setDiagAnswers((prev) => ({
                                ...prev,
                                [q.id]: opt.id,
                              }))
                            }
                            className="mt-1 accent-teal-600 shrink-0"
                          />
                          <span>
                            <BidiText text={t(opt.label, lang)} lang={lang} />
                          </span>
                        </label>
                      );
                    })}
                  </div>
                </fieldset>
              ))}

              {diagError && (
                <p
                  role="alert"
                  className="text-xs font-medium text-rose-700 dark:text-rose-300 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 rounded-lg px-3 py-2"
                >
                  {diagError}
                </p>
              )}

              {diagResult && diagResult.valid && (
                <div
                  role="status"
                  className="rounded-xl border border-teal-500/60 bg-teal-50/70 dark:bg-teal-950/35 p-4 space-y-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-sm font-bold text-teal-900 dark:text-teal-200">
                      <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <BidiText text={t(diagResult.headline, lang)} lang={lang} />
                    </span>
                    <span dir="ltr" className="text-xs font-mono font-bold text-teal-800 dark:text-teal-300 shrink-0">
                      {diagResult.score} / {diagResult.total}
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                    <BidiText text={t(diagResult.rationale, lang)} lang={lang} />
                  </p>
                  <div className="flex flex-wrap gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => {
                        onSelectTrack(diagResult.recommendedTrack);
                        setDiagnosticOpen(false);
                        onNavigate('tracks');
                      }}
                      className="px-4 py-2 rounded-lg bg-teal-700 hover:bg-teal-800 dark:bg-teal-500 dark:hover:bg-teal-400 text-white dark:text-slate-950 text-xs sm:text-sm font-semibold"
                    >
                      {lang === 'ar'
                        ? `انتقل إلى المسار ${diagResult.recommendedTrack}`
                        : `Open Track ${diagResult.recommendedTrack}`}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setDiagnosticOpen(false);
                        onLaunchLab(diagResult.recommendedLabModule);
                      }}
                      className="px-4 py-2 rounded-lg border border-teal-700 dark:border-teal-400 text-teal-800 dark:text-teal-300 text-xs sm:text-sm font-semibold hover:bg-teal-100/50 dark:hover:bg-teal-950/50"
                    >
                      {lang === 'ar' ? 'ابدأ المختبر الموصى به مباشرة' : 'Launch Recommended Lab'}
                    </button>
                  </div>
                  {diagResult.score <= 1 && (
                    <div className="mt-2 rounded-lg border border-amber-300 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/40 p-3 text-xs sm:text-sm text-amber-900 dark:text-amber-100 space-y-2">
                      <p>
                        {lang === 'ar'
                          ? 'إذا كانت الدوائر والبرمجة جديدة عليك تماماً، فابدأ بالمسار التأسيسي: مختبرات تفاعلية للمراحل 1–3 تبنيك خطوة بخطوة قبل المسار الأول.'
                          : 'If circuits and coding are completely new to you, start with the Foundation Pathway: hands-on Stage 1–3 labs build you up step by step before Track 1.'}
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          setDiagnosticOpen(false);
                          onNavigate('pathway');
                        }}
                        className="font-semibold underline underline-offset-2"
                      >
                        {lang === 'ar' ? 'افتح المسار التأسيسي' : 'Open the Foundation Pathway'}
                      </button>
                    </div>
                  )}
                </div>
              )}

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setDiagnosticOpen(false)}
                  className="px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-200"
                >
                  {lang === 'ar' ? 'إغلاق' : 'Close'}
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-lg bg-teal-700 hover:bg-teal-800 dark:bg-teal-500 dark:hover:bg-teal-400 text-white dark:text-slate-950 text-xs sm:text-sm font-semibold"
                >
                  {lang === 'ar' ? 'احسب المسار الأنسب' : 'Calculate My Track'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
