import { useCallback, useEffect, useState } from 'react';
import { AiMentorDrawer } from './components/AiMentorDrawer';
import { GulfProjectsView } from './components/GulfProjectsView';
import { InteractiveLabView } from './components/InteractiveLabView';
import { MyPathView } from './components/MyPathView';
import { PortfolioView } from './components/PortfolioView';
import { ReferenceDrawer, ReferencePageView } from './components/ReferenceView';
import { TopHeader } from './components/TopHeader';
import { createInitialStudioState } from './data/seedState';
import { t, UI_STRINGS } from './lib/i18n';
import type {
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
  const [activeNav, setActiveNav] = useState<NavSection>('lab');
  const [activeLabModule, setActiveLabModule] = useState<
    'lamp' | 'falaj' | 'solar' | 'hvac' | 'wadi'
  >('wadi');
  const [referenceDrawerOpen, setReferenceDrawerOpen] = useState(false);
  const [mentorContext, setMentorContext] = useState<MentorContext | null>(null);

  const [studioState, setStudioState] = useState<StudioState>(() =>
    createInitialStudioState(),
  );
  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState<string | null>(null);

  // Sync HTML dir/lang attributes for seamless RTL/LTR switching
  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  }, [lang]);

  // Sync HTML .dark class for Tailwind v4 @custom-variant dark
  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
  }, [theme]);

  // Load persisted studio state from Express backend
  const fetchState = useCallback(async () => {
    try {
      setApiError(null);
      const res = await fetch('/api/state');
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = (await res.json()) as StudioState;
      setStudioState(data);
    } catch {
      setApiError(
        lang === 'ar'
          ? 'تعذر الاتصال بخادم المختبر؛ تم تحميل النسخة المحلية مؤقتاً.'
          : 'Could not reach lab server; displaying local session data.',
      );
    } finally {
      setLoading(false);
    }
  }, [lang]);

  useEffect(() => {
    void fetchState();
  }, [fetchState]);

  const handleSubmitPredict = async (answers: Record<string, string>) => {
    const res = await fetch('/api/primm/predict', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ answers }),
    });
    if (res.ok) {
      const data = (await res.json()) as { state: StudioState };
      setStudioState(data.state);
    }
  };

  const handleMarkStage = async (
    stage: 'run' | 'investigate',
    opts?: { hotspotId?: string; complete?: boolean },
  ) => {
    const res = await fetch('/api/primm/stage', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ stage, ...opts }),
    });
    if (res.ok) {
      const data = (await res.json()) as { state: StudioState };
      setStudioState(data.state);
    }
  };

  const handleVerifyModify = async (
    code: string,
  ): Promise<ModifyValidationResult | null> => {
    const res = await fetch('/api/primm/modify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code }),
    });
    if (!res.ok) return null;
    const data = (await res.json()) as {
      state: StudioState;
      validation: ModifyValidationResult;
    };
    setStudioState(data.state);
    return data.validation;
  };

  const handleSaveNotebook = async (payload: {
    lessonId: string;
    title: string;
    hypothesis: string;
    observations: string;
    reflection: string;
    rubricScores: Record<string, 1 | 2 | 3 | 4>;
  }): Promise<boolean> => {
    const res = await fetch('/api/notebooks', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!res.ok) return false;
    const data = (await res.json()) as { state: StudioState };
    setStudioState(data.state);
    return true;
  };

  const handleDeleteNotebook = async (id: string) => {
    const res = await fetch(`/api/notebooks/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
    if (res.ok) {
      const data = (await res.json()) as { state: StudioState };
      setStudioState(data.state);
    }
  };

  const handleToggleBookmark = async (projectId: string) => {
    const res = await fetch(
      `/api/projects/${encodeURIComponent(projectId)}/bookmark`,
      { method: 'POST' },
    );
    if (res.ok) {
      const data = (await res.json()) as { state: StudioState };
      setStudioState(data.state);
    }
  };

  const handleToggleSecurityItem = async (itemId: string) => {
    const res = await fetch('/api/security-checklist', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ itemId }),
    });
    if (res.ok) {
      const data = (await res.json()) as { state: StudioState };
      setStudioState(data.state);
    }
  };

  const handleResetLesson = async () => {
    const res = await fetch('/api/reset', { method: 'POST' });
    if (res.ok) {
      const data = (await res.json()) as { state: StudioState };
      setStudioState(data.state);
    }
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

      {apiError && (
        <div
          role="status"
          className="bg-amber-50 dark:bg-amber-950/50 border-b border-amber-200 dark:border-amber-900 text-amber-900 dark:text-amber-200 text-xs px-4 py-2 text-center"
        >
          {apiError}
        </div>
      )}

      <main className="flex-1">
        {loading ? (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center text-sm text-slate-500 dark:text-slate-400">
            {lang === 'ar'
              ? 'جارٍ تهيئة مختبر ستيم الخليجي...'
              : 'Loading Gulf STEM Studio workspace...'}
          </div>
        ) : (
          <>
            {activeNav === 'path' && (
              <MyPathView
                lang={lang}
                state={studioState}
                onNavigate={setActiveNav}
                onLaunchLab={(moduleId) => {
                  setActiveLabModule(moduleId);
                  setActiveNav('lab');
                }}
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
                onGoToPortfolio={() => setActiveNav('portfolio')}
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

            {activeNav === 'reference' && (
              <ReferencePageView
                lang={lang}
                securityChecklistIds={studioState.securityChecklistIds ?? []}
                onToggleSecurityItem={handleToggleSecurityItem}
              />
            )}

            {activeNav === 'portfolio' && (
              <PortfolioView
                lang={lang}
                state={studioState}
                onDeleteNotebook={handleDeleteNotebook}
                onLaunchLab={() => setActiveNav('lab')}
              />
            )}
          </>
        )}
      </main>

      <footer className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 py-6 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500 dark:text-slate-400">
          <p>
            {t(UI_STRINGS.brand, lang)} ·{' '}
            {lang === 'ar'
              ? 'بيئة تعلم ذاتي لطلاب المرحلة الثانوية في دول الخليج العربي'
              : 'Self-directed hardware & IoT studio for Arab Gulf high school students'}
          </p>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => setActiveNav('reference')}
              className="hover:text-teal-700 dark:hover:text-teal-400 transition-colors"
            >
              {t(UI_STRINGS.nav.reference, lang)}
            </button>
            <button
              type="button"
              onClick={() => setActiveNav('portfolio')}
              className="hover:text-teal-700 dark:hover:text-teal-400 transition-colors"
            >
              {t(UI_STRINGS.nav.portfolio, lang)}
            </button>
          </div>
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
