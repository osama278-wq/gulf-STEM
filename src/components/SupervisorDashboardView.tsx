import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  BookOpenCheck,
  CheckCircle2,
  Cpu,
  Download,
  Lock,
  Printer,
  RefreshCw,
  RotateCcw,
  ShieldAlert,
  Sliders,
  Sparkles,
  Users,
  X,
} from 'lucide-react';
import { GULF_PROJECTS } from '../data/curriculum';
import { buildCohortGradebookCsv, buildCohortGradebookHtml } from '../lib/gradebookExport';
import { t } from '../lib/i18n';
import {
  fetchSupervisorCohort,
  resetCohortStudent,
  submitTeacherNotebookReview,
  updateSupervisorSettings,
  type SupervisorCohortPayload,
} from '../lib/studioClient';
import type {
  AuthSession,
  CohortSettings,
  CohortStudentSummary,
  Language,
  NotebookEntry,
} from '../types';
import { BidiText } from './BidiText';

interface SupervisorDashboardViewProps {
  lang: Language;
  session: AuthSession;
  onSettingsChanged?: (settings: CohortSettings) => void;
}

const ASSIGNABLE_MODULES = [
  { id: 'lamp', en: 'Track 1 · Smart Light-Adaptive Lamp (Uno 5V)', ar: 'المسار 1 · المصباح الذكي (Uno 5V)' },
  { id: 'rover', en: 'Track 2 · Obstacle-Avoiding Rover & L298N Isolation', ar: 'المسار 2 · الروبوت وجسر المحركات L298N' },
  { id: 'esp32_mqtt', en: 'Track 3 · ESP32 3.3V Level-Shifted MQTT Node', ar: 'المسار 3 · عقدة ESP32 3.3V وبروتوكول MQTT' },
  { id: 'falaj', en: 'Track 4 · Smart Falaj & Precision Drip Controller', ar: 'المسار 4 · بوابة الفلج والري بالتنقيط' },
  { id: 'solar', en: 'Track 4 · Solar PV Dust-Wiper Robot', ar: 'المسار 4 · روبوت تنظيف الألواح الشمسية' },
  { id: 'hvac', en: 'Track 4 · Zero-Waste Classroom HVAC', ar: 'المسار 4 · التحكم الذكي بتكييف الفصل' },
  { id: 'wadi', en: 'Track 4 · Solar Wadi Flash-Flood Node (10 µA)', ar: 'المسار 4 · عقدة إنذار سيول الأودية (10 µA)' },
];

const STAGE_LABELS: Record<CohortStudentSummary['currentStage'], { en: string; ar: string }> = {
  predict: { en: '1. Predict', ar: '1. توقّع' },
  run: { en: '2. Run', ar: '2. شغّل' },
  investigate: { en: '3. Investigate', ar: '3. استكشف' },
  modify: { en: '4. Modify', ar: '4. عدّل' },
  make: { en: '5. Make', ar: '5. اصنع' },
  completed: { en: 'Completed', ar: 'مكتمل' },
};

const RUBRIC_CRITERIA = [
  { id: 'circuit', en: 'Circuit & Safety', ar: 'الدائرة والسلامة' },
  { id: 'code', en: 'C++ Control Logic', ar: 'منطق C++' },
  { id: 'testing', en: 'Empirical Testing', ar: 'الاختبار التجريبي' },
  { id: 'reflection', en: 'Engineering Reflection', ar: 'التأمل الهندسي' },
];

