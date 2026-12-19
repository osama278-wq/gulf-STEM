import React, { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Code2,
  Compass,
  Cpu,
  Eye,
  GraduationCap,
  Layers,
  Lock,
  Play,
  ShieldCheck,
} from 'lucide-react';
import { ACADEMY_TRACKS } from '../data/academyData';
import {
  GCC_STANDARD_FRAMEWORKS,
  GCC_STANDARD_LIST,
  getModuleGccStandards,
} from '../data/gccStandards';
import type { LabModuleId, TrackNumber } from '../lib/diagnosticQuiz';
import { t } from '../lib/i18n';
import { computeTrackGates, type AcademyTrackId } from '../lib/trackGating';
import { computeXp, XP_MILESTONES } from '../lib/xp';
import type {
  GccStandardCode,
  GradeBand,
  Language,
  NavSection,
  StudioState,
} from '../types';
import { BidiText } from './BidiText';

interface LearningTracksViewProps {
  lang: Language;
  state: StudioState;
  selectedTrack: TrackNumber;
  isSupervisor?: boolean;
  onSelectTrack: (track: TrackNumber) => void;
  onLaunchLab: (moduleId: LabModuleId) => void;
  onNavigate: (nav: NavSection) => void;
}

const TRACK_NUM_TO_ID: Record<TrackNumber, AcademyTrackId> = {
  1: 'track-1-physics',
  2: 'track-2-robotics',
  3: 'track-3-esp32-iot',
  4: 'track-4-gulf-capstones',
};

const TRACK_ID_TO_NUM: Record<AcademyTrackId, TrackNumber> = {
  'track-1-physics': 1,
  'track-2-robotics': 2,
  'track-3-esp32-iot': 3,
  'track-4-gulf-capstones': 4,
};

