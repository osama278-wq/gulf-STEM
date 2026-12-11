import React, { useState } from 'react';
import {
  Check,
  Copy,
  GraduationCap,
  KeyRound,
  LogOut,
  RefreshCw,
  ShieldCheck,
  Users,
  X,
} from 'lucide-react';
import {
  joinAsStudent,
  loginAsTeacher,
  loginWithMagicToken,
} from '../lib/studioClient';
import { t } from '../lib/i18n';
import type { AuthSession, CohortSettings, Language, StudioState } from '../types';
import { BidiText } from './BidiText';

interface ClassroomAuthModalProps {
  lang: Language;
  open: boolean;
  session: AuthSession | null;
  hasGuestToSync: boolean;
  syncingGuest: boolean;
  onClose: () => void;
  onAuthenticated: (payload: {
    session: AuthSession;
    state: StudioState;
    cohortSettings: CohortSettings;
  }) => void;
  onSyncGuest: () => Promise<void>;
  onSignOut: () => void;
}

type AuthTab = 'student' | 'token' | 'teacher';

export const ClassroomAuthModal: React.FC<ClassroomAuthModalProps> = ({
  lang,
  open,
  session,
  hasGuestToSync,
  syncingGuest,
  onClose,
  onAuthenticated,
  onSyncGuest,
  onSignOut,
}) => {
  const [tab, setTab] = useState<AuthTab>('student');
  const [studentName, setStudentName] = useState('');
  const [joinCode, setJoinCode] = useState('OMAN-STEM-11A');
  const [magicToken, setMagicToken] = useState('');
  const [teacherName, setTeacherName] = useState('Eng. Osama Al-Sharif');
  const [teacherCode, setTeacherCode] = useState('ENG-OSAMA-2026');
  const [createNewCohort, setCreateNewCohort] = useState(false);
  const [newCohortCode, setNewCohortCode] = useState('');
  const [newCohortNameEn, setNewCohortNameEn] = useState('');
  const [newCohortNameAr, setNewCohortNameAr] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [copiedToken, setCopiedToken] = useState(false);

  if (!open) return null;

  const handleStudentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const res = await joinAsStudent(studentName, joinCode);
      if (!res.ok) {
        setError(res.error);
        return;
      }
      onAuthenticated({
        session: res.session,
        state: res.state,
        cohortSettings: res.cohortSettings,
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleTokenSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const res = await loginWithMagicToken(magicToken);
      if (!res.ok) {
        setError(res.error);
        return;
      }
      onAuthenticated({
        session: res.session,
        state: res.state,
        cohortSettings: res.cohortSettings,
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleTeacherSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const res = await loginAsTeacher({
        displayName: teacherName,
        accessCode: teacherCode,
        joinCode: createNewCohort ? newCohortCode : joinCode,
        createCohort: createNewCohort,
        cohortNameEn: newCohortNameEn,
        cohortNameAr: newCohortNameAr,
      });
      if (!res.ok) {
        setError(res.error);
        return;
      }
      onAuthenticated({
        session: res.session,
        state: res.state,
        cohortSettings: res.cohortSettings,
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleCopyToken = async () => {
    if (!session) return;
    try {
      await navigator.clipboard.writeText(session.token);
      setCopiedToken(true);
      window.setTimeout(() => setCopiedToken(false), 1800);
    } catch {
      setCopiedToken(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="classroom-auth-title"
      className="fixed inset-0 z-50 bg-slate-950/65 backdrop-blur-xs flex items-center justify-center p-4"
    >
      <div className="w-full max-w-lg rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-start justify-between gap-3">
          <div className="space-y-1">
            <p className="text-xs font-semibold text-teal-700 dark:text-teal-400">
              {lang === 'ar'
                ? 'حسابات الصفوف والمختبرات · بدون كلمات مرور معقدة'
                : 'Classroom & Lab Cohort Accounts · Zero-Friction Sign-In'}
            </p>
            <h2
              id="classroom-auth-title"
              className="text-lg font-bold text-slate-900 dark:text-white"
            >
              {session
                ? lang === 'ar'
                  ? 'حساب الصف النشط'
                  : 'Active Class Account'
                : lang === 'ar'
                ? 'الانضمام إلى صف أو تسجيل دخول المشرف'
                : 'Join a Class or Sign In as Supervisor'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={lang === 'ar' ? 'إغلاق' : 'Close'}
            className="p-2 rounded-md text-slate-500 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          {session ? (
            <div className="space-y-4">
              <div className="rounded-xl border border-teal-200 dark:border-teal-900 bg-teal-50/60 dark:bg-teal-950/30 p-4 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-teal-800 dark:text-teal-300">
                    {session.role === 'teacher' ? (
                      <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                    ) : (
                      <GraduationCap className="w-4 h-4" aria-hidden="true" />
                    )}
                    {session.role === 'teacher'
                      ? lang === 'ar'
                        ? 'معلم / مشرف مختبر'
                        : 'Teacher / Lab Supervisor'
                      : lang === 'ar'
                      ? 'طالب في المختبر'
                      : 'Lab Student'}
                  </span>
                  <span
                    dir="ltr"
                    className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-white dark:bg-slate-900 border border-teal-300 dark:border-teal-800 text-teal-800 dark:text-teal-300"
                  >
                    {session.cohortCode}
                  </span>
                </div>
                <p className="text-base font-bold text-slate-900 dark:text-white">
                  {session.displayName}
                </p>
                <p className="text-xs text-slate-600 dark:text-slate-300">
                  <BidiText text={t(session.cohortName, lang)} lang={lang} />
                </p>

                <div className="pt-2 border-t border-teal-200/70 dark:border-teal-900/70 flex items-center justify-between gap-2 text-xs">
                  <span className="text-slate-600 dark:text-slate-400">
                    {lang === 'ar' ? 'رمز الدخول السريع:' : 'Magic Token:'}
                  </span>
                  <button
                    type="button"
                    onClick={() => void handleCopyToken()}
                    dir="ltr"
                    className="inline-flex items-center gap-1.5 font-mono text-[11px] px-2 py-1 rounded bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-200 hover:border-teal-500"
                  >
                    <span>{session.token.slice(0, 18)}…</span>
                    {copiedToken ? (
                      <Check className="w-3.5 h-3.5 text-emerald-600" aria-hidden="true" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                    )}
                  </button>
                </div>
              </div>

              {hasGuestToSync && (
                <div className="rounded-xl border border-amber-300 dark:border-amber-800 bg-amber-50/70 dark:bg-amber-950/30 p-4 space-y-2.5">
                  <p className="text-xs font-semibold text-amber-950 dark:text-amber-200">
                    {lang === 'ar'
                      ? 'لديك تقدم محفوظ محلياً في وضع الضيف. يمكنك دمجه بنقرة واحدة في حساب الصف.'
                      : 'You have offline Guest Mode progress on this browser. Merge it into your class account with one click.'}
                  </p>
                  <button
                    type="button"
                    disabled={syncingGuest}
                    onClick={() => void onSyncGuest()}
                    className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold disabled:opacity-60"
                  >
                    <RefreshCw
                      className={`w-3.5 h-3.5 ${syncingGuest ? 'animate-spin' : ''}`}
                      aria-hidden="true"
                    />
                    <span>
                      {lang === 'ar'
                        ? 'مزامنة تقدم الضيف إلى حساب الصف'
                        : 'Sync Guest Progress to Class Account'}
                    </span>
                  </button>
                </div>
              )}

              <div className="flex items-center justify-between gap-2 pt-2">
                <button
                  type="button"
                  onClick={onSignOut}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-rose-300 dark:border-rose-800 text-rose-700 dark:text-rose-300 hover:bg-rose-50 dark:hover:bg-rose-950/40 text-xs font-semibold"
                >
                  <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{lang === 'ar' ? 'تسجيل الخروج (وضع الضيف)' : 'Sign Out (Guest Mode)'}</span>
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 rounded-lg bg-teal-700 hover:bg-teal-800 dark:bg-teal-500 dark:hover:bg-teal-400 text-white dark:text-slate-950 text-xs font-semibold"
                >
                  {lang === 'ar' ? 'متابعة العمل' : 'Continue Lab'}
                </button>
              </div>
            </div>
          ) : (
            <>
              <div
                role="tablist"
                aria-label={lang === 'ar' ? 'نوع تسجيل الدخول' : 'Sign-in method'}
                className="grid grid-cols-3 gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800"
              >
                {(
                  [
                    { id: 'student', icon: Users, en: 'Student Join', ar: 'انضمام طالب' },
                    { id: 'token', icon: KeyRound, en: 'Magic Token', ar: 'رمز سريع' },
                    { id: 'teacher', icon: ShieldCheck, en: 'Supervisor', ar: 'مشرف / معلم' },
                  ] as const
                ).map(({ id, icon: Icon, en, ar }) => (
                  <button
                    key={id}
                    type="button"
                    role="tab"
                    aria-selected={tab === id}
                    onClick={() => {
                      setTab(id);
                      setError('');
                    }}
                    className={`inline-flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-md text-xs font-semibold transition-colors ${
                      tab === id
                        ? 'bg-white dark:bg-slate-800 text-teal-700 dark:text-teal-300 shadow-xs'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>{lang === 'ar' ? ar : en}</span>
                  </button>
                ))}
              </div>

              {tab === 'student' && (
                <form onSubmit={handleStudentSubmit} className="space-y-3.5">
                  <div className="space-y-1">
                    <label
                      htmlFor="stu-name"
                      className="block text-xs font-semibold text-slate-800 dark:text-slate-200"
                    >
                      {lang === 'ar' ? 'اسم الطالب الكامل' : 'Student Full Name'}
                    </label>
                    <input
                      id="stu-name"
                      type="text"
                      required
                      value={studentName}
                      onChange={(e) => setStudentName(e.target.value)}
                      placeholder={lang === 'ar' ? 'مثال: أحمد الهنائي' : 'e.g., Ahmed Al-Hinai'}
                      className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm"
                    />
                  </div>
                  <div className="space-y-1">
                    <label
                      htmlFor="stu-code"
                      className="block text-xs font-semibold text-slate-800 dark:text-slate-200"
                    >
                      {lang === 'ar' ? 'رمز الصف (Class Join Code)' : 'Class Join Code'}
                    </label>
                    <input
                      id="stu-code"
                      type="text"
                      dir="ltr"
                      required
                      value={joinCode}
                      onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
                      placeholder="OMAN-STEM-11A"
                      className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 font-mono text-sm text-start"
                    />
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      <BidiText
                        lang={lang}
                        text={
                          lang === 'ar'
                            ? 'الصف التجريبي الجاهز: OMAN-STEM-11A — لا يتطلب كلمة مرور.'
                            : 'Demo classroom ready: OMAN-STEM-11A — no password required.'
                        }
                      />
                    </p>
                  </div>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full py-2.5 rounded-lg bg-teal-700 hover:bg-teal-800 dark:bg-teal-500 dark:hover:bg-teal-400 text-white dark:text-slate-950 text-sm font-semibold disabled:opacity-60"
                  >
                    {lang === 'ar' ? 'دخول المختبر وحفظ التقدم' : 'Join Class & Save Progress'}
                  </button>
                </form>
              )}

              {tab === 'token' && (
                <form onSubmit={handleTokenSubmit} className="space-y-3.5">
                  <div className="space-y-1">
                    <label
                      htmlFor="magic-token"
                      className="block text-xs font-semibold text-slate-800 dark:text-slate-200"
                    >
                      {lang === 'ar' ? 'رمز الدخول السريع (Magic Token)' : 'Personal Magic Token'}
                    </label>
                    <input
                      id="magic-token"
                      type="text"
                      dir="ltr"
                      required
                      value={magicToken}
                      onChange={(e) => setMagicToken(e.target.value)}
                      placeholder="stu_..."
                      className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 font-mono text-sm text-start"
                    />
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      {lang === 'ar'
                        ? 'استخدم الرمز لاستئناف دفاتر المختبر من أي حاسوب مدرسي آخر.'
                        : 'Resume your exact PRIMM progress and Lab Notebooks from any school lab PC.'}
                    </p>
                  </div>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full py-2.5 rounded-lg bg-teal-700 hover:bg-teal-800 dark:bg-teal-500 dark:hover:bg-teal-400 text-white dark:text-slate-950 text-sm font-semibold disabled:opacity-60"
                  >
                    {lang === 'ar' ? 'استئناف الجلسة' : 'Resume Session'}
                  </button>
                </form>
              )}

              {tab === 'teacher' && (
                <form onSubmit={handleTeacherSubmit} className="space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label
                        htmlFor="tch-name"
                        className="block text-xs font-semibold text-slate-800 dark:text-slate-200"
                      >
                        {lang === 'ar' ? 'اسم المشرف / المعلم' : 'Supervisor Name'}
                      </label>
                      <input
                        id="tch-name"
                        type="text"
                        required
                        value={teacherName}
                        onChange={(e) => setTeacherName(e.target.value)}
                        className="w-full h-9 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm"
                      />
                    </div>
                    <div className="space-y-1">
                      <label
                        htmlFor="tch-access"
                        className="block text-xs font-semibold text-slate-800 dark:text-slate-200"
                      >
                        {lang === 'ar' ? 'رمز وصول المشرف' : 'Supervisor Access Code'}
                      </label>
                      <input
                        id="tch-access"
                        type="password"
                        dir="ltr"
                        required
                        value={teacherCode}
                        onChange={(e) => setTeacherCode(e.target.value)}
                        className="w-full h-9 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 font-mono text-sm text-start"
                      />
                    </div>
                  </div>

                  <label className="flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300 cursor-pointer pt-1">
                    <input
                      type="checkbox"
                      checked={createNewCohort}
                      onChange={(e) => setCreateNewCohort(e.target.checked)}
                      className="accent-teal-600"
                    />
                    <span>
                      {lang === 'ar'
                        ? 'إنشاء شعبة صفية جديدة بدلاً من الانضمام لشعبة قائمة'
                        : 'Create a new classroom cohort instead of opening an existing one'}
                    </span>
                  </label>

                  {createNewCohort ? (
                    <div className="space-y-2.5">
                      <input
                        type="text"
                        dir="ltr"
                        value={newCohortCode}
                        onChange={(e) => setNewCohortCode(e.target.value.toUpperCase())}
                        placeholder="Optional code e.g. MUSCAT-12B"
                        className="w-full h-9 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 font-mono text-xs text-start"
                      />
                      <input
                        type="text"
                        required
                        value={newCohortNameEn}
                        onChange={(e) => setNewCohortNameEn(e.target.value)}
                        placeholder="Cohort Title (English), e.g., Grade 12 IoT Lab"
                        className="w-full h-9 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs"
                      />
                      <input
                        type="text"
                        value={newCohortNameAr}
                        onChange={(e) => setNewCohortNameAr(e.target.value)}
                        placeholder="اسم الشعبة بالعربية (اختياري)"
                        className="w-full h-9 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs"
                      />
                    </div>
                  ) : (
                    <div className="space-y-1">
                      <label
                        htmlFor="tch-cohort"
                        className="block text-xs font-semibold text-slate-800 dark:text-slate-200"
                      >
                        {lang === 'ar' ? 'رمز الشعبة الصفية' : 'Cohort Join Code'}
                      </label>
                      <input
                        id="tch-cohort"
                        type="text"
                        dir="ltr"
                        required
                        value={joinCode}
                        onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
                        className="w-full h-9 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 font-mono text-sm text-start"
                      />
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full py-2.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 text-sm font-bold disabled:opacity-60"
                  >
                    {lang === 'ar'
                      ? 'فتح لوحة المعلم والمشرف'
                      : 'Sign In & Open Supervisor View'}
                  </button>
                </form>
              )}

              {error && (
                <p
                  role="alert"
                  className="text-xs text-rose-700 dark:text-rose-300 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 rounded-lg px-3 py-2"
                >
                  {error}
                </p>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};
