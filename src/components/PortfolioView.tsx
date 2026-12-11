import React from 'react';
import { Award, CheckCircle2, Download, Lock, Printer, Trash2 } from 'lucide-react';
import { buildNotebookHtml, buildNotebookMarkdown } from '../lib/notebookExport';
import { computeXp } from '../lib/xp';
import { t, UI_STRINGS } from '../lib/i18n';
import type { Language, StudioState } from '../types';
import { BidiText } from './BidiText';

interface PortfolioViewProps {
  lang: Language;
  state: StudioState;
  onDeleteNotebook: (id: string) => void;
  onLaunchLab: () => void;
}

export const PortfolioView: React.FC<PortfolioViewProps> = ({
  lang,
  state,
  onDeleteNotebook,
  onLaunchLab,
}) => {
  const avgMastery = Math.round(
    state.ctSkills.reduce((sum, s) => sum + s.mastery, 0) /
      Math.max(state.ctSkills.length, 1),
  );
  const earnedCount = state.badges.filter((b) => b.earned).length;
  const xp = computeXp(state);

  const exportMarkdown = () => {
    const blob = new Blob([buildNotebookMarkdown(state, lang)], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `engineering-notebook-${new Date().toISOString().slice(0, 10)}.md`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const exportPdf = () => {
    const win = window.open('', '_blank');
    if (!win) return;
    win.document.write(buildNotebookHtml(state, lang));
    win.document.close();
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-10 space-y-10">
      {/* Student Profile Header */}
      <section className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-slate-200 dark:border-slate-800">
        <div className="space-y-1.5">
          <p className="text-xs font-medium text-teal-700 dark:text-teal-400">
            {t(state.grade, lang)}
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
            {t(state.studentName, lang)} · {t(UI_STRINGS.portfolio.title, lang)}
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300 max-w-2xl">
            {t(UI_STRINGS.portfolio.subtitle, lang)}
          </p>
        </div>

        <div className="flex items-center gap-6 text-sm tabular-nums shrink-0">
          <div>
            <p className="text-xs text-slate-500 dark:text-slate-400">XP</p>
            <p className="text-xl font-bold text-amber-600 dark:text-amber-400">
              <span dir="ltr">{xp.xp}</span>
            </p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">{t(xp.current.title, lang)}</p>
          </div>
          <div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {t(UI_STRINGS.path.avgCtMastery, lang)}
            </p>
            <p className="text-xl font-bold text-teal-700 dark:text-teal-400">
              {avgMastery}%
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {t(UI_STRINGS.path.badgesEarned, lang)}
            </p>
            <p className="text-xl font-bold text-slate-900 dark:text-white">
              <span dir="ltr" className="inline-block">
                {earnedCount}/{state.badges.length}
              </span>
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {t(UI_STRINGS.path.notebooksSaved, lang)}
            </p>
            <p className="text-xl font-bold text-slate-900 dark:text-white">
              {state.notebooks.length}
            </p>
          </div>
        </div>
      </section>

      {/* 12 Computational Thinking Skills */}
      <section className="space-y-4">
        <div className="flex items-baseline justify-between gap-3">
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">
            {t(UI_STRINGS.portfolio.ctHeading, lang)}
          </h2>
          <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            12 / 12 {lang === 'ar' ? 'مهارة' : 'tracked'}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {state.ctSkills.map((skill) => (
            <div
              key={skill.id}
              className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-2.5"
            >
              <div className="flex items-baseline justify-between gap-2">
                <div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {t(skill.category, lang)}
                  </p>
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                    <BidiText text={t(skill.name, lang)} lang={lang} />
                  </h3>
                </div>
                <span className="text-sm font-bold text-teal-700 dark:text-teal-400 font-mono tabular-nums">
                  {skill.mastery}%
                </span>
              </div>
              <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                <div
                  className="h-full bg-teal-600 dark:bg-teal-400 rounded-full transition-all duration-300"
                  style={{ width: `${skill.mastery}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Earned Competence Badges */}
      <section className="space-y-4">
        <h2 className="text-xl font-bold text-slate-900 dark:text-white">
          {t(UI_STRINGS.portfolio.badgesHeading, lang)}
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {state.badges.map((badge) => (
            <div
              key={badge.id}
              className={`rounded-xl border p-5 space-y-3 ${
                badge.earned
                  ? 'border-teal-500/50 dark:border-teal-500/40 bg-teal-50/40 dark:bg-teal-950/20'
                  : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 opacity-85'
              }`}
            >
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="text-slate-500 dark:text-slate-400 tabular-nums">
                  {lang === 'ar'
                    ? `المستوى ${badge.level}`
                    : `Level ${badge.level}`}
                </span>
                <span
                  className={`inline-flex items-center gap-1 font-semibold ${
                    badge.earned
                      ? 'text-teal-700 dark:text-teal-300'
                      : 'text-slate-500 dark:text-slate-400'
                  }`}
                >
                  {badge.earned ? (
                    <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                  ) : (
                    <Lock className="w-3.5 h-3.5" aria-hidden="true" />
                  )}
                  {badge.earned
                    ? t(UI_STRINGS.portfolio.earned, lang)
                    : t(UI_STRINGS.portfolio.locked, lang)}
                </span>
              </div>

              <div className="flex items-start gap-3">
                <Award
                  className={`w-5 h-5 shrink-0 mt-0.5 ${
                    badge.earned
                      ? 'text-amber-600 dark:text-amber-400'
                      : 'text-slate-400 dark:text-slate-600'
                  }`}
                  aria-hidden="true"
                />
                <div className="space-y-1">
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">
                    <BidiText text={t(badge.title, lang)} lang={lang} />
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    <BidiText text={t(badge.criteria, lang)} lang={lang} />
                  </p>
                  {badge.earnedAt && (
                    <p
                      dir="ltr"
                      className="text-[11px] font-mono text-slate-500 dark:text-slate-400 pt-1 text-start tabular-nums"
                    >
                      {badge.earnedAt}
                    </p>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Saved Engineering Lab Notebooks */}
      <section className="space-y-4">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">
            {t(UI_STRINGS.portfolio.notebooksHeading, lang)}
          </h2>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={exportMarkdown}
              disabled={state.notebooks.length === 0}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-teal-600 disabled:opacity-40"
            >
              <Download className="w-3.5 h-3.5" aria-hidden="true" />
              {lang === 'ar' ? 'تصدير Markdown' : 'Export Markdown'}
            </button>
            <button
              type="button"
              onClick={exportPdf}
              disabled={state.notebooks.length === 0}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-teal-600 disabled:opacity-40"
            >
              <Printer className="w-3.5 h-3.5" aria-hidden="true" />
              {lang === 'ar' ? 'طباعة / حفظ PDF' : 'Print / Save as PDF'}
            </button>
            <button
              type="button"
              onClick={onLaunchLab}
              className="text-sm font-semibold text-teal-700 dark:text-teal-400 hover:underline whitespace-nowrap px-1"
            >
              {lang === 'ar' ? '+ إضافة دفتر جديد من المختبر' : '+ New entry in Lab'}
            </button>
          </div>
        </div>

        {state.notebooks.length === 0 ? (
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-8 text-center text-sm text-slate-600 dark:text-slate-400">
            {t(UI_STRINGS.portfolio.emptyNotebooks, lang)}
          </div>
        ) : (
          <div className="space-y-4">
            {state.notebooks.map((nb) => (
              <article
                key={nb.id}
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 space-y-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-3 pb-3 border-b border-slate-200 dark:border-slate-800">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                      <span dir="ltr" className="font-mono font-semibold text-teal-700 dark:text-teal-400">
                        {nb.lessonId}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span dir="ltr" className="font-mono">
                        {new Date(nb.createdAt).toLocaleDateString('en-GB')}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="font-semibold text-slate-800 dark:text-slate-200">
                        {lang === 'ar' ? 'التقييم الذاتي:' : 'Rubric:'}{' '}
                        <span dir="ltr" className="inline-block">
                          {nb.totalScore}/{nb.maxScore}
                        </span>
                      </span>
                    </div>
                    <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                      {nb.title}
                    </h3>
                  </div>

                  <button
                    type="button"
                    onClick={() => onDeleteNotebook(nb.id)}
                    aria-label={`${t(UI_STRINGS.portfolio.deleteNotebook, lang)} ${nb.title}`}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium text-slate-500 hover:text-red-700 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{t(UI_STRINGS.portfolio.deleteNotebook, lang)}</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-5 text-sm">
                  <div className="space-y-1">
                    <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                      {t(UI_STRINGS.lab.hypothesisLabel, lang)}
                    </p>
                    <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
                      {nb.hypothesis}
                    </p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                      {t(UI_STRINGS.lab.observationsLabel, lang)}
                    </p>
                    <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
                      {nb.observations}
                    </p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                      {t(UI_STRINGS.lab.reflectionLabel, lang)}
                    </p>
                    <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
                      {nb.reflection}
                    </p>
                  </div>
                </div>

                {nb.teacherReview && (
                  <div className="rounded-lg border border-emerald-300/70 dark:border-emerald-800 bg-emerald-50/60 dark:bg-emerald-950/30 p-3.5 space-y-1.5 text-xs">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-bold text-emerald-900 dark:text-emerald-200">
                        {lang === 'ar'
                          ? `اعتماد وملاحظات المشرف (${nb.teacherReview.teacherName})`
                          : `Supervisor Review (${nb.teacherReview.teacherName})`}
                      </span>
                      <span dir="ltr" className="font-mono font-bold text-emerald-800 dark:text-emerald-300">
                        {nb.teacherReview.confirmedTotal}/{nb.maxScore}
                      </span>
                    </div>
                    <p className="text-emerald-950 dark:text-emerald-100 leading-relaxed">
                      <BidiText
                        text={
                          lang === 'ar'
                            ? nb.teacherReview.feedbackAr
                            : nb.teacherReview.feedbackEn
                        }
                        lang={lang}
                      />
                    </p>
                  </div>
                )}
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
