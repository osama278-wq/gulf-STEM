import { useCallback, useEffect, useRef, useState } from 'react';
import { AiMentorDrawer } from './components/AiMentorDrawer';
import { BrandMark } from './components/BrandMark';
import { FoundationPathwayView } from './components/FoundationPathwayView';
import { GulfProjectsView } from './components/GulfProjectsView';
import { HomeMentorView } from './components/HomeMentorView';
import { InteractiveLabView } from './components/InteractiveLabView';
import { LearningTracksView } from './components/LearningTracksView';
import { MentorCvPortfolioView } from './components/MentorCvPortfolioView';
import { ReferenceDrawer, ReferencePageView } from './components/ReferenceView';
import { TopHeader } from './components/TopHeader';
import { createInitialStudioState } from './data/seedState';
import type { StageId } from './data/foundationPathway';
import type { LabModuleId, TrackNumber } from './lib/diagnosticQuiz';
import { t, UI_STRINGS } from './lib/i18n';
import { loadStudioState, performOp, type StudioMode } from './lib/studioClient';
import {
  applyAddNotebook,
  applyDeleteNotebook,
  applyModify,
  applyPredict,
  applyStage,
  applyToggleBookmark,
  applyToggleSecurity,
  type ReducerResult,
} from './lib/studioReducer';
import type {
  Language,
  MentorContext,
  ModifyValidationResult,
  NavSection,
  StudioState,
  Theme,
} from './types';

const NAV_IDS: NavSection[] = ['home', 'pathway', 'tracks', 'lab', 'projects', 'cv', 'reference'];

/** Reads shareable deep links such as #pathway/S3 or #projects. */
function parseHash(): { nav: NavSection; stage?: StageId } {
  if (typeof window === 'undefined') return { nav: 'home' };
  const [nav, stage] = window.location.hash.replace(/^#\/?/, '').split('/');
  return {
    nav: NAV_IDS.includes(nav as NavSection) ? (nav as NavSection) : 'home',
    stage: /^S[1-9]$/.test(stage ?? '') ? (stage as StageId) : undefined,
  };
}

function hashFor(nav: NavSection, stage?: StageId): string {
  if (nav === 'home') return '';
  return nav === 'pathway' && stage ? `#pathway/${stage}` : `#${nav}`;
}

export default function App() {
  const [lang, setLang] = useState<Language>('en');
  const [theme, setTheme] = useState<Theme>('light');
  const [activeNav, setActiveNav] = useState<NavSection>(() => parseHash().nav);
  const [pathwayStage, setPathwayStage] = useState<StageId | undefined>(() => parseHash().stage);
  const [selectedTrack, setSelectedTrack] = useState<TrackNumber>(1);
  const [activeLabModule, setActiveLabModule] = useState<LabModuleId>('lamp');
  const [referenceDrawerOpen, setReferenceDrawerOpen] = useState(false);
  const [mentorContext, setMentorContext] = useState<MentorContext | null>(null);

  const [studioState, setStudioState] = useState<StudioState>(() =>
    createInitialStudioState(),
  );
  const [mode, setMode] = useState<StudioMode>('server');
  const [loading, setLoading] = useState(true);
  const stateRef = useRef(studioState);
  stateRef.current = studioState;
  const modeRef = useRef(mode);
  modeRef.current = mode;

  // Sync HTML dir/lang attributes for seamless RTL/LTR switching
  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  }, [lang]);

  // Keep the URL shareable (#pathway/S3) and start each section at the top
  useEffect(() => {
    const want = hashFor(activeNav, pathwayStage);
    if (window.location.hash !== want) {
      window.history.pushState(null, '', want || window.location.pathname + window.location.search);
    }
    window.scrollTo({ top: 0 });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeNav]);

  useEffect(() => {
    const onPop = () => {
      const h = parseHash();
      setActiveNav(h.nav);
      setPathwayStage(h.stage);
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  // Sync HTML .dark class for Tailwind v4 @custom-variant dark
  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
  }, [theme]);

  // Load persisted studio state: Express backend first, browser guest storage as fallback
  useEffect(() => {
    let alive = true;
    void loadStudioState().then(({ state, mode: m }) => {
      if (!alive) return;
      setStudioState(state);
      setMode(m);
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
    await run({ url: '/api/primm/predict', body: { answers } }, (s) => applyPredict(s, answers));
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
  ): Promise<ModifyValidationResult | null> => {
    const out = await run({ url: '/api/primm/modify', body: { code } }, (s) => applyModify(s, code));
    return out.ok ? out.validation : null;
  };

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
    await run({ url: '/api/reset' }, () => ({ ok: true, state: createInitialStudioState() }));
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors">
      <TopHeader
        lang={lang}
        theme={theme}
        activeNav={activeNav}
        onSelectNav={setActiveNav}
        onToggleLang={() => setLang((prev) => (prev === 'en' ? 'ar' : 'en'))}
        onToggleTheme={() =>
          setTheme((prev) => (prev === 'light' ? 'dark' : 'light'))
        }
      />

      {mode === 'guest' && !loading && (
        <div
          role="status"
          className="bg-amber-50/90 dark:bg-amber-950/50 border-b border-amber-200 dark:border-amber-900 text-amber-900 dark:text-amber-200 text-xs px-4 py-2 text-center"
        >
          {lang === 'ar'
            ? 'وضع الضيف: الخادم غير متاح، ويُحفظ تقدّمك في هذا المتصفح فقط.'
            : 'Guest mode: the lab server is unreachable — your progress is saved in this browser only.'}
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

            {activeNav === 'pathway' && (
              <FoundationPathwayView
                lang={lang}
                initialStageId={pathwayStage}
                onStageChange={(id) => {
                  setPathwayStage(id);
                  window.history.replaceState(null, '', hashFor('pathway', id));
                }}
                onOpenTrack={(track) => {
                  setSelectedTrack(track);
                  setActiveNav('tracks');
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
                onSaveNotebook={handleSaveNotebook}
                onResetLesson={handleResetLesson}
                onToggleSecurityItem={handleToggleSecurityItem}
                onGoToPortfolio={() => setActiveNav('cv')}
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
                ? 'مختبر ذاتي ثنائي اللغة لطلاب دول الخليج العربي: مسار تأسيسي للأعمار 11–14، ومسارات إتقان للصفوف 10–12 في Arduino و ESP32 والروبوتات وإنترنت الأشياء.'
                : 'A bilingual, self-directed lab for GCC students: a foundation pathway for ages 11–14 and mastery tracks for Grades 10–12 in Arduino, ESP32, robotics and IoT.'}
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
            {(['pathway', 'projects', 'reference', 'cv'] as NavSection[]).map((nav) => (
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
      />
    </div>
  );
}
