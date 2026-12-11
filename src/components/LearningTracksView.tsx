import React, { useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Code2,
  Cpu,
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
import { computeXp, XP_MILESTONES } from '../lib/xp';
import type { GccStandardCode, Language, NavSection, StudioState } from '../types';
import { BidiText } from './BidiText';

interface LearningTracksViewProps {
  lang: Language;
  state: StudioState;
  selectedTrack: TrackNumber;
  onSelectTrack: (track: TrackNumber) => void;
  onLaunchLab: (moduleId: LabModuleId) => void;
  onNavigate: (nav: NavSection) => void;
}

export const LearningTracksView: React.FC<LearningTracksViewProps> = ({
  lang,
  state,
  selectedTrack,
  onSelectTrack,
  onLaunchLab,
  onNavigate,
}) => {
  const [standardFilter, setStandardFilter] = useState<'ALL' | GccStandardCode>('ALL');
  const activeTrack =
    ACADEMY_TRACKS.find((tr) => tr.track === selectedTrack) ?? ACADEMY_TRACKS[0];
  const visibleModules = activeTrack.modules.filter((mod) => {
    if (standardFilter === 'ALL') return true;
    return getModuleGccStandards(mod.id).some((tag) => tag.framework === standardFilter);
  });

  const primmCompleteCount = [
    state.primm.predictSubmitted,
    state.primm.runCompleted,
    state.primm.investigateCompleted,
    state.primm.modifyPassed,
    state.primm.makeCompleted,
  ].filter(Boolean).length;

  const xp = computeXp(state);

  const isTrackUnlocked = (trackNum: TrackNumber): boolean => {
    // Allow self-directed learners to inspect all tracks while clearly showing mastery gate status
    if (trackNum === 1) return true;
    if (trackNum === 2) return state.primm.predictSubmitted;
    if (trackNum === 3) return state.primm.runCompleted;
    return state.notebooks.length > 0 || state.primm.makeCompleted;
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-10 space-y-8">
      {/* Page Header */}
      <section className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-slate-200 dark:border-slate-800">
        <div className="space-y-1.5">
          <p className="text-xs font-semibold text-teal-700 dark:text-teal-400">
            {lang === 'ar'
              ? 'مختبر STEM للخليج العربي · منهج الإتقان الذاتي للصفوف 10–12'
              : 'Arab Gulf STEM Lab · Mastery-Gated Curriculum (Grades 10–12)'}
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
      <section aria-label={lang === 'ar' ? 'مراحل نقاط الخبرة' : 'XP milestones'} className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <p className="text-sm text-slate-600 dark:text-slate-300">
            {lang === 'ar' ? 'مستواك الحالي: ' : 'Your level: '}
            <span className="font-bold text-slate-900 dark:text-white">{t(xp.current.title, lang)}</span>
          </p>
          <p dir="ltr" className="font-mono text-sm font-semibold text-amber-600 dark:text-amber-400 tabular-nums">
            {xp.xp} XP
          </p>
        </div>
        <ol className="grid grid-cols-5 gap-2">
          {XP_MILESTONES.map((m, i) => {
            const reached = i <= xp.milestoneIndex;
            return (
              <li key={m.xp} className="space-y-1.5">
                <div className={`h-2 rounded-full ${reached ? 'bg-gradient-to-r from-teal-500 to-amber-400 rtl:bg-gradient-to-l' : 'bg-slate-200 dark:bg-slate-800'}`} />
                <p className={`text-[11px] sm:text-xs leading-tight ${reached ? 'font-semibold text-slate-900 dark:text-white' : 'text-slate-500 dark:text-slate-400'}`}>
                  {t(m.title, lang)}
                </p>
                <p dir="ltr" className="text-[10.5px] font-mono text-slate-400 text-start">{m.xp}</p>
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

      {/* 4 Mastery-Gated Track Selector Cards */}
      <section
        role="tablist"
        aria-label={lang === 'ar' ? 'المسارات التعليمية الأربعة' : 'Four Learning Tracks'}
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"
      >
        {ACADEMY_TRACKS.map((tr) => {
          const active = tr.track === selectedTrack;
          const gateMet = isTrackUnlocked(tr.track);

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
                  <span className="font-bold text-teal-700 dark:text-teal-400 tabular-nums">
                    {lang === 'ar' ? `المسار ${tr.track}` : `Track ${tr.track}`}
                  </span>
                  <span className="inline-flex items-center gap-1 font-medium text-slate-500 dark:text-slate-400">
                    {gateMet ? (
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                    ) : (
                      <Lock className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" aria-hidden="true" />
                    )}
                    <span>
                      {gateMet
                        ? lang === 'ar'
                          ? 'مفتوح'
                          : 'Unlocked'
                        : lang === 'ar'
                        ? 'بوابة إتقان'
                        : 'Mastery Gate'}
                    </span>
                  </span>
                </div>
                <h2 className="text-base font-bold text-slate-900 dark:text-white leading-snug">
                  <BidiText text={t(tr.title, lang)} lang={lang} plain />
                </h2>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  <BidiText text={t(tr.subtitle, lang)} lang={lang} />
                </p>
              </div>
              <p dir="ltr" className="pt-3 border-t border-slate-200/80 dark:border-slate-800 font-mono text-[11px] text-slate-500 dark:text-slate-400 truncate text-start">
                {tr.voltageBadge} · {tr.modules.length} {lang === 'ar' ? 'وحدات' : 'modules'}
              </p>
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
              <ShieldCheck className="w-4 h-4 text-amber-700 dark:text-amber-400 shrink-0 mt-0.5" aria-hidden="true" />
              <span>
                <BidiText text={t(activeTrack.masteryGate, lang)} lang={lang} />
              </span>
            </div>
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
                {lang === 'ar' ? 'الوحدات والمختبرات العملية في هذا المسار' : 'Hands-On Modules & Labs in This Track'}
              </span>
            </h3>

            <div
              role="group"
              aria-label={lang === 'ar' ? 'تصفية حسب المعايير الخليجية' : 'Filter by GCC curriculum standard'}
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
              <p className="py-4 text-xs text-slate-500 dark:text-slate-400">
                {lang === 'ar'
                  ? 'لا توجد وحدات مطابقة لهذا المعيار في هذا المسار.'
                  : 'No modules in this track match the selected GCC standard filter.'}
              </p>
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
                    <span dir="ltr" className="font-mono font-bold text-slate-800 dark:text-slate-200">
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
                  </div>
                  <h4 className="text-base font-semibold text-slate-900 dark:text-white">
                    <BidiText text={t(mod.title, lang)} lang={lang} />
                  </h4>
                  <p dir="ltr" className="text-xs font-mono text-slate-500 dark:text-slate-400 text-start">
                    {mod.skills.join(' · ')}
                  </p>
                  <div className="flex flex-wrap items-center gap-1.5 pt-1">
                    {modStandards.map((std) => (
                      <span
                        key={`${mod.id}-${std.code}`}
                        className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-[11px] font-medium text-slate-700 dark:text-slate-300"
                      >
                        <span dir="ltr" className="font-mono text-teal-700 dark:text-teal-400 font-semibold">
                          {std.code}
                        </span>
                        <span>· {t(GCC_STANDARD_FRAMEWORKS[std.framework].short, lang)}</span>
                      </span>
                    ))}
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {mod.labModule ? (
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
                  ) : (
                    <button
                      type="button"
                      onClick={() => onNavigate('projects')}
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 hover:border-teal-600 dark:hover:border-teal-400 text-slate-800 dark:text-slate-100 text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap"
                    >
                      <Cpu className="w-3.5 h-3.5 text-teal-700 dark:text-teal-400" aria-hidden="true" />
                      <span>
                        {lang === 'ar' ? 'استكشف في مشاريع الخليج' : 'Explore in Gulf Studio'}
                      </span>
                    </button>
                  )}
                </div>
              </div>
              );
            }))}
          </div>
        </div>
      </section>
    </div>
  );
};
