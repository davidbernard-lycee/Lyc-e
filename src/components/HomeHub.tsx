import React, { useState } from 'react';
import {
  ArrowRight,
  Brain,
  ClipboardCheck,
  Coins,
  Gauge,
  KeyRound,
  Lock,
  LogOut,
  Moon,
  Utensils
} from 'lucide-react';
import {
  AuthUserState,
  CurriculumGateId,
  TeacherConfig,
  ThematicModuleId,
  UnitId
} from '../types/game';
import { GoogleSignInButton } from './GoogleSignInButton';
import { useLang } from '../i18n/LanguageContext';

interface HomeHubProps {
  config: TeacherConfig;
  authUser: AuthUserState | null;
  guestIdentity: { name: string; studentClass: string };
  detectedClassroomClass: string | null;
  authBusy: boolean;
  authError: string;
  onGoogleSignIn: () => void;
  onGoogleSignOut: () => void;
  onSaveGuestIdentity: (name: string, studentClass: string) => void;
  onOpenUnit: (unitId: UnitId) => void;
  onOpenNutrition: () => void;
  onOpenThematicModule: (moduleId: ThematicModuleId) => void;
  onOpenProject: () => void;
  onOpenStudentSpace: () => void;
}

const DEFAULT_HERO_IMAGE = '/src/assets/images/hero_sports_nutrition_1795218267644.jpg';

