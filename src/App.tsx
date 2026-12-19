import { useCallback, useEffect, useRef, useState } from 'react';
import { AiMentorDrawer } from './components/AiMentorDrawer';
import { BrandMark } from './components/BrandMark';
import { ClassroomAuthModal } from './components/ClassroomAuthModal';
import { GulfProjectsView } from './components/GulfProjectsView';
import { HomeMentorView } from './components/HomeMentorView';
import { InteractiveLabView } from './components/InteractiveLabView';
import { LearningTracksView } from './components/LearningTracksView';
import { MentorCvPortfolioView } from './components/MentorCvPortfolioView';
import { ReferenceDrawer, ReferencePageView } from './components/ReferenceView';
import { SupervisorDashboardView } from './components/SupervisorDashboardView';
import { TopHeader } from './components/TopHeader';
import { createInitialStudioState } from './data/seedState';
import type { LabModuleId, TrackNumber } from './lib/diagnosticQuiz';
import { t, UI_STRINGS } from './lib/i18n';
import {
  createFreshGuestState,
  hasUnsyncedGuestProgress,
  loadStudioState,
  performOp,
  readGuestBackupState,
  resetGuestState,
  syncGuestProgressToAccount,
  writeAuthSession,
  type StudioMode,
} from './lib/studioClient';
import {
  applyAddNotebook,
  applyDeleteNotebook,
  applyMarkWiringPassed,
  applyModify,
  applyPredict,
  applyRecordMentorEscalation,
  applyRecordSafetyAlert,
  applyStage,
  applyToggleBookmark,
  applyToggleSecurity,
  applyTrackPrimmStage,
  applyVerifyHardwareSilicon,
  type ReducerResult,
} from './lib/studioReducer';
import type {
  AuthSession,
  BilingualText,
  CohortSettings,
  EncyclopediaRuleTag,
  Language,
  MentorContext,
  ModifyValidationResult,
  NavSection,
  StudioState,
  Theme,
} from './types';

