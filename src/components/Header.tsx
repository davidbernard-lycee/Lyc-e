import React from 'react';
import { useLang } from '../i18n/LanguageContext';

export type ActiveView =
  | 'home'
  | 'nutrition'
  | 'unit'
  | 'thematic'
  | 'student'
  | 'athletes'
  | 'escape-setup'
  | 'play'
  | 'project'
  | 'teacher';

interface HeaderProps {
  activeView: ActiveView;
  onNavigate: (view: ActiveView) => void;
  hasActiveSession: boolean;
  showAthleteProfiles?: boolean;
}

export const Header: React.FC<HeaderProps> = ({
  activeView,
  onNavigate,
  hasActiveSession,
  showAthleteProfiles = false
}) => {
  const { lang, setLang, tr } = useLang();

  const navBtnClass = (isActive: boolean) =>
    `whitespace-nowrap shrink-0 transition-colors hover:text-slate-900 ${
      isActive
        ? 'text-slate-900 underline underline-offset-8 decoration-2 decoration-sky-600'
        : ''
    }`;

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-sm no-print">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className="font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600"
        >
          {tr('Les Coulisses de la Performance', 'Behind the Scenes of Performance')}
        </button>

        <nav
          aria-label={tr('Navigation principale', 'Main navigation')}
          className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600"
        >
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className={navBtnClass(
              activeView === 'home' || activeView === 'nutrition' || activeView === 'thematic' || activeView === 'unit'
            )}
          >
            {tr('Accueil', 'Home')}
          </button>
          <button
            type="button"
            onClick={() => onNavigate('student')}
            className={navBtnClass(activeView === 'student')}
          >
            {tr('Mon espace', 'My Space')}
          </button>
          <button
            type="button"
            onClick={() => onNavigate('athletes')}
            className={navBtnClass(activeView === 'athletes')}
          >
            {showAthleteProfiles
              ? tr('Athlètes & Régimes', 'Athletes & Diets')
              : tr('Panorama des régimes', 'Dietary Regimes')}
          </button>
          <button
            type="button"
            onClick={() => onNavigate(hasActiveSession ? 'play' : 'escape-setup')}
            className={navBtnClass(activeView === 'escape-setup' || activeView === 'play')}
          >
            {hasActiveSession
              ? tr('Mission en cours', 'Active Mission')
              : 'Escape Game'}
          </button>
        </nav>

        <div className="flex items-center gap-2.5 shrink-0">
          <div
            role="group"
            aria-label={tr('Choix de la langue', 'Language switch')}
            className="inline-flex items-center rounded-lg border border-slate-300 bg-slate-50 p-0.5 text-[11px] font-bold"
          >
            <button
              type="button"
              onClick={() => setLang('fr')}
              className={`rounded-md px-2 py-1 transition-colors ${
                lang === 'fr' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              FR
            </button>
            <button
              type="button"
              onClick={() => setLang('en')}
              className={`rounded-md px-2 py-1 transition-colors ${
                lang === 'en' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              EN
            </button>
          </div>

          <button
            type="button"
            onClick={() => onNavigate(activeView === 'teacher' ? 'home' : 'teacher')}
            className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600 ${
              activeView === 'teacher'
                ? 'bg-sky-700 text-white hover:bg-sky-800'
                : 'bg-slate-900 text-white hover:bg-slate-800'
            }`}
          >
            {activeView === 'teacher'
              ? tr('Retour à l’accueil', 'Back to Home')
              : tr('Espace enseignant', 'Teacher Space')}
          </button>
        </div>
      </div>

      {/* Mobile compact secondary links */}
      <div className="flex md:hidden items-center gap-5 border-t border-slate-100 px-4 py-2 text-xs font-medium text-slate-600 overflow-x-auto">
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className={`whitespace-nowrap shrink-0 ${
            activeView === 'home' || activeView === 'nutrition' || activeView === 'thematic' || activeView === 'unit'
              ? 'text-sky-700 font-semibold'
              : ''
          }`}
        >
          {tr('Accueil', 'Home')}
        </button>
        <button
          type="button"
          onClick={() => onNavigate('student')}
          className={`whitespace-nowrap shrink-0 ${
            activeView === 'student' ? 'text-sky-700 font-semibold' : ''
          }`}
        >
          {tr('Mon espace', 'My Space')}
        </button>
        <button
          type="button"
          onClick={() => onNavigate('athletes')}
          className={`whitespace-nowrap shrink-0 ${
            activeView === 'athletes' ? 'text-sky-700 font-semibold' : ''
          }`}
        >
          {showAthleteProfiles
            ? tr('Athlètes & Régimes', 'Athletes & Diets')
            : tr('Panorama des régimes', 'Dietary Regimes')}
        </button>
        <button
          type="button"
          onClick={() => onNavigate(hasActiveSession ? 'play' : 'escape-setup')}
          className={`whitespace-nowrap shrink-0 ${
            activeView === 'escape-setup' || activeView === 'play'
              ? 'text-sky-700 font-semibold'
              : ''
          }`}
        >
          {hasActiveSession
            ? tr('Mission en cours', 'Active Mission')
            : 'Escape Game'}
        </button>
      </div>
    </header>
  );
};