export const LearningTracksView: React.FC<LearningTracksViewProps> = ({
  lang,
  state,
  selectedTrack,
  isSupervisor = false,
  onSelectTrack,
  onLaunchLab,
  onNavigate,
}) => {
  const [standardFilter, setStandardFilter] = useState<'ALL' | GccStandardCode>('ALL');
  const [gradeBand, setGradeBand] = useState<GradeBand>('all');
  const [previewOverride, setPreviewOverride] = useState<boolean>(Boolean(isSupervisor));

  useEffect(() => {
    if (isSupervisor) {
      setPreviewOverride(true);
    }
  }, [isSupervisor]);

  const gates = useMemo(() => computeTrackGates(state), [state]);

  const activeTrack =
    ACADEMY_TRACKS.find((tr) => tr.track === selectedTrack) ?? ACADEMY_TRACKS[0];
  const activeGate = gates[TRACK_NUM_TO_ID[activeTrack.track]];
  const isTrackLaunchLocked =
    activeGate.status === 'prerequisite_pending' && !previewOverride;

  const visibleModules = activeTrack.modules.filter((mod) => {
    const bandOk =
      gradeBand === 'all'
        ? true
        : gradeBand === 'foundation'
        ? Boolean(mod.foundationAccessible)
        : !mod.foundationAccessible;
    if (!bandOk) return false;
    if (standardFilter === 'ALL') return true;
    return getModuleGccStandards(mod.id).some((tag) => tag.framework === standardFilter);
  });

  const handleSelectGradeBand = (nextBand: GradeBand) => {
    setGradeBand(nextBand);
    if (nextBand === 'foundation') {
      const hasAny = activeTrack.modules.some((m) => m.foundationAccessible);
      if (!hasAny) onSelectTrack(1);
    } else if (nextBand === 'senior') {
      const hasAny = activeTrack.modules.some((m) => !m.foundationAccessible);
      if (!hasAny) onSelectTrack(3);
    }
  };

  const primmCompleteCount = [
    state.primm.predictSubmitted,
    state.primm.runCompleted,
    state.primm.investigateCompleted,
    state.primm.modifyPassed,
    state.primm.makeCompleted,
  ].filter(Boolean).length;

  const xp = computeXp(state);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-10 space-y-8">
      {/* Page Header */}
      <section className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-slate-200 dark:border-slate-800">
        <div className="space-y-1.5">
          <p className="text-xs font-semibold text-teal-700 dark:text-teal-400">
            {lang === 'ar'
              ? 'مختبر STEM للخليج العربي · منهج الإتقان الذاتي (الصفوف 6–12 · المسار التأسيسي والمتقدم)'
              : 'Arab Gulf STEM Lab · Mastery-Gated K–12 Pathway (Grades 6–12)'}
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
            {lang === 'ar'
              ? 'المسارات التعليمية الذاتية الأربعة'
              : 'Self-Paced Learning Tracks'}
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300 max-w-2xl">
            <BidiText
              lang={lang}
              text={
                lang === 'ar'
                  ? 'مسار تصاعدي من فيزياء الدوائر و Arduino C++ إلى الروبوتات و Python/ROS ثم ESP32 و MIT App Inventor ومشاريع التخرج الخليجية بالذكاء الطرفي والطباعة ثلاثية الأبعاد.'
                  : 'A mastery-gated progression from Circuit Physics & Arduino C++ to Python/ROS Robotics, 3.3V ESP32 & MIT App Inventor, and 3D-Printed Edge AI Gulf Capstones.'
              }
            />
          </p>
        </div>

        <div className="flex items-center gap-5 text-xs sm:text-sm tabular-nums shrink-0">
          <div>
            <p className="text-slate-500 dark:text-slate-400">
              {lang === 'ar' ? 'تقدم مختبر PRIMM' : 'PRIMM Progress'}
            </p>
            <p className="text-lg font-bold text-teal-700 dark:text-teal-400">
              <span dir="ltr">{primmCompleteCount}/5</span>
            </p>
          </div>
          <div>
            <p className="text-slate-500 dark:text-slate-400">
              {lang === 'ar' ? 'أمان OWASP IoT' : 'OWASP Security'}
            </p>
            <p className="text-lg font-bold text-slate-900 dark:text-white">
              <span dir="ltr">{(state.securityChecklistIds ?? []).length}/8</span>
            </p>
          </div>
        </div>
      </section>

      {/* XP milestones (spec §3.2) */}
      <section
        aria-label={lang === 'ar' ? 'مراحل نقاط الخبرة' : 'XP milestones'}
        className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4"
      >
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <p className="text-sm text-slate-600 dark:text-slate-300">
            {lang === 'ar' ? 'مستواك الحالي: ' : 'Your level: '}
            <span className="font-bold text-slate-900 dark:text-white">
              {t(xp.current.title, lang)}
            </span>
          </p>
          <p
            dir="ltr"
            className="font-mono text-sm font-semibold text-amber-600 dark:text-amber-400 tabular-nums"
          >
            {xp.xp} XP
          </p>
        </div>
        <ol className="grid grid-cols-5 gap-2">
          {XP_MILESTONES.map((m, i) => {
            const reached = i <= xp.milestoneIndex;
            return (
              <li key={m.xp} className="space-y-1.5">
                <div
                  className={`h-2 rounded-full ${
                    reached
                      ? 'bg-gradient-to-r from-teal-500 to-amber-400 rtl:bg-gradient-to-l'
                      : 'bg-slate-200 dark:bg-slate-800'
                  }`}
                />
                <p
                  className={`text-[11px] sm:text-xs leading-tight ${
                    reached
                      ? 'font-semibold text-slate-900 dark:text-white'
                      : 'text-slate-500 dark:text-slate-400'
                  }`}
                >
                  {t(m.title, lang)}
                </p>
                <p dir="ltr" className="text-[10.5px] font-mono text-slate-400 text-start">
                  {m.xp}
                </p>
              </li>
            );
          })}
        </ol>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          {lang === 'ar'
            ? 'تكسب XP من مراحل PRIMM ودفاتر المختبر والشارات وقائمة أمان OWASP.'
            : 'Earn XP from PRIMM stages, lab notebooks, badges and the OWASP security checklist.'}
        </p>
      </section>

      {/* K-12 Pathway Selector + Supervisor Override / Preview Track Toggle */}
      <section className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 dark:text-slate-300">
            <GraduationCap className="w-4 h-4 text-teal-700 dark:text-teal-400" aria-hidden="true" />
            <span>{lang === 'ar' ? 'المرحلة الدراسية:' : 'Pathway:'}</span>
          </span>
          <div
            role="group"
            aria-label={lang === 'ar' ? 'اختيار المرحلة الدراسية K-12' : 'K-12 Pathway Grade-Band selector'}
            className="flex flex-wrap items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800"
          >
            {(
              [
                {
                  id: 'all',
                  en: 'All Bands',
                  ar: 'جميع المراحل',
                },
                {
                  id: 'foundation',
                  en: 'Foundation (Grades 6–9 · Ages 11–14)',
                  ar: 'التأسيسي (الصفوف 6–9 · 11–14 سنة)',
                },
                {
                  id: 'senior',
                  en: 'Senior Engineering (Grades 10–12 · Ages 15–18)',
                  ar: 'الهندسة المتقدمة (الصفوف 10–12 · 15–18 سنة)',
                },
              ] as const
            ).map((opt) => {
              const active = gradeBand === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => handleSelectGradeBand(opt.id)}
                  className={`px-3 py-1.5 rounded-md text-xs font-semibold whitespace-nowrap transition-colors ${
                    active
                      ? 'bg-white dark:bg-slate-800 text-teal-700 dark:text-teal-300 shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {lang === 'ar' ? opt.ar : opt.en}
                </button>
              );
            })}
          </div>
        </div>

        <button
          type="button"
          role="switch"
          aria-checked={previewOverride}
          onClick={() => setPreviewOverride((v) => !v)}
          className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border text-xs font-semibold whitespace-nowrap transition-colors self-start lg:self-auto ${
            previewOverride
              ? 'border-amber-400 dark:border-amber-700 bg-amber-50 dark:bg-amber-950/40 text-amber-900 dark:text-amber-200'
              : 'border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:border-teal-600'
          }`}
        >
          <Eye className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>
            {lang === 'ar'
              ? previewOverride
                ? 'تجاوز المشرف / معاينة المسار: مفعّل'
                : 'تجاوز المشرف / معاينة المسار'
              : previewOverride
              ? 'Supervisor Override / Preview Track: ON'
              : 'Supervisor Override / Preview Track'}
          </span>
        </button>
      </section>

      {/* 4 Mastery-Gated Track Selector Cards */}
      <section
        role="tablist"
        aria-label={lang === 'ar' ? 'المسارات التعليمية الأربعة' : 'Four Learning Tracks'}
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"
      >
        {ACADEMY_TRACKS.map((tr) => {
          const active = tr.track === selectedTrack;
          const gate = gates[TRACK_NUM_TO_ID[tr.track]];
          const foundationCount = tr.modules.filter((m) => m.foundationAccessible).length;

          const statusMeta =
            gate.status === 'unlocked'
              ? {
                  label: lang === 'ar' ? 'مفتوح' : 'Unlocked',
                  icon: (
                    <CheckCircle2
                      className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0"
                      aria-hidden="true"
                    />
                  ),
                  color: 'text-emerald-700 dark:text-emerald-400',
                }
              : gate.status === 'recommended_next'
              ? {
                  label: lang === 'ar' ? 'الموصى به تالياً' : 'Recommended Next',
                  icon: (
                    <Compass
                      className="w-3.5 h-3.5 text-teal-700 dark:text-teal-400 shrink-0"
                      aria-hidden="true"
                    />
                  ),
                  color: 'text-teal-700 dark:text-teal-300',
                }
              : previewOverride
              ? {
                  label: lang === 'ar' ? 'معاينة مفعّلة' : 'Preview Unlocked',
                  icon: (
                    <Eye
                      className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0"
                      aria-hidden="true"
                    />
                  ),
                  color: 'text-amber-700 dark:text-amber-300',
                }
              : {
                  label: lang === 'ar' ? 'بانتظار المتطلب السابق' : 'Prerequisite Pending',
                  icon: (
                    <Lock
                      className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0"
                      aria-hidden="true"
                    />
                  ),
                  color: 'text-amber-700 dark:text-amber-400',
                };

          return (
            <button
              key={tr.track}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => onSelectTrack(tr.track)}
              className={`text-start rounded-xl border p-5 flex flex-col justify-between gap-4 transition-colors ${
                active
                  ? 'border-teal-600 dark:border-teal-400 bg-teal-50/55 dark:bg-teal-950/30'
                  : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-slate-400 dark:hover:border-slate-600'
              }`}
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-bold text-teal-700 dark:text-teal-400 tabular-nums shrink-0">
                    {lang === 'ar' ? `المسار ${tr.track}` : `Track ${tr.track}`}
                  </span>
                  <span
                    className={`inline-flex items-center gap-1 font-semibold truncate ${statusMeta.color}`}
                  >
                    {statusMeta.icon}
                    <span className="truncate">{statusMeta.label}</span>
                  </span>
                </div>
                <h2 className="text-base font-bold text-slate-900 dark:text-white leading-snug">
                  <BidiText text={t(tr.title, lang)} lang={lang} plain />
                </h2>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  <BidiText text={t(tr.subtitle, lang)} lang={lang} />
                </p>
              </div>
              <div className="pt-3 border-t border-slate-200/80 dark:border-slate-800 flex flex-wrap items-center justify-between gap-x-2 gap-y-1 text-[11px] text-slate-500 dark:text-slate-400">
                <span dir="ltr" className="font-mono whitespace-nowrap">
                  {tr.voltageBadge}
                </span>
                <span className="whitespace-nowrap font-medium text-slate-600 dark:text-slate-300 tabular-nums">
                  {tr.modules.length} {lang === 'ar' ? 'وحدات' : 'modules'} ·{' '}
                  {foundationCount > 0
                    ? lang === 'ar'
                      ? 'صفوف 6–12'
                      : 'Gr 6–12'
                    : lang === 'ar'
                    ? 'صفوف 10–12'
                    : 'Gr 10–12'}
                </span>
              </div>
            </button>
          );
        })}
      </section>

      {/* Active Track Deep-Dive Workspace */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 lg:p-8 space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pb-6 border-b border-slate-200 dark:border-slate-800">
          <div className="lg:col-span-7 space-y-3">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              <span dir="ltr" className="font-mono font-semibold text-teal-700 dark:text-teal-400">
                {activeTrack.stackSummary}
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
              <BidiText text={t(activeTrack.title, lang)} lang={lang} plain />
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              <BidiText text={t(activeTrack.description, lang)} lang={lang} />
            </p>
            <div className="rounded-lg border border-amber-300/70 dark:border-amber-800/70 bg-amber-50/70 dark:bg-amber-950/25 px-3.5 py-2.5 flex items-start gap-2 text-xs text-amber-950 dark:text-amber-200">
              <ShieldCheck
                className="w-4 h-4 text-amber-700 dark:text-amber-400 shrink-0 mt-0.5"
                aria-hidden="true"
              />
              <span>
                <BidiText text={t(activeTrack.masteryGate, lang)} lang={lang} />
              </span>
            </div>

            {isTrackLaunchLocked && (
              <div
                role="status"
                className="rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-4 py-3 space-y-2.5 text-xs text-slate-700 dark:text-slate-300"
              >
                <div className="flex items-start gap-2">
                  <Lock className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" aria-hidden="true" />
                  <div className="space-y-0.5">
                    <p className="font-bold text-slate-900 dark:text-white">
                      {lang === 'ar'
                        ? 'المسار مقفل بانتظار المتطلب السابق'
                        : 'Mastery Gate Active · Prerequisite Pending'}
                    </p>
                    <p>{t(activeGate.requirementHint, lang)}</p>
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  {activeGate.prerequisiteTrackId && (
                    <button
                      type="button"
                      onClick={() =>
                        onSelectTrack(TRACK_ID_TO_NUM[activeGate.prerequisiteTrackId!])
                      }
                      className="px-3 py-1.5 rounded-md bg-teal-700 hover:bg-teal-800 dark:bg-teal-500 dark:hover:bg-teal-400 text-white dark:text-slate-950 font-semibold whitespace-nowrap"
                    >
                      {lang === 'ar'
                        ? `الانتقال إلى المسار ${TRACK_ID_TO_NUM[activeGate.prerequisiteTrackId]}`
                        : `Go to Track ${TRACK_ID_TO_NUM[activeGate.prerequisiteTrackId]}`}
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setPreviewOverride(true)}
                    className="px-3 py-1.5 rounded-md border border-slate-300 dark:border-slate-700 hover:border-amber-500 font-semibold text-slate-800 dark:text-slate-200 whitespace-nowrap"
                  >
                    {lang === 'ar'
                      ? 'تفعيل معاينة المسار (للمشرفين)'
                      : 'Enable Supervisor Preview'}
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Track Reference Code Preview (Strictly LTR) */}
          <div className="lg:col-span-5 rounded-xl border border-slate-800 bg-slate-950 overflow-hidden flex flex-col">
            <div
              dir="ltr"
              className="px-3.5 py-2 border-b border-slate-800 flex items-center justify-between text-[11px] font-mono text-slate-300"
            >
              <span className="inline-flex items-center gap-1.5 truncate">
                <Code2 className="w-3.5 h-3.5 text-teal-400 shrink-0" aria-hidden="true" />
                <span className="truncate">{t(activeTrack.codeSampleTitle, lang)}</span>
              </span>
              <span className="text-teal-400 shrink-0">{activeTrack.codeSampleLang}</span>
            </div>
            <pre
              dir="ltr"
              className="p-3.5 text-[11px] sm:text-xs font-mono text-slate-200 overflow-x-auto leading-5 text-start flex-1"
            >
              {activeTrack.codeSample}
            </pre>
          </div>
        </div>

        {/* Track Modules List + GCC Curriculum Standards Filter */}
        <div className="space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white inline-flex items-center gap-2">
              <Layers className="w-4 h-4 text-teal-700 dark:text-teal-400" aria-hidden="true" />
              <span>
                {lang === 'ar'
                  ? 'الوحدات والمختبرات العملية في هذا المسار'
                  : 'Hands-On Modules & Labs in This Track'}
              </span>
            </h3>

            <div
              role="group"
              aria-label={
                lang === 'ar'
                  ? 'تصفية حسب المعايير الخليجية'
                  : 'Filter by GCC curriculum standard'
              }
              className="flex flex-wrap items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800"
            >
              <button
                type="button"
                onClick={() => setStandardFilter('ALL')}
                aria-pressed={standardFilter === 'ALL'}
                className={`px-2.5 py-1 rounded text-[11px] font-semibold transition-colors ${
                  standardFilter === 'ALL'
                    ? 'bg-white dark:bg-slate-800 text-teal-700 dark:text-teal-300 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                {lang === 'ar' ? 'جميع المعايير' : 'All GCC Standards'}
              </button>
              {GCC_STANDARD_LIST.map((fw) => (
                <button
                  key={fw}
                  type="button"
                  onClick={() => setStandardFilter(fw)}
                  aria-pressed={standardFilter === fw}
                  className={`px-2.5 py-1 rounded text-[11px] font-semibold transition-colors ${
                    standardFilter === fw
                      ? 'bg-white dark:bg-slate-800 text-teal-700 dark:text-teal-300 shadow-xs'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  {t(GCC_STANDARD_FRAMEWORKS[fw].short, lang)}
                </button>
              ))}
            </div>
          </div>

          <div className="divide-y divide-slate-200 dark:divide-slate-800">
            {visibleModules.length === 0 ? (
              <div className="py-5 space-y-2.5 text-xs text-slate-600 dark:text-slate-400">
                <p>
                  {gradeBand === 'foundation'
                    ? lang === 'ar'
                      ? 'لا توجد وحدات تأسيسية (الصفوف 6–9) في هذا المسار المتقدم. انتقل إلى المسار 1 أو 2 أو اعرض جميع المراحل.'
                      : 'This advanced track targets Senior Engineering (Grades 10–12). Switch to Track 1–2 for Foundation modules or view All Bands.'
                    : gradeBand === 'senior'
                    ? lang === 'ar'
                      ? 'وحدات هذا المسار مصنفة ضمن المسار التأسيسي (الصفوف 6–9+). اعرض جميع المراحل لمراجعتها.'
                      : 'Modules in this track are Foundation-accessible (Grades 6–9+). Show All Bands to review them.'
                    : lang === 'ar'
                    ? 'لا توجد وحدات مطابقة لهذا المعيار في هذا المسار.'
                    : 'No modules in this track match the selected GCC standard filter.'}
                </p>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setGradeBand('all');
                      setStandardFilter('ALL');
                    }}
                    className="px-3 py-1.5 rounded-md bg-teal-700 text-white font-semibold"
                  >
                    {lang === 'ar' ? 'عرض جميع المراحل' : 'Show All Bands'}
                  </button>
                </div>
              </div>
            ) : (
              visibleModules.map((mod) => {
                const modStandards = getModuleGccStandards(mod.id);
                return (
                  <div
                    key={mod.id}
                    className="py-4 first:pt-2 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                        <span
                          dir="ltr"
                          className="font-mono font-bold text-slate-800 dark:text-slate-200"
                        >
                          {mod.code}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span dir="ltr" className="font-mono">
                          {mod.hardware}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="inline-flex items-center gap-1 tabular-nums">
                          <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                          {mod.durationMin} {lang === 'ar' ? 'د' : 'min'}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span
                          className={
                            mod.foundationAccessible
                              ? 'font-semibold text-teal-700 dark:text-teal-400'
                              : 'font-semibold text-amber-700 dark:text-amber-400'
                          }
                        >
                          {mod.foundationAccessible
                            ? lang === 'ar'
                              ? 'تأسيسي · الصفوف 6–9+'
                              : 'Foundation · Grades 6–9+'
                            : lang === 'ar'
                            ? 'الصفوف 10–12'
                            : 'Grades 10–12'}
                        </span>
                      </div>
                      <h4 className="text-base font-semibold text-slate-900 dark:text-white">
                        <BidiText text={t(mod.title, lang)} lang={lang} />
                      </h4>
                      <p
                        dir="ltr"
                        className="text-xs font-mono text-slate-500 dark:text-slate-400 text-start"
                      >
                        {mod.skills.join(' · ')}
                      </p>
                      <div className="flex flex-wrap items-center gap-1.5 pt-1">
                        {modStandards.map((std) => (
                          <span
                            key={`${mod.id}-${std.code}`}
                            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-[11px] font-medium text-slate-700 dark:text-slate-300"
                          >
                            <span
                              dir="ltr"
                              className="font-mono text-teal-700 dark:text-teal-400 font-semibold"
                            >
                              {std.code}
                            </span>
                            <span>· {t(GCC_STANDARD_FRAMEWORKS[std.framework].short, lang)}</span>
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      {mod.labModule ? (
                        isTrackLaunchLocked ? (
                          <button
                            type="button"
                            disabled
                            title={t(activeGate.requirementHint, lang)}
                            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-100 dark:bg-slate-950 text-slate-500 dark:text-slate-500 text-xs sm:text-sm font-semibold cursor-not-allowed whitespace-nowrap"
                          >
                            <Lock className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>
                              {lang === 'ar' ? 'بانتظار المتطلب' : 'Prerequisite Pending'}
                            </span>
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => onLaunchLab(mod.labModule!)}
                            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-teal-700 hover:bg-teal-800 dark:bg-teal-500 dark:hover:bg-teal-400 text-white dark:text-slate-950 text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap"
                          >
                            <Play className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>
                              {lang === 'ar' ? 'افتح المختبر التفاعلي' : 'Launch Interactive Lab'}
                            </span>
                          </button>
                        )
                      ) : (
                        <button
                          type="button"
                          onClick={() => onNavigate('projects')}
                          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 hover:border-teal-600 dark:hover:border-teal-400 text-slate-800 dark:text-slate-100 text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap"
                        >
                          <Cpu
                            className="w-3.5 h-3.5 text-teal-700 dark:text-teal-400"
                            aria-hidden="true"
                          />
                          <span>
                            {lang === 'ar' ? 'استكشف في مشاريع الخليج' : 'Explore in Gulf Studio'}
                          </span>
                        </button>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </section>
    </div>
  );
};