export default function App() {
  const [lang, setLang] = useState<Language>('en');
  const [theme, setTheme] = useState<Theme>('light');
  const [activeNav, setActiveNav] = useState<NavSection>('home');
  const [selectedTrack, setSelectedTrack] = useState<TrackNumber>(1);
  const [activeLabModule, setActiveLabModule] = useState<LabModuleId>('lamp');
  const [referenceDrawerOpen, setReferenceDrawerOpen] = useState(false);
  const [mentorContext, setMentorContext] = useState<MentorContext | null>(null);

  const [studioState, setStudioState] = useState<StudioState>(() =>
    createFreshGuestState(),
  );
  const [mode, setMode] = useState<StudioMode>('guest');
  const [session, setSession] = useState<AuthSession | null>(null);
  const [cohortSettings, setCohortSettings] = useState<CohortSettings | null>(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [syncingGuest, setSyncingGuest] = useState(false);
  const [guestSyncNotice, setGuestSyncNotice] = useState('');
  const [confirmGuestReset, setConfirmGuestReset] = useState(false);
  const [loading, setLoading] = useState(true);
  const stateRef = useRef(studioState);
  stateRef.current = studioState;
  const modeRef = useRef(mode);
  modeRef.current = mode;

  const guestBackup = readGuestBackupState();
  const hasGuestToSync = Boolean(session && hasUnsyncedGuestProgress(guestBackup));

  // Sync HTML dir/lang attributes for seamless RTL/LTR switching
  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  }, [lang]);

  // Sync HTML .dark class for Tailwind v4 @custom-variant dark
  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
  }, [theme]);

  // Load persisted studio state: Express SQLite backend first, browser guest storage as fallback
  useEffect(() => {
    let alive = true;
    void loadStudioState().then(({ state, mode: m, session: s, cohortSettings: cs }) => {
      if (!alive) return;
      setStudioState(state);
      setMode(m);
      setSession(s);
      setCohortSettings(cs);
      setLoading(false);
    });
    return () => {
      alive = false;
    };
  }, []);

  const run = useCallback(
    async <T extends object>(
      request: { url: string; method?: string; body?: unknown },
      local: (s: StudioState) => ReducerResult<T>,
    ) => {
      const outcome = await performOp<T>(modeRef.current, stateRef.current, request, local);
      setMode(outcome.mode);
      if (outcome.ok) setStudioState(outcome.state);
      return outcome;
    },
    [],
  );

  const handleSubmitPredict = async (answers: Record<string, string>) => {
    await run({ url: '/api/primm/predict', body: { answers } }, (s) =>
      applyPredict(s, answers, {
        strictPredictGate: Boolean(cohortSettings?.strictPredictGate),
      }),
    );
  };

  const handleMarkStage = async (
    stage: 'run' | 'investigate',
    opts?: { hotspotId?: string; complete?: boolean },
  ) => {
    const body = { stage, ...opts };
    await run({ url: '/api/primm/stage', body }, (s) => applyStage(s, body));
  };

  const handleVerifyModify = async (
    code: string,
    usedSolutionShortcut = false,
  ): Promise<ModifyValidationResult | null> => {
    const out = await run(
      { url: '/api/primm/modify', body: { code, usedSolutionShortcut } },
      (s) => applyModify(s, code, { usedSolutionShortcut }),
    );
    return out.ok ? out.validation : null;
  };

  const handleTrackPrimmStage = useCallback(
    async (payload: {
      track: 'rover' | 'esp32';
      stage: 'predict' | 'modify' | 'make';
      score?: number;
      usedSolutionShortcut?: boolean;
    }) => {
      await run({ url: '/api/primm/track', body: payload }, (s) =>
        applyTrackPrimmStage(s, payload),
      );
    },
    [run],
  );

  const handleMentorTier3Opened = useCallback(() => {
    setStudioState((prev) => {
      const res = applyRecordMentorEscalation(prev, 3);
      return res.ok ? res.state : prev;
    });
  }, []);

  const handleSaveNotebook = async (payload: {
    lessonId: string;
    title: string;
    hypothesis: string;
    observations: string;
    reflection: string;
    rubricScores: Record<string, 1 | 2 | 3 | 4>;
  }): Promise<boolean> => {
    const out = await run({ url: '/api/notebooks', body: payload }, (s) =>
      applyAddNotebook(s, payload),
    );
    return out.ok;
  };

  const handleDeleteNotebook = async (id: string) => {
    await run({ url: `/api/notebooks/${encodeURIComponent(id)}`, method: 'DELETE' }, (s) =>
      applyDeleteNotebook(s, id),
    );
  };

  const handleToggleBookmark = async (projectId: string) => {
    await run({ url: `/api/projects/${encodeURIComponent(projectId)}/bookmark` }, (s) =>
      applyToggleBookmark(s, projectId),
    );
  };

  const handleToggleSecurityItem = async (itemId: string) => {
    await run({ url: '/api/security-checklist', body: { itemId } }, (s) =>
      applyToggleSecurity(s, itemId),
    );
  };

  const handleResetLesson = async () => {
    if (!session) {
      const fresh = resetGuestState();
      setStudioState(fresh);
      return;
    }
    await run({ url: '/api/reset' }, () => ({ ok: true, state: createInitialStudioState() }));
  };

  const handleResetGuestProgress = () => {
    const fresh = resetGuestState();
    setStudioState(fresh);
    setConfirmGuestReset(false);
    setGuestSyncNotice(
      lang === 'ar'
        ? 'تمت إعادة ضبط تقدم وضع الضيف في هذا المتصفح.'
        : 'Guest demo progress has been reset in this browser.',
    );
    window.setTimeout(() => setGuestSyncNotice(''), 3500);
  };

  const handleRecordSafetyAlert = useCallback(
    async (ruleTag: EncyclopediaRuleTag, labModule: string, summary: BilingualText) => {
      await run(
        { url: '/api/telemetry/safety-alert', body: { ruleTag, labModule, summary } },
        (s) => applyRecordSafetyAlert(s, { ruleTag, labModule, summary }),
      );
    },
    [run],
  );

  const handleMarkWiringPassed = useCallback(
    async (moduleId: string) => {
      await run({ url: '/api/telemetry/wiring-pass', body: { moduleId } }, (s) =>
        applyMarkWiringPassed(s, moduleId),
      );
    },
    [run],
  );

  const handleVerifyHardwareSilicon = useCallback(
    async (moduleId: string) => {
      await run({ url: '/api/telemetry/hardware-verify', body: { moduleId } }, (s) =>
        applyVerifyHardwareSilicon(s, moduleId),
      );
    },
    [run],
  );

  const handleSyncGuestProgress = async () => {
    const backup = readGuestBackupState();
    if (!backup) return;
    setSyncingGuest(true);
    try {
      const res = await syncGuestProgressToAccount(backup);
      if (res.ok) {
        setStudioState(res.state);
        setGuestSyncNotice(
          lang === 'ar'
            ? 'تمت مزامنة تقدم وضع الضيف إلى حساب الصف بنجاح.'
            : 'Guest progress synced to your class account.',
        );
        window.setTimeout(() => setGuestSyncNotice(''), 4000);
      }
    } finally {
      setSyncingGuest(false);
    }
  };

  const handleSignOut = () => {
    writeAuthSession(null);
    setSession(null);
    setCohortSettings(null);
    setMode('guest');
    const localGuest = readGuestBackupState() ?? createFreshGuestState();
    setStudioState(localGuest);
    if (activeNav === 'supervisor') setActiveNav('home');
    setAuthModalOpen(false);
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors">
      <TopHeader
        lang={lang}
        theme={theme}
        activeNav={activeNav}
        session={session}
        onSelectNav={setActiveNav}
        onToggleLang={() => setLang((prev) => (prev === 'en' ? 'ar' : 'en'))}
        onToggleTheme={() =>
          setTheme((prev) => (prev === 'light' ? 'dark' : 'light'))
        }
        onOpenAuth={() => setAuthModalOpen(true)}
      />

      {hasGuestToSync && !loading && (
        <div
          role="status"
          className="bg-teal-50 dark:bg-teal-950/60 border-b border-teal-200 dark:border-teal-900 text-teal-900 dark:text-teal-200 text-xs px-4 py-2 flex flex-wrap items-center justify-center gap-3"
        >
          <span>
            {lang === 'ar'
              ? 'يوجد تقدم محفوظ في وضع الضيف على هذا المتصفح.'
              : 'Local Guest Mode progress is ready to sync to your class account.'}
          </span>
          <button
            type="button"
            disabled={syncingGuest}
            onClick={() => void handleSyncGuestProgress()}
            className="px-2.5 py-1 rounded bg-teal-700 hover:bg-teal-800 dark:bg-teal-500 dark:text-slate-950 text-white font-semibold"
          >
            {lang === 'ar'
              ? 'مزامنة تقدم الضيف إلى حساب الصف'
              : 'Sync Guest Progress to Class Account'}
          </button>
        </div>
      )}

      {guestSyncNotice && (
        <div
          role="status"
          className="bg-emerald-50 dark:bg-emerald-950/60 border-b border-emerald-200 dark:border-emerald-900 text-emerald-900 dark:text-emerald-200 text-xs px-4 py-2 text-center font-medium"
        >
          {guestSyncNotice}
        </div>
      )}

      {!session && !loading && (
        <div
          role="status"
          className="bg-slate-100 dark:bg-slate-900/90 border-b border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 text-xs px-4 py-2"
        >
          <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
            <span className="flex flex-wrap items-center gap-1.5">
              <span className="font-semibold text-slate-900 dark:text-white">
                {lang === 'ar' ? 'وضع الضيف المعزول' : 'Guest Mode'}
              </span>
              <span aria-hidden="true">·</span>
              <span>
                {lang === 'ar'
                  ? 'يُحفظ تقدمك في هذا المتصفح فقط ولا يؤثر على حسابات الآخرين.'
                  : 'Progress is isolated to this browser. Sign in with a class code to sync.'}
              </span>
            </span>

            <div className="flex flex-wrap items-center gap-2">
              {confirmGuestReset ? (
                <>
                  <span className="text-amber-800 dark:text-amber-300 font-medium">
                    {lang === 'ar' ? 'تأكيد إعادة الضبط؟' : 'Reset all guest progress?'}
                  </span>
                  <button
                    type="button"
                    onClick={handleResetGuestProgress}
                    className="px-2.5 py-1 rounded bg-rose-600 hover:bg-rose-700 text-white font-semibold whitespace-nowrap"
                  >
                    {lang === 'ar' ? 'نعم، أعد الضبط' : 'Confirm Reset'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmGuestReset(false)}
                    className="px-2.5 py-1 rounded border border-slate-300 dark:border-slate-700 hover:bg-slate-200/70 dark:hover:bg-slate-800 font-medium whitespace-nowrap"
                  >
                    {lang === 'ar' ? 'إلغاء' : 'Cancel'}
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmGuestReset(true)}
                  className="px-2.5 py-1 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 hover:border-amber-500 text-slate-700 dark:text-slate-200 font-semibold whitespace-nowrap transition-colors"
                >
                  {lang === 'ar'
                    ? 'وضع الضيف · إعادة ضبط التقدم التجريبي'
                    : 'Guest Mode · Reset Demo Progress'}
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      <main className="flex-1">
        {loading ? (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center text-sm text-slate-500 dark:text-slate-400">
            {lang === 'ar'
              ? 'جارٍ تهيئة مختبر STEM للخليج العربي...'
              : 'Loading Arab Gulf STEM Lab workspace...'}
          </div>
        ) : (
          <>
            {activeNav === 'home' && (
              <HomeMentorView
                lang={lang}
                state={studioState}
                onNavigate={setActiveNav}
                onSelectTrack={setSelectedTrack}
                onLaunchLab={(moduleId) => {
                  setActiveLabModule(moduleId);
                  setActiveNav('lab');
                }}
              />
            )}

            {activeNav === 'tracks' && (
              <LearningTracksView
                lang={lang}
                state={studioState}
                selectedTrack={selectedTrack}
                onSelectTrack={setSelectedTrack}
                onLaunchLab={(moduleId) => {
                  setActiveLabModule(moduleId);
                  setActiveNav('lab');
                }}
                onNavigate={setActiveNav}
                isSupervisor={session?.role === 'teacher'}
              />
            )}

            {activeNav === 'lab' && (
              <InteractiveLabView
                lang={lang}
                state={studioState}
                activeLabModule={activeLabModule}
                onSelectLabModule={setActiveLabModule}
                onOpenReference={() => setReferenceDrawerOpen(true)}
                onOpenMentor={(ctx) => setMentorContext(ctx)}
                onSubmitPredict={handleSubmitPredict}
                onMarkStage={handleMarkStage}
                onVerifyModify={handleVerifyModify}
                onTrackPrimmStage={handleTrackPrimmStage}
                onSaveNotebook={handleSaveNotebook}
                onResetLesson={handleResetLesson}
                onToggleSecurityItem={handleToggleSecurityItem}
                onGoToPortfolio={() => setActiveNav('cv')}
                strictPredictGate={Boolean(cohortSettings?.strictPredictGate)}
                onSafetyAlert={(ruleTag, mod, summary) =>
                  void handleRecordSafetyAlert(ruleTag, mod, summary)
                }
                onWiringPassed={(mod) => void handleMarkWiringPassed(mod)}
                onVerifyHardwareSilicon={(mod) => void handleVerifyHardwareSilicon(mod)}
              />
            )}

            {activeNav === 'projects' && (
              <GulfProjectsView
                lang={lang}
                bookmarkedIds={studioState.bookmarkedProjectIds}
                onToggleBookmark={handleToggleBookmark}
                onLaunchLab={(moduleId) => {
                  setActiveLabModule(moduleId ?? 'lamp');
                  setActiveNav('lab');
                }}
                onOpenMentor={(ctx) => setMentorContext(ctx)}
              />
            )}

            {activeNav === 'cv' && (
              <MentorCvPortfolioView
                lang={lang}
                state={studioState}
                onDeleteNotebook={handleDeleteNotebook}
                onLaunchLab={() => {
                  setActiveLabModule('lamp');
                  setActiveNav('lab');
                }}
              />
            )}

            {activeNav === 'reference' && (
              <ReferencePageView
                lang={lang}
                securityChecklistIds={studioState.securityChecklistIds ?? []}
                onToggleSecurityItem={handleToggleSecurityItem}
              />
            )}

            {activeNav === 'supervisor' && session?.role === 'teacher' && (
              <SupervisorDashboardView
                lang={lang}
                session={session}
                onSettingsChanged={setCohortSettings}
              />
            )}
          </>
        )}
      </main>

      <footer className="mt-16 falaj-traces text-slate-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 grid grid-cols-1 md:grid-cols-3 gap-8 text-sm">
          <div className="space-y-3">
            <div className="flex items-center gap-2.5">
              <BrandMark size={36} />
              <span className="text-lg font-bold text-white [font-family:var(--font-display-en)] rtl:[font-family:var(--font-display-ar)]">
                {t(UI_STRINGS.brand, lang)}
              </span>
            </div>
            <p className="leading-relaxed max-w-sm">
              {lang === 'ar'
                ? 'مختبر ذاتي ثنائي اللغة لطلاب الصفوف 10–12 في دول الخليج العربي: Arduino و ESP32 والروبوتات وإنترنت الأشياء.'
                : 'A bilingual, self-directed lab for Grades 10–12 across the GCC: Arduino, ESP32, robotics and IoT.'}
            </p>
          </div>
          <div className="space-y-2">
            <p className="font-semibold text-white">{lang === 'ar' ? 'المرشد' : 'Lead mentor'}</p>
            <p>
              {lang === 'ar'
                ? 'م. أسامة خير الله عمر الشريف — بكالوريوس فيزياء، ماجستير تكنولوجيا التعليم، مسقط (عُمان) والزرقاء (الأردن).'
                : 'Eng. Osama Khairallah Omar Al-Sharif — B.Sc. Physics, M.Sc. Educational Technology; Muscat (Oman) and Zarqa (Jordan).'}
            </p>
          </div>
          <nav aria-label={lang === 'ar' ? 'روابط التذييل' : 'Footer links'} className="flex flex-col items-start gap-2">
            {(['projects', 'reference', 'cv'] as NavSection[]).map((nav) => (
              <button
                key={nav}
                type="button"
                onClick={() => setActiveNav(nav)}
                className="hover:text-amber-300 transition-colors"
              >
                {t(UI_STRINGS.nav[nav], lang)}
              </button>
            ))}
          </nav>
        </div>
      </footer>

      <ReferenceDrawer
        lang={lang}
        open={referenceDrawerOpen}
        onClose={() => setReferenceDrawerOpen(false)}
        securityChecklistIds={studioState.securityChecklistIds ?? []}
        onToggleSecurityItem={handleToggleSecurityItem}
      />

      <AiMentorDrawer
        lang={lang}
        open={Boolean(mentorContext)}
        context={mentorContext}
        onClose={() => setMentorContext(null)}
        onTier3Opened={handleMentorTier3Opened}
      />

      <ClassroomAuthModal
        lang={lang}
        open={authModalOpen}
        session={session}
        hasGuestToSync={hasGuestToSync}
        syncingGuest={syncingGuest}
        onClose={() => setAuthModalOpen(false)}
        onAuthenticated={({ session: s, state: st, cohortSettings: cs }) => {
          setSession(s);
          setStudioState(st);
          setCohortSettings(cs);
          setMode('server');
          setAuthModalOpen(false);
          if (s.role === 'teacher') {
            setActiveNav('supervisor');
          }
        }}
        onSyncGuest={handleSyncGuestProgress}
        onSignOut={handleSignOut}
      />
    </div>
  );
}
