import React from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  ClipboardCheck,
  KeyRound,
  LogOut,
  ShieldCheck,
  UserCheck
} from 'lucide-react';
import {
  AuthUserState,
  CompetencyLevel,
  StudentProgressRecord,
  TeacherConfig,
  ThematicModuleId,
  UnitId
} from '../types/game';
import { getCompetencies, getCurriculumUnits, getThematicModules } from '../i18n/curriculumEn';
import { MODULE_EXERCISES } from '../data/exercises';
import { GoogleSignInButton } from './GoogleSignInButton';
import { useLang } from '../i18n/LanguageContext';

interface StudentSpaceViewProps {
  config: TeacherConfig;
  authUser: AuthUserState | null;
  guestIdentity: { name: string; studentClass: string };
  detectedClassroomClass: string | null;
  progress: StudentProgressRecord | null;
  authBusy: boolean;
  onGoogleSignIn: () => void;
  onGoogleSignOut: () => void;
  onOpenUnit: (unitId: UnitId) => void;
  onOpenThematicModule: (moduleId: ThematicModuleId) => void;
  onOpenProject: () => void;
  onOpenEscapeGame: () => void;
  onBack: () => void;
}

export const StudentSpaceView: React.FC<StudentSpaceViewProps> = ({
  config,
  authUser,
  guestIdentity,
  detectedClassroomClass,
  progress,
  authBusy,
  onGoogleSignIn,
  onGoogleSignOut,
  onOpenUnit,
  onOpenThematicModule,
  onOpenProject,
  onOpenEscapeGame,
  onBack
}) => {
  const { lang, tr } = useLang();

  const levelMeta: Record<CompetencyLevel, { label: string; style: string }> = {
    non_evalue: { label: tr('Non évalué', 'Not assessed'), style: 'text-slate-500' },
    en_cours: { label: tr('En cours d’acquisition', 'Developing'), style: 'text-amber-700 font-semibold' },
    maitrise: { label: tr('Maîtrisé', 'Mastered'), style: 'text-emerald-700 font-semibold' },
    depasse: { label: tr('Dépassé / Expert', 'Exceeding / Expert'), style: 'text-sky-700 font-bold' }
  };

  const displayName =
    authUser?.displayName || guestIdentity.name || tr('Élève non identifié', 'Unidentified student');
  const displayClass =
    detectedClassroomClass || progress?.studentClass || guestIdentity.studentClass || '—';

  const units = getCurriculumUnits(lang);
  const thematics = getThematicModules(lang);
  const competencies = getCompetencies(lang);

  const moduleRows = [
    ...units.map((u) => ({
      id: u.id,
      kind: 'unit' as const,
      label:
        u.id === 'unit1'
          ? tr('1. La performance sportive', '1. Sports Performance')
          : tr(`2. Alimentation & Nutrition · Unité ${u.number}`, `2. Food & Nutrition · Unit ${u.number}`),
      title: u.title
    })),
    ...thematics.map((m) => ({
      id: m.id,
      kind: 'thematic' as const,
      label: `${m.number + 1}. ${m.title}`,
      title: m.shortSubtitle
    }))
  ];

  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <p className="font-mono text-xs font-semibold text-sky-700">
            {tr(
              'Tableau de bord élève · Suivi annuel & Compétences',
              'Student Dashboard · Annual Progress & Competencies'
            )}
          </p>
          <h1 className="mt-1 font-display text-2xl font-bold text-slate-900 sm:text-3xl">
            {tr('Mon espace d’apprentissage', 'My Learning Space')}
          </h1>
        </div>

        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 whitespace-nowrap shrink-0"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          {tr('Retour à l’accueil', 'Back to Home')}
        </button>
      </div>

      {/* IDENTITY BANNER */}
      <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            {authUser?.photoURL ? (
              <img
                src={authUser.photoURL}
                alt={displayName}
                referrerPolicy="no-referrer"
                className="h-12 w-12 rounded-full border border-slate-200 object-cover"
              />
            ) : (
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-sky-100 text-sky-800">
                <UserCheck className="h-5 w-5" aria-hidden="true" />
              </div>
            )}
            <div>
              <h2 className="font-display text-lg font-bold text-slate-900">{displayName}</h2>
              <p className="text-xs text-slate-600">
                {tr('Classe :', 'Class:')} <strong className="text-slate-900">{displayClass}</strong>
                {authUser?.email
                  ? ` · ${authUser.email}`
                  : tr(' · Mode classe rapide', ' · Quick class mode')}
              </p>
            </div>
          </div>

          {authUser ? (
            <button
              type="button"
              onClick={onGoogleSignOut}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              {tr('Déconnexion Google', 'Google Sign Out')}
            </button>
          ) : (
            <GoogleSignInButton
              label={
                authBusy
                  ? tr('Connexion…', 'Signing in…')
                  : tr('Connecter mon compte Google Classroom', 'Connect Google Classroom account')
              }
              onClick={onGoogleSignIn}
              disabled={authBusy}
            />
          )}
        </div>
      </section>

      {/* MODULES PROGRESS */}
      <section className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-7">
          <h2 className="font-display text-lg font-bold text-slate-900">
            {tr('Avancement sur l’ensemble du programme', 'Overall Course Progress')}
          </h2>

          <div className="mt-4 space-y-3">
            {moduleRows.map((row) => {
              const entry = progress?.units?.[row.id];
              const total = entry?.totalQuestions ?? MODULE_EXERCISES[row.id]?.length ?? 5;
              const done = entry?.completedExerciseIds?.length ?? entry?.completedQuestions ?? 0;
              const pct = entry ? entry.scorePct : 0;
              const isOpen = config.unlockedGates.includes(row.id);

              return (
                <div
                  key={row.id}
                  className="rounded-xl border border-slate-200 p-4 space-y-2"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <div>
                      <span className="font-bold text-slate-900">{row.label}</span>
                      <p className="text-[11px] text-slate-500">{row.title}</p>
                    </div>
                    <div className="flex items-center gap-3 tabular-nums">
                      <span className="font-mono font-semibold text-sky-700">
                        {entry ? `${done}/${total} ${tr('ex.', 'ex.')} (${pct}%)` : `0/5 ${tr('ex.', 'ex.')}`}
                      </span>
                      {isOpen && (
                        <button
                          type="button"
                          onClick={() =>
                            row.kind === 'unit'
                              ? onOpenUnit(row.id)
                              : onOpenThematicModule(row.id)
                          }
                          className="rounded-lg border border-slate-300 bg-white px-2.5 py-1 font-semibold text-slate-800 hover:bg-slate-50"
                        >
                          {tr('Ouvrir', 'Open')}
                        </button>
                      )}
                    </div>
                  </div>
                  <progress
                    value={Math.round((done / total) * 100)}
                    max={100}
                    className={`h-2 w-full overflow-hidden rounded-full [&::-webkit-progress-bar]:bg-slate-100 [&::-webkit-progress-value]:rounded-full ${
                      entry?.completed
                        ? '[&::-webkit-progress-value]:bg-emerald-600 [&::-moz-progress-bar]:bg-emerald-600'
                        : '[&::-webkit-progress-value]:bg-sky-600 [&::-moz-progress-bar]:bg-sky-600'
                    }`}
                  />
                </div>
              );
            })}
          </div>

          {/* Fiche Sportif + Projet Final + Escape Game summary */}
          <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 text-xs">
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-1.5">
              <p className="font-bold text-slate-900">
                {tr('Unité 1 · Ma fiche de sportif', 'Unit 1 · My Athlete Profile')}
              </p>
              {progress?.athleteSheet ? (
                <>
                  <p className="text-emerald-700 font-semibold inline-flex items-center gap-1">
                    <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                    {tr('Remise', 'Submitted')} ({progress.athleteSheet.sport})
                  </p>
                  <p className="text-slate-600">
                    {progress.athleteSheet.age ? `${progress.athleteSheet.age} ${tr('ans', 'yrs')} · ` : ''}
                    {progress.athleteSheet.heightCm ? `${progress.athleteSheet.heightCm} cm · ` : ''}
                    {progress.athleteSheet.weightKg ? `${progress.athleteSheet.weightKg} kg · ` : ''}
                    {tr('Sommeil', 'Sleep')}: {progress.athleteSheet.sleepHours}h · {tr('Levier', 'Lever')}:{' '}
                    {progress.athleteSheet.mainLever}
                  </p>
                </>
              ) : (
                <p className="text-slate-500">
                  {tr('Débloquée après les 5 exercices de l’Unité 1.', 'Unlocks after all 5 Unit 1 exercises.')}
                </p>
              )}
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-2">
              <p className="font-bold text-slate-900">
                {tr('Évaluation finale · Dossier Coach 360°', 'Final Evaluation · 360° Coach Dossier')}
              </p>
              {progress?.capstoneProject ? (
                <p className="text-emerald-700 font-semibold inline-flex items-center gap-1">
                  <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                  {tr('Remis pour', 'Submitted for')} {progress.capstoneProject.athleteName}
                </p>
              ) : (
                <p className="text-slate-500">{tr('En attente de remise.', 'Pending submission.')}</p>
              )}
              {config.unlockedGates.includes('project') && (
                <button
                  type="button"
                  onClick={onOpenProject}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 hover:underline"
                >
                  <ClipboardCheck className="h-3.5 w-3.5" aria-hidden="true" />
                  {tr('Accéder au projet', 'Open project')}
                </button>
              )}
            </div>
          </div>

          {config.unlockedGates.includes('escape') && (
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-900 p-4 text-white">
              <div>
                <p className="text-xs font-semibold text-sky-300">
                  {tr('Évaluation Escape Game', 'Escape Game Assessment')}
                </p>
                <p className="text-sm font-bold">
                  {tr('Prêt(e) à déverrouiller les 5 cadenas ?', 'Ready to unlock all 5 padlocks?')}
                </p>
              </div>
              <button
                type="button"
                onClick={onOpenEscapeGame}
                className="inline-flex items-center gap-1.5 rounded-lg bg-white px-4 py-2 text-xs font-semibold text-slate-900 hover:bg-slate-100"
              >
                <KeyRound className="h-3.5 w-3.5" aria-hidden="true" />
                {tr('Lancer l’Escape Game', 'Start Escape Game')}
              </button>
            </div>
          )}
        </div>

        {/* COMPETENCIES MATRIX C1–C6 */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-5">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
            <ShieldCheck className="h-4 w-4 text-emerald-700" aria-hidden="true" />
            <h2 className="font-display text-lg font-bold text-slate-900">
              {tr('Validation des compétences (C1–C6)', 'Competency Validation (C1–C6)')}
            </h2>
          </div>
          <p className="mt-1.5 text-xs text-slate-600">
            {tr(
              'Chaque exercice réussi met à jour ton profil, puis ton enseignant valide ou ajuste officiellement chaque compétence.',
              'Each completed exercise updates your profile, and your teacher officially validates each competency.'
            )}
          </p>

          <div className="mt-4 space-y-3">
            {competencies.map((comp) => {
              const val = progress?.competencies?.[comp.id];
              const level: CompetencyLevel = val?.level ?? 'non_evalue';
              const meta = levelMeta[level];
              return (
                <div
                  key={comp.id}
                  className="rounded-xl border border-slate-200 p-3.5 text-xs space-y-1.5"
                >
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="font-mono font-bold text-slate-900">
                      {comp.code} · {comp.title}
                    </span>
                    <span className="text-[11px] text-slate-500 shrink-0">{comp.unitLabel}</span>
                  </div>
                  <p className="text-slate-600 leading-relaxed">{comp.description}</p>
                  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-2">
                    <span className={meta.style}>{meta.label}</span>
                    {val?.validatedAt && (
                      <span className="text-[11px] text-slate-500">
                        {tr('Validé par l’enseignant', 'Validated by teacher')}
                      </span>
                    )}
                  </div>
                  {val?.teacherComment && (
                    <p className="rounded-lg bg-slate-50 p-2 text-[11px] text-slate-700">
                      {tr('Commentaire', 'Comment')}: {val.teacherComment}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </main>
  );
};
