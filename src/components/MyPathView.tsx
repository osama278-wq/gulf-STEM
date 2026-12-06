import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2, Clock, Cpu, Play } from 'lucide-react';
import { ROADMAP_LEVELS } from '../data/curriculum';
import { t, UI_STRINGS } from '../lib/i18n';
import type { Language, NavSection, StudioState } from '../types';
import { BidiText } from './BidiText';

interface MyPathViewProps {
  lang: Language;
  state: StudioState;
  onNavigate: (nav: NavSection) => void;
  onLaunchLab: (moduleId: 'lamp' | 'falaj' | 'solar' | 'hvac' | 'wadi') => void;
}

export const MyPathView: React.FC<MyPathViewProps> = ({
  lang,
  state,
  onNavigate,
  onLaunchLab,
}) => {
  const [selectedLevel, setSelectedLevel] = useState<1 | 2 | 3 | 4>(1);

  const primmCompletedCount = [
    state.primm.predictSubmitted,
    state.primm.runCompleted,
    state.primm.investigateCompleted,
    state.primm.modifyPassed,
    state.primm.makeCompleted,
  ].filter(Boolean).length;

  const earnedBadgesCount = state.badges.filter((b) => b.earned).length;
  const avgMastery = Math.round(
    state.ctSkills.reduce((acc, s) => acc + s.mastery, 0) /
      Math.max(state.ctSkills.length, 1),
  );

  const ArrowIcon = lang === 'ar' ? ArrowLeft : ArrowRight;
  const activeLevelObj =
    ROADMAP_LEVELS.find((l) => l.level === selectedLevel) ?? ROADMAP_LEVELS[0];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12 space-y-12">
      {/* Editorial Hero Section */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        <div className="lg:col-span-7 flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            <p className="text-xs sm:text-sm font-medium text-teal-700 dark:text-teal-400">
              {t(UI_STRINGS.path.kicker, lang)}
            </p>
            <h1 className="text-3xl sm:text-4xl lg:text-[2.65rem] font-bold tracking-tight text-slate-900 dark:text-white leading-[1.18] [text-wrap:balance]">
              <BidiText text={t(UI_STRINGS.path.headline, lang)} lang={lang} plain />
            </h1>
            <p className="text-base text-slate-600 dark:text-slate-300 max-w-2xl leading-relaxed">
              <BidiText text={t(UI_STRINGS.path.subtitle, lang)} lang={lang} />
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => onNavigate('lab')}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-teal-700 hover:bg-teal-800 dark:bg-teal-500 dark:hover:bg-teal-400 text-white dark:text-slate-950 text-sm font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600"
            >
              <Play className="w-4 h-4" aria-hidden="true" />
              <span>{t(UI_STRINGS.path.ctaPrimary, lang)}</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('projects')}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-slate-400 dark:hover:border-slate-600 text-slate-800 dark:text-slate-100 text-sm font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600"
            >
              <span>{t(UI_STRINGS.path.ctaSecondary, lang)}</span>
              <ArrowIcon className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Active Studio Module Spotlight */}
        <div className="lg:col-span-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-3 text-xs text-slate-500 dark:text-slate-400">
              <span>{t(UI_STRINGS.lab.lessonCode, lang)}</span>
              <span className="font-semibold text-amber-700 dark:text-amber-400">
                {t(UI_STRINGS.path.activeLab, lang)}
              </span>
            </div>

            <div>
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                {t(UI_STRINGS.lab.lessonTitle, lang)}
              </h2>
              <p
                dir="ltr"
                className="mt-1.5 font-mono text-xs text-slate-600 dark:text-slate-400 text-start"
              >
                Arduino Uno · LDR (A0) · 10kΩ · PWM LED (~D9) · 220Ω
              </p>
            </div>

            {/* Clean architectural circuit preview diagram */}
            <div
              dir="ltr"
              className="rounded-lg bg-slate-950 border border-slate-800 p-4 text-slate-200"
            >
              <svg
                viewBox="0 0 360 110"
                className="w-full h-24"
                role="img"
                aria-label="Schematic overview of Arduino Uno connected to LDR voltage divider on A0 and PWM LED on D9"
              >
                <rect
                  x="14"
                  y="16"
                  width="96"
                  height="78"
                  rx="6"
                  fill="#0f172a"
                  stroke="#14b8a6"
                  strokeWidth="1.5"
                />
                <text x="62" y="42" textAnchor="middle" fill="#2dd4bf" fontSize="10" fontFamily="IBM Plex Mono">
                  ARDUINO UNO
                </text>
                <text x="102" y="60" textAnchor="end" fill="#94a3b8" fontSize="9" fontFamily="IBM Plex Mono">
                  A0
                </text>
                <text x="102" y="80" textAnchor="end" fill="#fbbf24" fontSize="9" fontFamily="IBM Plex Mono">
                  ~D9
                </text>

                {/* Signal wires */}
                <path d="M110 57 H185 V36 H225" stroke="#2dd4bf" strokeWidth="1.8" fill="none" />
                <path d="M110 77 H225" stroke="#f59e0b" strokeWidth="1.8" fill="none" />

                {/* LDR Node */}
                <rect x="225" y="22" width="118" height="28" rx="4" fill="#1e293b" stroke="#334155" />
                <text x="284" y="40" textAnchor="middle" fill="#e2e8f0" fontSize="9.5" fontFamily="IBM Plex Mono">
                  LDR + 10kΩ → 0–5V
                </text>

                {/* LED Node */}
                <rect x="225" y="63" width="118" height="28" rx="4" fill="#1e293b" stroke="#f59e0b" strokeOpacity="0.6" />
                <text x="284" y="81" textAnchor="middle" fill="#fde68a" fontSize="9.5" fontFamily="IBM Plex Mono">
                  220Ω + PWM LED
                </text>
              </svg>
            </div>
          </div>

          <div className="pt-4 mt-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between gap-4">
            <div className="text-xs text-slate-600 dark:text-slate-400 tabular-nums">
              {t(UI_STRINGS.path.primmStagesDone, lang)}:{' '}
              <strong dir="ltr" className="inline-block text-slate-900 dark:text-white">
                {primmCompletedCount}/5
              </strong>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('lab')}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-teal-700 dark:text-teal-400 hover:underline whitespace-nowrap"
            >
              <span>{t(UI_STRINGS.path.launchLesson, lang)}</span>
              <ArrowIcon className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </section>

      {/* Full-Width 4-Column Studio Mastery KPI Row */}
      <section aria-label={t(UI_STRINGS.path.studioProgress, lang)}>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 border-y border-slate-200 dark:border-slate-800 py-5">
          <div className="space-y-1">
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {t(UI_STRINGS.path.primmStagesDone, lang)}
            </p>
            <p className="text-2xl font-bold text-slate-900 dark:text-white tabular-nums">
              <span dir="ltr" className="inline-block">
                {primmCompletedCount} / 5
              </span>
            </p>
          </div>
          <div className="space-y-1">
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {t(UI_STRINGS.path.avgCtMastery, lang)}
            </p>
            <p className="text-2xl font-bold text-teal-700 dark:text-teal-400 tabular-nums">
              <span dir="ltr" className="inline-block">
                {avgMastery}%
              </span>
            </p>
          </div>
          <div className="space-y-1">
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {t(UI_STRINGS.path.badgesEarned, lang)}
            </p>
            <p className="text-2xl font-bold text-slate-900 dark:text-white tabular-nums">
              <span dir="ltr" className="inline-block">
                {earnedBadgesCount} / {state.badges.length}
              </span>
            </p>
          </div>
          <div className="space-y-1">
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {t(UI_STRINGS.path.notebooksSaved, lang)}
            </p>
            <p className="text-2xl font-bold text-slate-900 dark:text-white tabular-nums">
              {state.notebooks.length}
            </p>
          </div>
        </div>
      </section>

      {/* Visual 4-Level Mastery Roadmap */}
      <section className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
              {t(UI_STRINGS.path.roadmapTitle, lang)}
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
              {lang === 'ar'
                ? 'اختر أي مستوى لاستعراض وحداته ومتطلبات الجهد الكهربائي والمنصة الهندسية.'
                : 'Select any level to inspect its modules, logic voltage requirements, and hardware platform.'}
            </p>
          </div>
        </div>

        {/* 4-Level Stepper Selector */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {ROADMAP_LEVELS.map((lvl) => {
            const isSelected = lvl.level === selectedLevel;
            return (
              <button
                key={lvl.level}
                type="button"
                onClick={() => setSelectedLevel(lvl.level)}
                aria-pressed={isSelected}
                className={`text-start p-5 rounded-xl border transition-colors flex flex-col justify-between gap-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600 ${
                  isSelected
                    ? 'border-teal-600 dark:border-teal-400 bg-teal-50/50 dark:bg-teal-950/30'
                    : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-slate-300 dark:hover:border-slate-700'
                }`}
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                    <span className="font-mono font-semibold text-teal-700 dark:text-teal-400 tabular-nums">
                      0{lvl.level}
                    </span>
                    <span dir="ltr" className="font-mono">
                      {lvl.voltageSpec.split(' ')[0]}
                    </span>
                  </div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white leading-snug">
                    <BidiText text={t(lvl.title, lang)} lang={lang} />
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                    <BidiText text={t(lvl.subtitle, lang)} lang={lang} />
                  </p>
                </div>

                <div className="pt-3 border-t border-slate-200/80 dark:border-slate-800 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                  <span dir="ltr" className="font-mono truncate">
                    {lvl.shortPlatform}
                  </span>
                  <span className="tabular-nums shrink-0">
                    {lvl.lessons.length}{' '}
                    {lang === 'ar' ? 'وحدات' : 'modules'}
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        {/* Selected Level Detail & Modules */}
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 lg:p-8 space-y-6">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 border-b border-slate-200 dark:border-slate-800">
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                <span dir="ltr" className="font-mono font-medium text-teal-700 dark:text-teal-400">
                  {activeLevelObj.platform}
                </span>
                <span aria-hidden="true">·</span>
                <span dir="ltr" className="font-mono">
                  {activeLevelObj.voltageSpec}
                </span>
              </div>
              <h3 className="text-xl font-bold text-slate-900 dark:text-white">
                <BidiText text={t(activeLevelObj.title, lang)} lang={lang} />
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-300 max-w-3xl leading-relaxed">
                <BidiText text={t(activeLevelObj.description, lang)} lang={lang} />
              </p>
            </div>
          </div>

          <div className="divide-y divide-slate-200 dark:divide-slate-800">
            {activeLevelObj.lessons.map((lesson) => {
              const isInteractive = lesson.status === 'interactive';
              const isDone =
                lesson.status === 'completed' ||
                (isInteractive && state.primm.makeCompleted);

              return (
                <div
                  key={lesson.id}
                  className="py-4 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                      <span dir="ltr" className="font-mono font-semibold text-slate-700 dark:text-slate-300">
                        {lesson.code}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span dir="ltr" className="font-mono">
                        {lesson.hardware}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="inline-flex items-center gap-1 tabular-nums">
                        <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                        {lesson.durationMin} {lang === 'ar' ? 'د' : 'min'}
                      </span>
                    </div>
                    <h4 className="text-base font-semibold text-slate-900 dark:text-white">
                      <BidiText text={t(lesson.title, lang)} lang={lang} />
                    </h4>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    {isDone && !isInteractive && (
                      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700 dark:text-emerald-400">
                        <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                        {t(UI_STRINGS.path.completed, lang)}
                      </span>
                    )}

                    {isInteractive ? (
                      <button
                        type="button"
                        onClick={() =>
                          onLaunchLab(
                            lesson.id === 'L4-01'
                              ? 'falaj'
                              : lesson.id === 'L4-02'
                              ? 'solar'
                              : lesson.id === 'L4-03'
                              ? 'hvac'
                              : lesson.id === 'L4-04'
                              ? 'wadi'
                              : 'lamp',
                          )
                        }
                        className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-teal-700 hover:bg-teal-800 dark:bg-teal-500 dark:hover:bg-teal-400 text-white dark:text-slate-950 text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
                      >
                        <Cpu className="w-4 h-4" aria-hidden="true" />
                        <span>{t(UI_STRINGS.path.launchLesson, lang)}</span>
                      </button>
                    ) : (
                      !isDone && (
                        <span className="text-xs text-slate-500 dark:text-slate-400">
                          {t(UI_STRINGS.path.upcoming, lang)}
                        </span>
                      )
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
};