export const HomeHub: React.FC<HomeHubProps> = ({
  config,
  authUser,
  guestIdentity,
  detectedClassroomClass,
  authBusy,
  authError,
  onGoogleSignIn,
  onGoogleSignOut,
  onSaveGuestIdentity,
  onOpenUnit,
  onOpenNutrition,
  onOpenThematicModule,
  onOpenProject,
  onOpenStudentSpace
}) => {
  const { tr } = useLang();
  const [guestName, setGuestName] = useState(guestIdentity.name);
  const [guestClass, setGuestClass] = useState(
    guestIdentity.studentClass || config.classes[0] || '4e A'
  );
  const [guestSavedNotice, setGuestSavedNotice] = useState(false);
  const [heroImgErr, setHeroImgErr] = useState(false);

  const selectedGuestClass = config.classes.includes(guestClass)
    ? guestClass
    : config.classes[0] ?? '4e A';

  const isGateOpen = (gate: CurriculumGateId) => config.unlockedGates.includes(gate);

  const performanceOpen = isGateOpen('unit1');
  const nutritionOpen =
    isGateOpen('unit2') || isGateOpen('unit3') || isGateOpen('unit4') || isGateOpen('unit5');
  const sommeilOpen = isGateOpen('mod_sommeil_recup');
  const mentalOpen = isGateOpen('mod_mental');
  const financeOpen = isGateOpen('mod_finance');
  const projectOpen = isGateOpen('project');

  const heroImageSrc = config.heroImageUrl?.trim() || DEFAULT_HERO_IMAGE;

  const handleGuestSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = guestName.trim();
    if (cleaned.length < 2) return;
    onSaveGuestIdentity(cleaned, selectedGuestClass);
    setGuestSavedNotice(true);
    setTimeout(() => setGuestSavedNotice(false), 2500);
  };

  const chapters: {
    id: string;
    title: string;
    open: boolean;
    fullWidth?: boolean;
    icon: React.ComponentType<{ className?: string }>;
    onClick: () => void;
  }[] = [
    {
      id: 'unit1',
      title: tr('1. La performance sportive', '1. Sports Performance'),
      open: performanceOpen,
      fullWidth: true,
      icon: Gauge,
      onClick: () => onOpenUnit('unit1')
    },
    {
      id: 'nutrition',
      title: tr('2. Alimentation et Nutrition', '2. Food & Nutrition'),
      open: nutritionOpen,
      icon: Utensils,
      onClick: onOpenNutrition
    },
    {
      id: 'mod_sommeil_recup',
      title: tr('3. Sommeil & Récupération active', '3. Sleep & Active Recovery'),
      open: sommeilOpen,
      icon: Moon,
      onClick: () => onOpenThematicModule('mod_sommeil_recup')
    },
    {
      id: 'mod_mental',
      title: tr('4. Santé Mentale', '4. Mental Health'),
      open: mentalOpen,
      icon: Brain,
      onClick: () => onOpenThematicModule('mod_mental')
    },
    {
      id: 'mod_finance',
      title: tr('5. Écosystème financier et social', '5. Financial & Social Ecosystem'),
      open: financeOpen,
      icon: Coins,
      onClick: () => onOpenThematicModule('mod_finance')
    }
  ];

  return (
    <main className="mx-auto max-w-5xl px-4 py-6 sm:px-6 lg:py-8 space-y-6">
      {/* HERO IMAGE MODIFIABLE + TITRE */}
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
        <div className="relative h-64 w-full bg-slate-900 sm:h-80">
          {!heroImgErr ? (
            <img
              key={heroImageSrc}
              src={heroImageSrc}
              alt={tr('Les coulisses de la performance', 'Behind the Scenes of Performance')}
              referrerPolicy="no-referrer"
              onError={() => setHeroImgErr(true)}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center bg-slate-800 text-white">
              <KeyRound className="h-10 w-10 text-sky-300" aria-hidden="true" />
            </div>
          )}

          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/35 to-transparent" />

          <div className="absolute inset-x-0 bottom-0 p-6 sm:p-8">
            <h1 className="font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
              {tr('Les coulisses de la performance', 'Behind the Scenes of Performance')}
            </h1>
          </div>
        </div>

        {/* BARRE COMPACTE CONNEXION ÉLÈVE */}
        <div className="border-t border-slate-200 bg-slate-50/70 px-4 py-3 sm:px-6">
          {authUser ? (
            <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="font-semibold text-slate-900 truncate">
                  {authUser.displayName}
                </span>
                <span className="text-slate-500 truncate">
                  {detectedClassroomClass || guestIdentity.studentClass || selectedGuestClass}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={onOpenStudentSpace}
                  className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 font-semibold text-slate-700 hover:bg-slate-50"
                >
                  {tr('Mon espace', 'My Space')}
                </button>
                <button
                  type="button"
                  onClick={onGoogleSignOut}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 font-medium text-slate-600 hover:bg-slate-50"
                >
                  <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                  {tr('Déconnexion', 'Sign out')}
                </button>
              </div>
            </div>
          ) : (
            <div className="flex flex-wrap items-center justify-between gap-3">
              <GoogleSignInButton
                label={
                  authBusy
                    ? tr('Connexion…', 'Signing in…')
                    : tr('Connexion Google Élève', 'Student Google Sign-In')
                }
                onClick={onGoogleSignIn}
                disabled={authBusy}
              />

              {config.allowGuestMode && (
                <form
                  onSubmit={handleGuestSubmit}
                  className="flex flex-wrap items-center gap-2 flex-1 justify-end"
                >
                  <input
                    type="text"
                    value={guestName}
                    onChange={(e) => setGuestName(e.target.value)}
                    placeholder={tr('Prénom et Nom', 'First & Last Name')}
                    aria-label={tr('Prénom et nom de l’élève', 'Student full name')}
                    className="w-44 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs text-slate-900 placeholder:text-slate-400 focus:border-sky-600 focus:outline-none"
                  />
                  <select
                    aria-label={tr('Classe de l’élève', 'Student class')}
                    value={selectedGuestClass}
                    onChange={(e) => setGuestClass(e.target.value)}
                    className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-900"
                  >
                    {config.classes.map((cls) => (
                      <option key={cls} value={cls}>
                        {cls}
                      </option>
                    ))}
                  </select>
                  <button
                    type="submit"
                    className="rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800 whitespace-nowrap"
                  >
                    {guestSavedNotice ? 'OK ✓' : tr('Valider', 'Save')}
                  </button>
                </form>
              )}
            </div>
          )}
          {authError && (
            <p role="alert" className="mt-2 text-xs font-medium text-red-700">
              {authError}
            </p>
          )}
        </div>
      </section>

      {/* LES 5 CHAPITRES SOUS FORME DE BOUTONS */}
      <section aria-label={tr('Les 5 chapitres', 'The 5 chapters')} className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {chapters.map((chapter) => {
          const Icon = chapter.icon;
          return (
            <button
              key={chapter.id}
              type="button"
              disabled={!chapter.open}
              onClick={chapter.onClick}
              className={`group flex min-h-[92px] items-center justify-between gap-4 rounded-2xl border p-6 text-left transition-colors ${
                chapter.fullWidth ? 'sm:col-span-2' : ''
              } ${
                chapter.open
                  ? 'border-sky-600 bg-white text-slate-900 hover:bg-sky-50/40'
                  : 'border-slate-200 bg-slate-100/90 text-slate-500 cursor-not-allowed'
              }`}
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <div
                  className={`flex h-11 w-11 items-center justify-center rounded-xl shrink-0 ${
                    chapter.open
                      ? 'bg-sky-50 text-sky-700'
                      : 'bg-slate-200/80 text-slate-500'
                  }`}
                >
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <span
                    className={`block font-display text-lg font-bold leading-snug ${
                      chapter.open ? 'text-slate-900' : 'text-slate-600'
                    }`}
                  >
                    {chapter.title}
                  </span>
                  {!chapter.open && (
                    <span className="mt-0.5 block text-xs font-medium text-slate-500">
                      {tr('En construction', 'Under construction')}
                    </span>
                  )}
                </div>
              </div>

              <div className="shrink-0">
                {chapter.open ? (
                  <ArrowRight
                    className="h-5 w-5 text-sky-700 transition-transform group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                ) : (
                  <Lock className="h-5 w-5 text-slate-400" aria-hidden="true" />
                )}
              </div>
            </button>
          );
        })}
      </section>

      {/* DERNIER BOUTON : ÉVALUATION FINALE (VERROUILLÉ POUR L'INSTANT) */}
      <section aria-label={tr('Évaluation finale', 'Final Evaluation')}>
        <button
          type="button"
          disabled={!projectOpen}
          onClick={onOpenProject}
          className={`flex min-h-[84px] w-full items-center justify-between gap-4 rounded-2xl border p-6 text-left transition-colors ${
            projectOpen
              ? 'border-emerald-600 bg-white text-slate-900 hover:bg-emerald-50/40'
              : 'border-slate-200 bg-slate-100/90 text-slate-500 cursor-not-allowed'
          }`}
        >
          <div className="flex items-center gap-3.5">
            <div
              className={`flex h-11 w-11 items-center justify-center rounded-xl shrink-0 ${
                projectOpen
                  ? 'bg-emerald-50 text-emerald-700'
                  : 'bg-slate-200/80 text-slate-500'
              }`}
            >
              <ClipboardCheck className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <span
                className={`block font-display text-lg font-bold ${
                  projectOpen ? 'text-slate-900' : 'text-slate-600'
                }`}
              >
                {tr('Évaluation finale', 'Final Evaluation')}
              </span>
              {!projectOpen && (
                <span className="mt-0.5 block text-xs font-medium text-slate-500">
                  {tr('Verrouillé pour l’instant · En construction', 'Locked for now · Under construction')}
                </span>
              )}
            </div>
          </div>

          <div className="shrink-0">
            {projectOpen ? (
              <ArrowRight className="h-5 w-5 text-emerald-700" aria-hidden="true" />
            ) : (
              <Lock className="h-5 w-5 text-slate-400" aria-hidden="true" />
            )}
          </div>
        </button>
      </section>
    </main>
  );
};
