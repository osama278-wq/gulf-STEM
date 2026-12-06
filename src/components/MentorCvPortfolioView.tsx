import React, { useState } from 'react';
import {
  Award,
  Briefcase,
  ExternalLink,
  GraduationCap,
  MapPin,
  Trophy,
  UserCheck,
  Youtube,
} from 'lucide-react';
import {
  MENTOR_CAREER_TIMELINE,
  MENTOR_CERTIFICATIONS,
  MENTOR_PROFILE,
} from '../data/academyData';
import { t } from '../lib/i18n';
import type { Language, StudioState } from '../types';
import { BidiText } from './BidiText';
import { PortfolioView } from './PortfolioView';

interface MentorCvPortfolioViewProps {
  lang: Language;
  state: StudioState;
  onDeleteNotebook: (id: string) => void;
  onLaunchLab: () => void;
}

type CvTab = 'cv' | 'student';
type TimelineFilter = 'all' | 'leadership' | 'education' | 'award';

export const MentorCvPortfolioView: React.FC<MentorCvPortfolioViewProps> = ({
  lang,
  state,
  onDeleteNotebook,
  onLaunchLab,
}) => {
  const [activeTab, setActiveTab] = useState<CvTab>('cv');
  const [timelineFilter, setTimelineFilter] = useState<TimelineFilter>('all');

  const visibleTimeline =
    timelineFilter === 'all'
      ? MENTOR_CAREER_TIMELINE
      : MENTOR_CAREER_TIMELINE.filter((item) => item.category === timelineFilter);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-10 space-y-8">
      {/* Top Switcher: Mentor CV & Credentials vs Student Portfolio Tracker */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-200 dark:border-slate-800">
        <div className="space-y-1">
          <p className="text-xs font-semibold text-teal-700 dark:text-teal-400">
            {lang === 'ar'
              ? 'السيرة المهنية للمدرب ومتابعة إنجازات الطالب'
              : 'Educator Credentials & Student Engineering Portfolio'}
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
            {lang === 'ar'
              ? 'السيرة الذاتية والإنجازات'
              : 'Mentor CV & Student Portfolio'}
          </h1>
        </div>

        <div
          role="tablist"
          aria-label={lang === 'ar' ? 'تبديل العرض' : 'Select CV or Student Portfolio'}
          className="inline-flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 w-fit shrink-0"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'cv'}
            onClick={() => setActiveTab('cv')}
            className={`px-3.5 py-2 rounded-md text-xs sm:text-sm font-semibold whitespace-nowrap transition-colors ${
              activeTab === 'cv'
                ? 'bg-white dark:bg-slate-800 text-teal-700 dark:text-teal-300 shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            {lang === 'ar' ? 'السيرة الذاتية للمدرب' : 'Mentor CV & Awards'}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'student'}
            onClick={() => setActiveTab('student')}
            className={`px-3.5 py-2 rounded-md text-xs sm:text-sm font-semibold whitespace-nowrap transition-colors ${
              activeTab === 'student'
                ? 'bg-white dark:bg-slate-800 text-teal-700 dark:text-teal-300 shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            {lang === 'ar'
              ? `ملف الطالب (${state.notebooks.length})`
              : `Student Portfolio (${state.notebooks.length})`}
          </button>
        </div>
      </div>

      {activeTab === 'student' ? (
        <div className="-mx-4 sm:-mx-6 lg:-mx-8 -mt-8">
          <PortfolioView
            lang={lang}
            state={state}
            onDeleteNotebook={onDeleteNotebook}
            onLaunchLab={onLaunchLab}
          />
        </div>
      ) : (
        <div className="space-y-10">
          {/* Educator Bio Summary Card */}
          <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 lg:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-2.5 max-w-3xl">
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                <span className="font-semibold text-teal-700 dark:text-teal-400">
                  {lang === 'ar' ? 'الملف الأكاديمي والمهني' : 'Academic & Lab Leadership Profile'}
                </span>
                <span aria-hidden="true">·</span>
                <span>{lang === 'ar' ? 'عُمان والأردن' : 'Oman & Jordan'}</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
                {t(MENTOR_PROFILE.fullName, lang)}
              </h2>
              <p className="text-sm font-medium text-amber-700 dark:text-amber-400">
                <BidiText text={t(MENTOR_PROFILE.roleTitle, lang)} lang={lang} />
              </p>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                <BidiText text={t(MENTOR_PROFILE.bio, lang)} lang={lang} />
              </p>
            </div>

            <div className="flex flex-col gap-2.5 shrink-0">
              <a
                href={MENTOR_PROFILE.youtubeChannelUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-slate-900 dark:bg-teal-500 text-white dark:text-slate-950 text-xs sm:text-sm font-semibold hover:opacity-90 transition-opacity whitespace-nowrap"
              >
                <Youtube className="w-4 h-4" aria-hidden="true" />
                <span>
                  {lang === 'ar' ? 'قناة يوتيوب: Osama El Sharief' : 'YouTube: Osama El Sharief'}
                </span>
                <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
              <button
                type="button"
                onClick={() => setActiveTab('student')}
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-200 hover:border-teal-600 dark:hover:border-teal-400 transition-colors whitespace-nowrap"
              >
                <UserCheck className="w-4 h-4 text-teal-700 dark:text-teal-400" aria-hidden="true" />
                <span>
                  {lang === 'ar' ? 'عرض متتبع إنجازات الطالب' : 'Open Student Portfolio Tracker'}
                </span>
              </button>
            </div>
          </section>

          {/* Interactive Career & Academic Timeline */}
          <section className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                {lang === 'ar'
                  ? 'المسيرة المهنية والأكاديمية والجوائز'
                  : 'Career Timeline, Academic Degrees & Competition Awards'}
              </h2>
              <div className="flex flex-wrap items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 w-fit">
                {(
                  [
                    { id: 'all', label: { en: 'All', ar: 'الكل' } },
                    { id: 'leadership', label: { en: 'Lab Leadership', ar: 'القيادة والمختبرات' } },
                    { id: 'education', label: { en: 'Degrees', ar: 'الدرجات العلمية' } },
                    { id: 'award', label: { en: 'Awards', ar: 'الجوائز' } },
                  ] as const
                ).map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setTimelineFilter(f.id)}
                    className={`px-3 py-1 rounded-md text-xs font-semibold transition-colors whitespace-nowrap ${
                      timelineFilter === f.id
                        ? 'bg-white dark:bg-slate-800 text-teal-700 dark:text-teal-300 shadow-xs'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    {t(f.label, lang)}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-4">
              {visibleTimeline.map((item) => {
                const Icon =
                  item.category === 'award'
                    ? Trophy
                    : item.category === 'education'
                    ? GraduationCap
                    : Briefcase;

                return (
                  <article
                    key={item.id}
                    className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 space-y-3"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
                      <div className="flex items-start gap-3">
                        <div className="w-9 h-9 rounded-lg bg-slate-100 dark:bg-slate-800 text-teal-700 dark:text-teal-400 flex items-center justify-center shrink-0 mt-0.5">
                          <Icon className="w-4 h-4" aria-hidden="true" />
                        </div>
                        <div className="space-y-1">
                          <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
                            <BidiText text={t(item.role, lang)} lang={lang} plain />
                          </h3>
                          <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm text-slate-600 dark:text-slate-300">
                            <span className="font-semibold">
                              <BidiText text={t(item.institution, lang)} lang={lang} />
                            </span>
                            <span aria-hidden="true">·</span>
                            <span className="inline-flex items-center gap-1 text-slate-500 dark:text-slate-400">
                              <MapPin className="w-3.5 h-3.5" aria-hidden="true" />
                              {t(item.location, lang)}
                            </span>
                          </div>
                        </div>
                      </div>
                      <span
                        dir="ltr"
                        className="text-xs font-mono font-semibold text-amber-700 dark:text-amber-400 shrink-0 tabular-nums"
                      >
                        {item.period}
                      </span>
                    </div>

                    <ul className="space-y-1.5 text-sm text-slate-600 dark:text-slate-300 list-disc ps-6">
                      {item.highlights.map((hl, idx) => (
                        <li key={idx} className="leading-relaxed">
                          <BidiText text={t(hl, lang)} lang={lang} />
                        </li>
                      ))}
                    </ul>
                  </article>
                );
              })}
            </div>
          </section>

          {/* Certifications & Global Training Grid */}
          <section className="space-y-4">
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">
              {lang === 'ar'
                ? 'الشهادات المعتمدة والجوائز التنافسية'
                : 'Certifications, Incubators & Competition Recognition'}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {MENTOR_CERTIFICATIONS.map((cert) => (
                <div
                  key={cert.id}
                  className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-2.5"
                >
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <span className="font-semibold text-teal-700 dark:text-teal-400">
                      {t(cert.domain, lang)}
                    </span>
                    <span dir="ltr" className="font-mono tabular-nums">
                      {cert.year}
                    </span>
                  </div>
                  <div className="flex items-start gap-2.5">
                    <Award className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-1" aria-hidden="true" />
                    <div className="space-y-1">
                      <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white leading-snug">
                        <BidiText text={t(cert.title, lang)} lang={lang} />
                      </h3>
                      <p className="text-xs text-slate-600 dark:text-slate-400">
                        <BidiText text={t(cert.issuer, lang)} lang={lang} />
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}
    </div>
  );
};
