import React, { useState } from 'react';
import { GraduationCap, Languages, Menu, Moon, ShieldCheck, Sun, Users, X } from 'lucide-react';
import { t, UI_STRINGS } from '../lib/i18n';
import { BrandMark } from './BrandMark';
import type { AuthSession, Language, NavSection, Theme } from '../types';

interface TopHeaderProps {
  lang: Language;
  theme: Theme;
  activeNav: NavSection;
  session: AuthSession | null;
  onSelectNav: (nav: NavSection) => void;
  onToggleLang: () => void;
  onToggleTheme: () => void;
  onOpenAuth: () => void;
}

const BASE_NAV_ITEMS: NavSection[] = ['studio', 'home', 'tracks', 'lab', 'projects', 'cv'];

export const TopHeader: React.FC<TopHeaderProps> = ({
  lang,
  theme,
  activeNav,
  session,
  onSelectNav,
  onToggleLang,
  onToggleTheme,
  onOpenAuth,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const navItems: NavSection[] =
    session?.role === 'teacher' ? [...BASE_NAV_ITEMS, 'supervisor'] : BASE_NAV_ITEMS;

  const handleNavClick = (section: NavSection) => {
    onSelectNav(section);
    setMobileMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 dark:border-slate-800/80 bg-white/85 dark:bg-slate-950/85 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4 lg:gap-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <button
          type="button"
          onClick={() => handleNavClick('home')}
          className="flex items-center gap-2.5 text-start whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600 rounded-md"
        >
          <BrandMark size={34} className="shrink-0" />
          <span className="flex flex-col leading-none">
            <span className="text-base sm:text-[1.05rem] font-bold tracking-tight text-slate-900 dark:text-white whitespace-nowrap [font-family:var(--font-display-en)] rtl:[font-family:var(--font-display-ar)]">
              {t(UI_STRINGS.shortBrand, lang)}
            </span>
            <span className="hidden sm:block text-[11px] text-slate-500 dark:text-slate-400 mt-1">
              {lang === 'ar' ? 'بإشراف م. أسامة الشريف' : 'Led by Eng. Osama Al-Sharif'}
            </span>
          </span>
        </button>

        {/* Zone 2: 5 Clean Single-Line Nav Links */}
        <nav
          aria-label={lang === 'ar' ? 'التنقل الرئيسي' : 'Primary navigation'}
          className="hidden lg:flex items-center gap-3 xl:gap-4 2xl:gap-6"
        >
          {navItems.map((item) => {
            const isActive = activeNav === item;
            return (
              <button
                key={item}
                type="button"
                onClick={() => handleNavClick(item)}
                aria-current={isActive ? 'page' : undefined}
                className={`relative py-2 text-sm font-medium whitespace-nowrap shrink-0 transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-teal-600 ${
                  isActive
                    ? 'text-teal-700 dark:text-teal-400'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {t(UI_STRINGS.nav[item], lang)}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-1 -bottom-[13px] h-[3px] rounded-full bg-amber-400"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Classroom Account, Language & Theme Controls */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenAuth}
            className={`inline-flex items-center gap-1.5 h-9 px-2.5 sm:px-3 text-xs font-semibold rounded-md border transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600 ${
              session?.role === 'teacher'
                ? 'border-amber-400/80 dark:border-amber-600 bg-amber-50 dark:bg-amber-950/50 text-amber-900 dark:text-amber-200'
                : session
                ? 'border-teal-500/60 bg-teal-50 dark:bg-teal-950/50 text-teal-800 dark:text-teal-200'
                : 'border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-800 dark:text-slate-100 hover:border-teal-600 dark:hover:border-teal-400'
            }`}
          >
            {session?.role === 'teacher' ? (
              <ShieldCheck className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            ) : session ? (
              <GraduationCap className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            ) : (
              <Users className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            )}
            <span className="max-w-[96px] truncate">
              {session
                ? session.displayName.split(' ')[0]
                : lang === 'ar'
                ? 'دخول الصف'
                : 'Class Sign-In'}
            </span>
          </button>

          <button
            type="button"
            onClick={onToggleLang}
            aria-label={
              lang === 'en'
                ? 'Switch interface language to Arabic'
                : 'التبديل إلى اللغة الإنجليزية'
            }
            className="inline-flex items-center gap-1.5 h-9 px-3 text-xs sm:text-sm font-semibold rounded-md border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-800 dark:text-slate-100 hover:border-teal-600 dark:hover:border-teal-400 hover:text-teal-700 dark:hover:text-teal-300 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600"
          >
            <Languages className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{t(UI_STRINGS.header.switchLang, lang)}</span>
          </button>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={
              theme === 'dark'
                ? t(UI_STRINGS.header.lightMode, lang)
                : t(UI_STRINGS.header.darkMode, lang)
            }
            className="inline-flex items-center justify-center w-9 h-9 rounded-md border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:border-teal-600 dark:hover:border-teal-400 hover:text-teal-700 dark:hover:text-teal-300 transition-colors shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600"
          >
            {theme === 'dark' ? (
              <Sun className="w-4 h-4" aria-hidden="true" />
            ) : (
              <Moon className="w-4 h-4" aria-hidden="true" />
            )}
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-label={t(UI_STRINGS.header.menu, lang)}
            aria-expanded={mobileMenuOpen}
            className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-md border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            {mobileMenuOpen ? (
              <X className="w-5 h-5" aria-hidden="true" />
            ) : (
              <Menu className="w-5 h-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Panel */}
      {mobileMenuOpen && (
        <nav
          aria-label={lang === 'ar' ? 'قائمة الجوال' : 'Mobile navigation'}
          className="lg:hidden border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 px-4 py-3 space-y-1"
        >
          {navItems.map((item) => {
            const isActive = activeNav === item;
            return (
              <button
                key={item}
                type="button"
                onClick={() => handleNavClick(item)}
                aria-current={isActive ? 'page' : undefined}
                className={`w-full text-start px-3 py-2.5 rounded-md text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-teal-50 dark:bg-teal-950/60 text-teal-700 dark:text-teal-300'
                    : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-900'
                }`}
              >
                {t(UI_STRINGS.nav[item], lang)}
              </button>
            );
          })}
        </nav>
      )}
    </header>
  );
};
