import React, { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, KeyRound, Lock, ShieldAlert, UserCheck } from 'lucide-react';
import { CadenasModule, ParcoursId, TeacherConfig } from '../types/game';
import { PARCOURS_LIST } from '../data/cadenas';
import { useLang } from '../i18n/LanguageContext';

interface HeroSetupProps {
  activeCadenas: CadenasModule[];
  config: TeacherConfig;
  defaultStudentName?: string;
  defaultStudentClass?: string;
  defaultStudentEmail?: string;
  onStartMission: (
    studentName: string,
    studentClass: string,
    chosenParcours?: ParcoursId
  ) => void;
  onViewAthletes: () => void;
  onBackHome: () => void;
}

export const HeroSetup: React.FC<HeroSetupProps> = ({
  activeCadenas,
  config,
  defaultStudentName = '',
  defaultStudentClass = '',
  defaultStudentEmail = '',
  onStartMission,
  onViewAthletes,
  onBackHome
}) => {
  const { tr } = useLang();
  const [studentName, setStudentName] = useState(defaultStudentName);
  const [studentClass, setStudentClass] = useState(
    defaultStudentClass || config.classes[0] || '4e A'
  );
  const [chosenParcours, setChosenParcours] = useState<ParcoursId>('A');
  const [formError, setFormError] = useState('');
  const [imageError, setImageError] = useState(false);

  useEffect(() => {
    if (defaultStudentName && !studentName) {
      setStudentName(defaultStudentName);
    }
  }, [defaultStudentName, studentName]);

  useEffect(() => {
    if (defaultStudentClass) {
      setStudentClass(defaultStudentClass);
    }
  }, [defaultStudentClass]);

  const selectedClass = config.classes.includes(studentClass)
    ? studentClass
    : config.classes[0] ?? '4e A';

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = studentName.trim();
    if (cleaned.length < 2) {
      setFormError(
        tr(
          'Indique ton prénom et ton nom pour démarrer l’évasion.',
          'Enter your first and last name to start the escape game.'
        )
      );
      return;
    }
    setFormError('');
    onStartMission(
      cleaned,
      selectedClass,
      config.parcoursAssignment === 'choice' ? chosenParcours : undefined
    );
  };

  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:py-10">
      <div className="mb-4">
        <button
          type="button"
          onClick={onBackHome}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          {tr('Retour au programme annuel', 'Back to annual program')}
        </button>
      </div>

      <section className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12">
        <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 lg:col-span-7">
          <div>
            <p className="text-xs font-semibold tracking-wide text-sky-700">
              {tr(
                'Évaluation Escape Game · Niveau 4e · Toutes compétences (C1–C6)',
                'Escape Game Assessment · Grade 8 · All Competencies (C1–C6)'
              )}
            </p>
            <h1 className="mt-3 font-display text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl [text-wrap:balance]">
              {tr(
                'Escape Game : Débloque le coffre de la performance',
                'Escape Game: Unlock the Performance Vault'
              )}
            </h1>
            <p className="mt-3 max-w-2xl text-base leading-relaxed text-slate-600">
              {tr(
                `Résous chaque énigme pour déverrouiller les cadenas et découvrir le code secret final. Attention : chaque erreur bloque le verrou pendant ${config.penaltyCooldownSec} secondes et ajoute +${config.penaltyTimeSec} secondes à ton chrono !`,
                `Solve each puzzle to unlock the padlocks and reveal the final secret code. Watch out: each mistake locks the padlock for ${config.penaltyCooldownSec} seconds and adds +${config.penaltyTimeSec} seconds to your timer!`
              )}
            </p>

            {/* Clean unboxed metadata strip (no points!) */}
            <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 border-y border-slate-100 py-3 text-xs font-medium text-slate-600 tabular-nums">
              <span className="inline-flex items-center gap-1.5">
                <Lock className="h-3.5 w-3.5 text-sky-700" aria-hidden="true" />
                {tr(`${activeCadenas.length} cadenas à ouvrir`, `${activeCadenas.length} locks to open`)}
              </span>
              <span aria-hidden="true" className="text-slate-300">·</span>
              <span className="inline-flex items-center gap-1.5">
                <ShieldAlert className="h-3.5 w-3.5 text-amber-700" aria-hidden="true" />
                {tr(
                  `Pénalité d’erreur : ${config.penaltyCooldownSec}s d’attente (+${config.penaltyTimeSec}s)`,
                  `Error penalty: ${config.penaltyCooldownSec}s cooldown (+${config.penaltyTimeSec}s)`
                )}
              </span>
              <span aria-hidden="true" className="text-slate-300">·</span>
              <span className="inline-flex items-center gap-1.5">
                <KeyRound className="h-3.5 w-3.5 text-emerald-700" aria-hidden="true" />
                {config.parcoursAssignment === 'auto'
                  ? tr('3 parcours anti-copie (A, B, C)', '3 anti-cheat tracks (A, B, C)')
                  : config.parcoursAssignment === 'choice'
                  ? tr('Parcours au choix', 'Choice of track')
                  : `${tr('Parcours', 'Track')} ${config.parcoursAssignment}`}
              </span>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            {defaultStudentEmail && (
              <p className="text-xs font-medium text-emerald-700">
                {tr('Connecté avec Google :', 'Signed in with Google:')} {defaultStudentEmail}
              </p>
            )}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="sm:col-span-2">
                <label htmlFor="student-name" className="block text-sm font-semibold text-slate-800">
                  {tr('Prénom et Nom de l’élève', 'Student First & Last Name')}
                </label>
                <input
                  id="student-name"
                  type="text"
                  value={studentName}
                  onChange={(e) => {
                    setStudentName(e.target.value);
                    if (formError) setFormError('');
                  }}
                  placeholder={tr('Ex. Camille Roy', 'e.g. Alex Taylor')}
                  className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-sky-600 focus:outline-none focus:ring-2 focus:ring-sky-600/20"
                />
              </div>

              <div>
                <label htmlFor="student-class" className="block text-sm font-semibold text-slate-800">
                  {tr('Classe', 'Class')}
                </label>
                <select
                  id="student-class"
                  value={selectedClass}
                  onChange={(e) => setStudentClass(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-sky-600 focus:outline-none focus:ring-2 focus:ring-sky-600/20"
                >
                  {config.classes.map((cls) => (
                    <option key={cls} value={cls}>
                      {cls}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {config.parcoursAssignment === 'choice' && (
              <div>
                <p className="block text-sm font-semibold text-slate-800 mb-1.5">
                  {tr('Choisis ton dossier d’athlète', 'Choose your athlete file')}
                </p>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                  {PARCOURS_LIST.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => setChosenParcours(p.id)}
                      className={`rounded-xl border p-3 text-left text-xs transition-colors ${
                        chosenParcours === p.id
                          ? 'border-sky-700 bg-sky-50 font-semibold text-slate-900'
                          : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      <span className="block font-display text-sm font-bold">
                        {tr('Parcours', 'Track')} {p.id}
                      </span>
                      <span className="text-slate-600">{p.label.replace(/^Parcours [ABC] · /, '')}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {formError && (
              <p role="alert" className="text-sm font-medium text-red-700">
                {formError}
              </p>
            )}

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="submit"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-sky-700 px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-sky-800 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600"
              >
                {tr('Commencer la mission', 'Start Mission')}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
              {config.showAthleteProfilesToStudents && (
                <button
                  type="button"
                  onClick={onViewAthletes}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0"
                >
                  <UserCheck className="h-4 w-4 text-slate-500" aria-hidden="true" />
                  {tr('Consulter les profils d’athlètes', 'View Athlete Profiles')}
                </button>
              )}
            </div>
          </form>
        </div>

        {/* Hero Visual Panel */}
        <div className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white lg:col-span-5">
          <div className="relative h-64 w-full bg-slate-100 lg:h-full lg:min-h-[340px]">
            {!imageError ? (
              <img
                src="/src/assets/images/hero_sports_nutrition_1795218267644.jpg"
                alt={tr(
                  'Poste de préparation nutritionnelle d’athlète avec repas équilibré, gourde d’eau, chronomètre et carnet de suivi',
                  'Athlete nutrition prep station with balanced meal, water bottle, stopwatch and logbook'
                )}
                referrerPolicy="no-referrer"
                onError={() => setImageError(true)}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full w-full flex-col items-center justify-center bg-slate-100 p-6 text-center">
                <KeyRound className="h-10 w-10 text-sky-700" aria-hidden="true" />
                <p className="mt-2 font-display text-base font-semibold text-slate-800">
                  {tr('Laboratoire Nutrition & Performance', 'Nutrition & Performance Lab')}
                </p>
              </div>
            )}
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/85 via-slate-950/45 to-transparent p-5 text-white">
              <p className="text-xs font-medium text-sky-200">
                {tr('3 parcours différents · Même niveau d’exigence', '3 different tracks · Same challenge level')}
              </p>
              <p className="mt-1 text-sm font-semibold leading-snug">
                {tr(
                  'Pas de points affichés : déverrouille chaque cadenas le plus vite possible sans erreur.',
                  'No points displayed: unlock each padlock as quickly as possible with no mistakes.'
                )}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Active Cadenas Program Overview Strip */}
      <section className="mt-10">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="font-display text-xl font-semibold text-slate-900">
            {tr(`Les ${activeCadenas.length} cadenas à ouvrir`, `The ${activeCadenas.length} Locks to Open`)}
          </h2>
          <p className="text-xs text-slate-500">
            {tr(
              'Les chiffres du code final changent selon ton parcours (A, B ou C)',
              'The final code digits vary depending on your track (A, B, or C)'
            )}
          </p>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {activeCadenas.map((cad, idx) => (
            <div
              key={cad.id}
              className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-4"
            >
              <div>
                <p className="font-mono text-xs font-semibold text-sky-700 tabular-nums">
                  {tr('Cadenas', 'Lock')} 0{idx + 1} · {cad.challenges.length} {tr('énigmes', 'puzzles')}
                </p>
                <h3 className="mt-1.5 font-display text-base font-semibold text-slate-900 leading-snug">
                  {cad.title.replace(/^Cadenas \d+ · /, '')}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                  {cad.subtitle}
                </p>
              </div>
              <p className="mt-4 border-t border-slate-100 pt-2.5 text-[11px] font-medium text-slate-500">
                {cad.curriculumTag}
              </p>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
};