export const SupervisorDashboardView: React.FC<SupervisorDashboardViewProps> = ({
  lang,
  session,
  onSettingsChanged,
}) => {
  const [data, setData] = useState<SupervisorCohortPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [savingSettings, setSavingSettings] = useState(false);

  // Active Notebook Review Modal state
  const [reviewTarget, setReviewTarget] = useState<{
    student: CohortStudentSummary;
    notebook: NotebookEntry;
  } | null>(null);
  const [feedbackEn, setFeedbackEn] = useState('');
  const [feedbackAr, setFeedbackAr] = useState('');
  const [confirmedScores, setConfirmedScores] = useState<Record<string, 1 | 2 | 3 | 4>>({
    circuit: 3,
    code: 3,
    testing: 3,
    reflection: 3,
  });
  const [savingReview, setSavingReview] = useState(false);
  const [reviewMessage, setReviewMessage] = useState('');
  const [confirmResetUserId, setConfirmResetUserId] = useState<string | null>(null);
  const [resettingUserId, setResettingUserId] = useState<string | null>(null);
  const [resetNotice, setResetNotice] = useState('');

  const refresh = useCallback(async () => {
    const res = await fetchSupervisorCohort();
    if (!res.ok) {
      setError(res.error);
      setLoading(false);
      return;
    }
    setError('');
    setData(res.data);
    setLoading(false);
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh, session.cohortId]);

  useEffect(() => {
    if (!autoRefresh) return;
    const timer = window.setInterval(() => void refresh(), 12000);
    return () => window.clearInterval(timer);
  }, [autoRefresh, refresh]);

  const metrics = useMemo(() => {
    const students = data?.students ?? [];
    return {
      total: students.length,
      stuckPredict: students.filter((s) => s.stuckAtPredict).length,
      safetyAlertCount: students.reduce((sum, s) => sum + s.safetyAlerts.length, 0),
      tier3Count: students.filter((s) => s.mentorTier3Count > 0).length,
      realSiliconCount: students.filter((s) => s.verifiedHardwareModules.length > 0).length,
    };
  }, [data]);

  const handleUpdatePacing = async (patch: Partial<CohortSettings>) => {
    setSavingSettings(true);
    try {
      const res = await updateSupervisorSettings(patch);
      if (res.ok && data) {
        const nextData = {
          ...data,
          cohort: { ...data.cohort, settings: res.settings },
        };
        setData(nextData);
        onSettingsChanged?.(res.settings);
      }
    } finally {
      setSavingSettings(false);
    }
  };

  const openNotebookReview = (student: CohortStudentSummary, notebook: NotebookEntry) => {
    setReviewTarget({ student, notebook });
    setFeedbackEn(notebook.teacherReview?.feedbackEn ?? '');
    setFeedbackAr(notebook.teacherReview?.feedbackAr ?? '');
    setConfirmedScores(
      notebook.teacherReview?.confirmedScores ?? {
        circuit: notebook.rubricScores.circuit ?? 3,
        code: notebook.rubricScores.code ?? 3,
        testing: notebook.rubricScores.testing ?? 3,
        reflection: notebook.rubricScores.reflection ?? 3,
      },
    );
    setReviewMessage('');
  };

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewTarget) return;
    setSavingReview(true);
    setReviewMessage('');
    try {
      const res = await submitTeacherNotebookReview(
        reviewTarget.student.userId,
        reviewTarget.notebook.id,
        { feedbackEn, feedbackAr, confirmedScores },
      );
      if (!res.ok) {
        setReviewMessage(res.error);
        return;
      }
      await refresh();
      setReviewTarget(null);
    } finally {
      setSavingReview(false);
    }
  };

  const handleResetStudent = async (student: CohortStudentSummary) => {
    setResettingUserId(student.userId);
    setResetNotice('');
    try {
      const res = await resetCohortStudent(student.userId);
      if (!res.ok) {
        setError(res.error);
        return;
      }
      setConfirmResetUserId(null);
      await refresh();
      setResetNotice(
        lang === 'ar'
          ? `تمت إعادة ضبط تقدم الطالب ${student.displayName} بنجاح.`
          : `Reset progress for ${student.displayName}.`,
      );
      window.setTimeout(() => setResetNotice(''), 4000);
    } finally {
      setResettingUserId(null);
    }
  };

  const handleExportCsv = () => {
    if (!data) return;
    const csv = buildCohortGradebookCsv(data.cohort.joinCode, data.cohort.name.en, data.students);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `gradebook-${data.cohort.joinCode}-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const handleExportPdf = () => {
    if (!data) return;
    const win = window.open('', '_blank');
    if (!win) return;
    win.document.write(
      buildCohortGradebookHtml(data.cohort.joinCode, data.cohort.name, data.students, lang),
    );
    win.document.close();
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-10 space-y-8">
      {/* Header */}
      <section className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-6 border-b border-slate-200 dark:border-slate-800">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-amber-700 dark:text-amber-400">
            <span>{lang === 'ar' ? 'لوحة المعلم ومشرف المختبر' : 'Teacher & Lab Supervisor Console'}</span>
            <span aria-hidden="true">·</span>
            <span dir="ltr" className="font-mono px-2 py-0.5 rounded bg-amber-100 dark:bg-amber-950/60 border border-amber-300 dark:border-amber-800">
              {session.cohortCode}
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
            <BidiText text={t(data?.cohort.name ?? session.cohortName, lang)} lang={lang} plain />
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            {lang === 'ar'
              ? 'متابعة حية لمراحل PRIMM، وتنبيهات السلامة الكهربائية، والطلاب المتعثرين، ومراجعة دفاتر المختبر لحصص الـ 45 دقيقة.'
              : 'Live PRIMM pacing, electrical safety alerts, stuck-student detection, and rubric grading for 45-minute GCC lab sessions.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setAutoRefresh((v) => !v)}
            className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border text-xs font-semibold transition-colors ${
              autoRefresh
                ? 'border-teal-500 bg-teal-50 dark:bg-teal-950/40 text-teal-800 dark:text-teal-300'
                : 'border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300'
            }`}
          >
            <RefreshCw className={`w-3.5 h-3.5 ${autoRefresh ? 'animate-spin' : ''}`} aria-hidden="true" />
            <span>{autoRefresh ? (lang === 'ar' ? 'تحديث حي (12ث)' : 'Live Poll (12s)') : (lang === 'ar' ? 'تحديث يدوي' : 'Manual Poll')}</span>
          </button>
          <button
            type="button"
            onClick={handleExportCsv}
            disabled={!data}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-teal-600 text-xs font-semibold text-slate-800 dark:text-slate-100 disabled:opacity-50"
          >
            <Download className="w-3.5 h-3.5 text-teal-700 dark:text-teal-400" aria-hidden="true" />
            <span>{lang === 'ar' ? 'تصدير CSV' : 'Export CSV'}</span>
          </button>
          <button
            type="button"
            onClick={handleExportPdf}
            disabled={!data}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-slate-900 dark:bg-teal-500 text-white dark:text-slate-950 text-xs font-semibold hover:opacity-90 disabled:opacity-50"
          >
            <Printer className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{lang === 'ar' ? 'طباعة / PDF' : 'Print / PDF'}</span>
          </button>
        </div>
      </section>

      {error && (
        <div role="alert" className="rounded-xl border border-rose-300 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/40 p-4 text-sm text-rose-800 dark:text-rose-200">
          {error}
        </div>
      )}

      {/* KPI Strip */}
      <section className="grid grid-cols-2 lg:grid-cols-5 gap-3.5 tabular-nums">
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-1">
          <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
            <Users className="w-3.5 h-3.5 text-teal-600" aria-hidden="true" />
            <span>{lang === 'ar' ? 'طلاب الشعبة' : 'Cohort Students'}</span>
          </div>
          <p className="text-2xl font-bold text-slate-900 dark:text-white">{metrics.total}</p>
        </div>

        <div className="rounded-xl border border-amber-300/80 dark:border-amber-800 bg-amber-50/50 dark:bg-amber-950/20 p-4 space-y-1">
          <div className="flex items-center gap-1.5 text-xs text-amber-800 dark:text-amber-300">
            <Lock className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{lang === 'ar' ? 'متعثرون عند التوقّع (≥2)' : 'Stuck at Predict (≥2)'}</span>
          </div>
          <p className="text-2xl font-bold text-amber-900 dark:text-amber-200">{metrics.stuckPredict}</p>
        </div>

        <div className="rounded-xl border border-rose-300/80 dark:border-rose-800 bg-rose-50/50 dark:bg-rose-950/20 p-4 space-y-1">
          <div className="flex items-center gap-1.5 text-xs text-rose-800 dark:text-rose-300">
            <ShieldAlert className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{lang === 'ar' ? 'تنبيهات السلامة' : 'Safety Alerts'}</span>
          </div>
          <p className="text-2xl font-bold text-rose-900 dark:text-rose-200">{metrics.safetyAlertCount}</p>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-1">
          <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
            <Sparkles className="w-3.5 h-3.5 text-amber-500" aria-hidden="true" />
            <span>{lang === 'ar' ? 'تصعيد المرشد (Tier 3)' : 'Mentor Tier 3'}</span>
          </div>
          <p className="text-2xl font-bold text-slate-900 dark:text-white">{metrics.tier3Count}</p>
        </div>

        <div className="rounded-xl border border-emerald-300/80 dark:border-emerald-800 bg-emerald-50/50 dark:bg-emerald-950/20 p-4 space-y-1">
          <div className="flex items-center gap-1.5 text-xs text-emerald-800 dark:text-emerald-300">
            <Cpu className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{lang === 'ar' ? 'موثّق على العتاد' : 'Real Silicon Verified'}</span>
          </div>
          <p className="text-2xl font-bold text-emerald-900 dark:text-emerald-200">{metrics.realSiliconCount}</p>
        </div>
      </section>

      {/* Session Pacing Controls */}
      {data && (
        <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
          <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
            <Sliders className="w-4 h-4 text-teal-700 dark:text-teal-400" aria-hidden="true" />
            <span>{lang === 'ar' ? 'ضبط وتيرة الحصة المختبرية (45 دقيقة)' : '45-Minute Lab Session Pacing Controls'}</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
            <div className="space-y-1.5">
              <label htmlFor="pacing-module" className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                {lang === 'ar' ? 'الوحدة المختبرية المعيّنة للشعبة' : 'Assigned Lab Module'}
              </label>
              <select
                id="pacing-module"
                disabled={savingSettings}
                value={data.cohort.settings.assignedModule}
                onChange={(e) => void handleUpdatePacing({ assignedModule: e.target.value })}
                className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs sm:text-sm"
              >
                {ASSIGNABLE_MODULES.map((m) => (
                  <option key={m.id} value={m.id}>
                    {lang === 'ar' ? m.ar : m.en}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="pacing-project" className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                {lang === 'ar' ? 'مشروع الخليج التطبيقي المعيّن' : 'Assigned Gulf PBL Blueprint'}
              </label>
              <select
                id="pacing-project"
                disabled={savingSettings}
                value={data.cohort.settings.assignedProjectId ?? ''}
                onChange={(e) =>
                  void handleUpdatePacing({
                    assignedProjectId: e.target.value || null,
                  })
                }
                className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs sm:text-sm"
              >
                <option value="">{lang === 'ar' ? '— اختياري —' : '— None —'}</option>
                {GULF_PROJECTS.map((p) => (
                  <option key={p.id} value={p.id}>
                    L{p.level} · {t(p.title, lang)}
                  </option>
                ))}
              </select>
            </div>

            <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 px-3.5 py-2.5 flex items-center justify-between gap-3">
              <div className="space-y-0.5">
                <p className="text-xs font-bold text-slate-900 dark:text-white">
                  {lang === 'ar' ? 'صرامة بوابة التوقّع (Predict Gate)' : 'Strict Predict-Gate Mode'}
                </p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  {lang === 'ar'
                    ? 'إلزام 3/3 قبل فتح المحاكي'
                    : 'Require 3/3 before unlocking Run'}
                </p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={data.cohort.settings.strictPredictGate}
                disabled={savingSettings}
                onClick={() =>
                  void handleUpdatePacing({
                    strictPredictGate: !data.cohort.settings.strictPredictGate,
                  })
                }
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors shrink-0 ${
                  data.cohort.settings.strictPredictGate
                    ? 'bg-teal-600 dark:bg-teal-500'
                    : 'bg-slate-300 dark:bg-slate-700'
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                    data.cohort.settings.strictPredictGate
                      ? 'translate-x-6 rtl:-translate-x-6'
                      : 'translate-x-1 rtl:-translate-x-1'
                  }`}
                />
              </button>
            </div>
          </div>
        </section>
      )}

      {/* Live Cohort Matrix */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            {lang === 'ar' ? 'مصفوفة تقدم الطلاب والتنبيهات الحية' : 'Live Student Progress & Alert Matrix'}
          </h2>
          <button
            type="button"
            onClick={() => void refresh()}
            className="text-xs font-semibold text-teal-700 dark:text-teal-400 hover:underline"
          >
            {lang === 'ar' ? 'تحديث الآن' : 'Refresh now'}
          </button>
        </div>

        {resetNotice && (
          <div
            role="status"
            className="mx-5 mt-4 rounded-lg border border-emerald-300 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/40 px-3.5 py-2 text-xs font-medium text-emerald-900 dark:text-emerald-200"
          >
            {resetNotice}
          </div>
        )}

        {loading ? (
          <div className="p-8 text-center text-sm text-slate-500">
            {lang === 'ar' ? 'جارٍ تحميل بيانات الشعبة...' : 'Loading cohort matrix...'}
          </div>
        ) : !data || data.students.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500">
            {lang === 'ar'
              ? `لا يوجد طلاب في الشعبة بعد. شارك الرمز ${session.cohortCode} مع طلابك.`
              : `No students joined yet. Share join code ${session.cohortCode} with your class.`}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-start border-collapse text-xs sm:text-sm">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300">
                  <th className="py-3 px-4 text-start font-semibold">{lang === 'ar' ? 'الطالب' : 'Student'}</th>
                  <th className="py-3 px-3 text-start font-semibold">{lang === 'ar' ? 'مرحلة PRIMM' : 'PRIMM Stage'}</th>
                  <th className="py-3 px-3 text-start font-semibold">{lang === 'ar' ? 'التوقّع والتعثر' : 'Predict / Stuck'}</th>
                  <th className="py-3 px-3 text-start font-semibold">{lang === 'ar' ? 'تنبيهات السلامة' : 'Electrical Safety'}</th>
                  <th className="py-3 px-3 text-start font-semibold">{lang === 'ar' ? 'تصعيد T3' : 'Mentor T3'}</th>
                  <th className="py-3 px-3 text-start font-semibold">{lang === 'ar' ? 'XP / العتاد' : 'XP / Silicon'}</th>
                  <th className="py-3 px-4 text-start font-semibold">{lang === 'ar' ? 'دفاتر المختبر' : 'Lab Notebooks'}</th>
                  <th className="py-3 px-4 text-start font-semibold">{lang === 'ar' ? 'إجراءات' : 'Actions'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {data.students.map((st) => (
                  <tr key={st.userId} className="hover:bg-slate-50/70 dark:hover:bg-slate-950/60">
                    <td className="py-3.5 px-4 font-semibold text-slate-900 dark:text-white whitespace-nowrap">
                      {st.displayName}
                    </td>
                    <td className="py-3.5 px-3 whitespace-nowrap">
                      <span
                        className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold ${
                          st.currentStage === 'completed'
                            ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300'
                            : st.currentStage === 'predict'
                            ? 'bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300'
                            : 'bg-teal-100 dark:bg-teal-950/60 text-teal-800 dark:text-teal-300'
                        }`}
                      >
                        {t(STAGE_LABELS[st.currentStage], lang)}
                      </span>
                    </td>
                    <td className="py-3.5 px-3">
                      <div className="space-y-1">
                        <span dir="ltr" className="font-mono text-xs text-slate-700 dark:text-slate-300">
                          {st.predictScore}/3 ({st.predictAttempts} {lang === 'ar' ? 'محاولة' : 'tries'})
                        </span>
                        {st.stuckAtPredict && (
                          <div className="inline-flex items-center gap-1 text-[11px] font-bold text-amber-800 dark:text-amber-300 bg-amber-100 dark:bg-amber-950/60 px-2 py-0.5 rounded">
                            <AlertTriangle className="w-3 h-3 shrink-0" aria-hidden="true" />
                            <span>{lang === 'ar' ? 'متعثر عند التوقّع' : 'Stuck ≥2 fails'}</span>
                          </div>
                        )}
                      </div>
                    </td>
                    <td className="py-3.5 px-3 max-w-[240px]">
                      {st.safetyAlerts.length === 0 ? (
                        <span className="text-xs text-emerald-700 dark:text-emerald-400">
                          {lang === 'ar' ? 'آمن' : 'Clear'}
                        </span>
                      ) : (
                        <div className="space-y-1">
                          {st.safetyAlerts.slice(0, 2).map((al) => (
                            <div
                              key={al.id}
                              className="text-[11px] text-rose-800 dark:text-rose-200 bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-900 rounded px-2 py-1"
                            >
                              <span dir="ltr" className="font-mono font-bold me-1">
                                [{al.ruleTag}]
                              </span>
                              <BidiText text={t(al.summary, lang)} lang={lang} />
                            </div>
                          ))}
                        </div>
                      )}
                    </td>
                    <td className="py-3.5 px-3 font-mono tabular-nums">
                      {st.mentorTier3Count > 0 ? (
                        <span className="px-2 py-0.5 rounded bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 font-bold text-xs">
                          T3 ×{st.mentorTier3Count}
                        </span>
                      ) : (
                        <span className="text-slate-400">0</span>
                      )}
                    </td>
                    <td className="py-3.5 px-3 whitespace-nowrap tabular-nums">
                      <div className="space-y-1">
                        <span dir="ltr" className="font-mono font-semibold text-slate-900 dark:text-white">
                          {st.xp} XP
                        </span>
                        {st.verifiedHardwareModules.length > 0 && (
                          <div className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-400 inline-flex items-center gap-1">
                            <CheckCircle2 className="w-3 h-3" aria-hidden="true" />
                            <span>{lang === 'ar' ? 'عتاد حقيقي' : 'Real Silicon'}</span>
                          </div>
                        )}
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      {st.notebooks.length === 0 ? (
                        <span className="text-xs text-slate-400">—</span>
                      ) : (
                        <div className="flex flex-col gap-1.5">
                          {st.notebooks.slice(0, 2).map((nb) => (
                            <button
                              key={nb.id}
                              type="button"
                              onClick={() => openNotebookReview(st, nb)}
                              className="inline-flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:border-teal-600 text-start text-xs transition-colors"
                            >
                              <span className="truncate max-w-[170px] font-medium text-slate-800 dark:text-slate-200">
                                {nb.title}
                              </span>
                              <span
                                dir="ltr"
                                className={`font-mono font-bold shrink-0 ${
                                  nb.teacherReview
                                    ? 'text-emerald-700 dark:text-emerald-400'
                                    : 'text-amber-700 dark:text-amber-400'
                                }`}
                              >
                                {nb.teacherReview
                                  ? `${nb.teacherReview.confirmedTotal}/${nb.maxScore} ✓`
                                  : `${nb.totalScore}/${nb.maxScore}`}
                              </span>
                            </button>
                          ))}
                        </div>
                      )}
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      {confirmResetUserId === st.userId ? (
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            disabled={resettingUserId === st.userId}
                            onClick={() => void handleResetStudent(st)}
                            className="px-2.5 py-1 rounded bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold disabled:opacity-60"
                          >
                            {lang === 'ar' ? 'تأكيد' : 'Confirm'}
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmResetUserId(null)}
                            className="px-2 py-1 rounded border border-slate-300 dark:border-slate-700 text-xs text-slate-600 dark:text-slate-300"
                          >
                            {lang === 'ar' ? 'إلغاء' : 'Cancel'}
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmResetUserId(st.userId)}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 hover:border-rose-500 text-slate-700 dark:text-slate-200 hover:text-rose-700 dark:hover:text-rose-300 text-xs font-semibold transition-colors"
                        >
                          <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>{lang === 'ar' ? 'إعادة ضبط الطالب' : 'Reset Student'}</span>
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Lab Notebook Review & Rubric Grading Modal */}
      {reviewTarget && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="notebook-review-title"
          className="fixed inset-0 z-50 bg-slate-950/65 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div className="w-full max-w-2xl max-h-[90vh] flex flex-col rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xl overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-start justify-between gap-3">
              <div className="space-y-1">
                <p className="text-xs font-semibold text-teal-700 dark:text-teal-400 inline-flex items-center gap-1.5">
                  <BookOpenCheck className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>
                    {reviewTarget.student.displayName} · {reviewTarget.notebook.lessonId}
                  </span>
                </p>
                <h3
                  id="notebook-review-title"
                  className="text-lg font-bold text-slate-900 dark:text-white"
                >
                  {reviewTarget.notebook.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setReviewTarget(null)}
                aria-label={lang === 'ar' ? 'إغلاق' : 'Close'}
                className="p-2 rounded-md text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            <form onSubmit={handleSubmitReview} className="flex-1 overflow-y-auto p-5 space-y-5">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-3 space-y-1">
                  <p className="font-bold text-slate-600 dark:text-slate-400">
                    {lang === 'ar' ? 'الفرضية' : 'Hypothesis'}
                  </p>
                  <p className="text-slate-800 dark:text-slate-200 leading-relaxed">
                    {reviewTarget.notebook.hypothesis}
                  </p>
                </div>
                <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-3 space-y-1">
                  <p className="font-bold text-slate-600 dark:text-slate-400">
                    {lang === 'ar' ? 'القياسات والملاحظات' : 'Observations'}
                  </p>
                  <p className="text-slate-800 dark:text-slate-200 leading-relaxed">
                    {reviewTarget.notebook.observations}
                  </p>
                </div>
                <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-3 space-y-1">
                  <p className="font-bold text-slate-600 dark:text-slate-400">
                    {lang === 'ar' ? 'التأمل الهندسي' : 'Reflection'}
                  </p>
                  <p className="text-slate-800 dark:text-slate-200 leading-relaxed">
                    {reviewTarget.notebook.reflection}
                  </p>
                </div>
              </div>

              <div className="space-y-2.5">
                <p className="text-xs font-bold text-slate-900 dark:text-white">
                  {lang === 'ar'
                    ? 'اعتماد أو تعديل درجات سلم التقييم (1–4)'
                    : 'Confirm or Adjust 4-Criterion Rubric Scores (1–4)'}
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {RUBRIC_CRITERIA.map((c) => (
                    <div
                      key={c.id}
                      className="rounded-lg border border-slate-200 dark:border-slate-800 p-3 flex items-center justify-between gap-2"
                    >
                      <div>
                        <p className="text-xs font-semibold text-slate-900 dark:text-white">
                          {lang === 'ar' ? c.ar : c.en}
                        </p>
                        <p className="text-[11px] text-slate-500">
                          {lang === 'ar' ? 'تقييم الطالب:' : 'Self:'}{' '}
                          <span dir="ltr" className="font-mono">
                            {reviewTarget.notebook.rubricScores[c.id] ?? 3}/4
                          </span>
                        </p>
                      </div>
                      <div className="flex items-center gap-1" dir="ltr">
                        {([1, 2, 3, 4] as const).map((n) => (
                          <button
                            key={n}
                            type="button"
                            onClick={() =>
                              setConfirmedScores((prev) => ({ ...prev, [c.id]: n }))
                            }
                            className={`w-7 h-7 rounded font-mono text-xs font-bold border transition-colors ${
                              confirmedScores[c.id] === n
                                ? 'border-teal-600 bg-teal-600 text-white'
                                : 'border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                            }`}
                          >
                            {n}
                          </button>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label htmlFor="fb-en" className="block text-xs font-semibold text-slate-800 dark:text-slate-200">
                    Mentor Feedback (English)
                  </label>
                  <textarea
                    id="fb-en"
                    dir="ltr"
                    rows={3}
                    value={feedbackEn}
                    onChange={(e) => setFeedbackEn(e.target.value)}
                    placeholder="Highlight strong measurements and suggest next safety/code step..."
                    className="w-full p-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs"
                  />
                </div>
                <div className="space-y-1">
                  <label htmlFor="fb-ar" className="block text-xs font-semibold text-slate-800 dark:text-slate-200">
                    ملاحظات المشرف (بالعربية)
                  </label>
                  <textarea
                    id="fb-ar"
                    dir="rtl"
                    rows={3}
                    value={feedbackAr}
                    onChange={(e) => setFeedbackAr(e.target.value)}
                    placeholder="أشِد بدقة القياسات واقترح الخطوة الهندسية التالية..."
                    className="w-full p-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs"
                  />
                </div>
              </div>

              {reviewMessage && (
                <p role="alert" className="text-xs text-rose-700 dark:text-rose-300">
                  {reviewMessage}
                </p>
              )}

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setReviewTarget(null)}
                  className="px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold"
                >
                  {lang === 'ar' ? 'إلغاء' : 'Cancel'}
                </button>
                <button
                  type="submit"
                  disabled={savingReview}
                  className="px-4 py-2 rounded-lg bg-teal-700 hover:bg-teal-800 dark:bg-teal-500 dark:text-slate-950 text-white text-xs font-bold disabled:opacity-60"
                >
                  {lang === 'ar' ? 'اعتماد الدرجة وحفظ الملاحظات' : 'Confirm Grade & Save Feedback'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
