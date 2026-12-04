import React, { useMemo, useState } from 'react';
import { ArrowLeft, Brain, Coins, FlaskConical, Moon } from 'lucide-react';
import {
  AthleteProfile,
  CompetencyId,
  ModuleProgressId,
  StudentProgressRecord,
  ThematicModuleId
} from '../types/game';
import { ExerciseRunner } from './ExerciseRunner';
import { ScientificCalculator } from './ScientificCalculator';
import { getModuleExercises, getThematicModules } from '../i18n/curriculumEn';
import { useLang } from '../i18n/LanguageContext';

interface ThematicModuleViewProps {
  moduleId: ThematicModuleId;
  athletes: AthleteProfile[];
  progress: StudentProgressRecord | null;
  canSyncProgress: boolean;
  onSaveModuleProgress: (
    moduleId: ModuleProgressId,
    completedQuestions: number,
    totalQuestions: number,
    correctFirstTry: number,
    completed: boolean,
    completedExerciseIds?: string[],
    touchedCompetencyIds?: CompetencyId[]
  ) => Promise<void>;
  onBack: () => void;
}

export const ThematicModuleView: React.FC<ThematicModuleViewProps> = ({
  moduleId,
  athletes,
  progress,
  canSyncProgress,
  onSaveModuleProgress,
  onBack
}) => {
  const { lang, tr } = useLang();
  const allMods = useMemo(() => getThematicModules(lang), [lang]);
  const allExercises = useMemo(() => getModuleExercises(lang), [lang]);

  const mod = useMemo(
    () => allMods.find((m) => m.id === moduleId) ?? allMods[0],
    [allMods, moduleId]
  );

  const exercises = useMemo(() => allExercises[mod.id] ?? [], [allExercises, mod.id]);

  // Sommeil & Récupération active simulator
  const [sleepHours, setSleepHours] = useState(8.5);
  const [screensBeforeBed, setScreensBeforeBed] = useState(false);
  const [hardSessions, setHardSessions] = useState(4);
  const [activeRecupDays, setActiveRecupDays] = useState(1);
  const [restDays, setRestDays] = useState(2);

  // Santé mentale simulator
  const [stressLevel, setStressLevel] = useState(45);
  const [hasMentalRoutine, setHasMentalRoutine] = useState(true);

  // Écosystème financier & social comparator
  const [compareAthA, setCompareAthA] = useState(athletes[2]?.id ?? athletes[0]?.id ?? '');
  const [compareAthB, setCompareAthB] = useState(athletes[15]?.id ?? athletes[1]?.id ?? '');

  const effectiveSleep = Math.max(4, sleepHours - (screensBeforeBed ? 1 : 0));
  const sleepVerdict =
    effectiveSleep >= 8 && effectiveSleep <= 10
      ? { label: tr('Récupération optimale (8–10h)', 'Optimal recovery (8–10h)'), tone: 'text-emerald-700' }
      : effectiveSleep < 8
      ? { label: tr('Dette de sommeil : la Fatigue cumulée augmente', 'Sleep debt: Accumulated Fatigue rises'), tone: 'text-amber-700' }
      : { label: tr('Longue nuit de récupération', 'Extended recovery sleep'), tone: 'text-sky-700' };

  const totalDays = hardSessions + activeRecupDays + restDays;
  const recupVerdict =
    restDays === 0
      ? tr(
          'Danger : aucun jour de repos complet dans la semaine (risque de surcharge).',
          'Warning: zero full rest days in the week (overload risk).'
        )
      : hardSessions >= 5 && restDays <= 1
      ? tr(
          'Charge élevée : veille à placer une séance légère de récupération active.',
          'High load: make sure to include a light active recovery session.'
        )
      : tr(
          'Équilibre sain entre stimulation (Charge) et assimilation (Repos + Récupération active).',
          'Healthy balance between stimulus (Load) and recovery (Rest + Active Recovery).'
        );

  const effectiveStress = Math.max(5, stressLevel - (hasMentalRoutine ? 20 : 0));
  const mentalVerdict =
    effectiveStress < 25
      ? tr(
          'Sous-activation : manque de tension mobilisatrice avant le départ.',
          'Under-arousal: insufficient readiness before start.'
        )
      : effectiveStress <= 60
      ? tr(
          'Zone optimale : vigilance, concentration et maîtrise du geste.',
          'Optimal zone: alertness, focus and crisp execution.'
        )
      : tr(
          'Surcharge mentale : risque de crispation ou de perte de lucidité.',
          'Mental overload: risk of tension or poor decisions.'
        );

  const athA = athletes.find((a) => a.id === compareAthA) ?? athletes[0];
  const athB = athletes.find((a) => a.id === compareAthB) ?? athletes[1] ?? athletes[0];

  const Icon =
    moduleId === 'mod_sommeil_recup'
      ? Moon
      : moduleId === 'mod_mental'
      ? Brain
      : Coins;

  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <p className="font-mono text-xs font-semibold text-sky-700">
            {tr('Chapitre', 'Chapter')} {mod.number + 1} · {mod.competencyTag}
          </p>
          <h1 className="mt-1 font-display text-2xl font-bold text-slate-900 sm:text-3xl inline-flex items-center gap-2.5">
            <Icon className="h-6 w-6 text-sky-700" aria-hidden="true" />
            {mod.title}
          </h1>
          <p className="mt-1 text-sm text-slate-600">{mod.shortSubtitle}</p>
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

      {/* COURSE SYNTHESIS CARDS */}
      <section className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
        {mod.lessons.map((lesson) => (
          <article key={lesson.title} className="rounded-2xl border border-slate-200 bg-white p-5">
            <h2 className="font-display text-base font-bold text-slate-900">{lesson.title}</h2>
            <p className="mt-1 text-xs font-semibold text-sky-800">{lesson.summary}</p>
            <ul className="mt-3 space-y-1.5 text-xs leading-relaxed text-slate-600 list-disc pl-4">
              {lesson.highlights.map((h) => (
                <li key={h}>{h}</li>
              ))}
            </ul>
          </article>
        ))}
      </section>

      {/* INTERACTIVE LAB */}
      <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2">
            <FlaskConical className="h-4 w-4 text-sky-700" aria-hidden="true" />
            <h2 className="font-display text-lg font-bold text-slate-900">
              {tr('Simulateur', 'Simulator')} · {mod.title}
            </h2>
          </div>
          <ScientificCalculator
            contextHint={
              moduleId === 'mod_finance'
                ? tr(
                    'Calculatrice S31 : Revenu net = Brut × (1 − Impôt%) · Exposants x², xʸ disponibles',
                    'S31 Calculator: Net income = Gross × (1 − Tax%) · x², xʸ exponents ready'
                  )
                : moduleId === 'mod_sommeil_recup'
                ? tr(
                    'Calculatrice : cumul ou dette d’heures de sommeil et charge hebdomadaire',
                    'Calculator: weekly sleep totals or sleep debt'
                  )
                : tr(
                    'Calculatrice avec exposants x², xʸ et pourcentages (%)',
                    'Calculator with x², xʸ exponents and percentages (%)'
                  )
            }
          />
        </div>

        {moduleId === 'mod_sommeil_recup' && (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 text-xs">
            <div className="space-y-4">
              <div>
                <div className="flex justify-between font-semibold text-slate-800 tabular-nums">
                  <label htmlFor="sleep-slider">{tr('Temps passé au lit', 'Time in bed')}</label>
                  <span className="font-mono text-sky-700">
                    {sleepHours.toFixed(1)} {tr('h / nuit', 'h / night')}
                  </span>
                </div>
                <input
                  id="sleep-slider"
                  type="range"
                  min={5}
                  max={11}
                  step={0.5}
                  value={sleepHours}
                  onChange={(e) => setSleepHours(Number(e.target.value))}
                  className="mt-1 w-full accent-sky-700"
                />
              </div>

              <label className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-slate-200 p-3">
                <input
                  type="checkbox"
                  checked={screensBeforeBed}
                  onChange={(e) => setScreensBeforeBed(e.target.checked)}
                  className="h-4 w-4 rounded text-sky-700"
                />
                <span className="font-medium text-slate-800">
                  {tr(
                    'Écrans avant le coucher (−1h de sommeil effectif)',
                    'Screens before bed (−1h effective sleep)'
                  )}
                </span>
              </label>

              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 space-y-1 tabular-nums">
                <p className="text-slate-500">
                  {tr('Sommeil récupérateur estimé', 'Estimated restorative sleep')}
                </p>
                <p className="font-mono text-xl font-bold text-slate-900">
                  {effectiveSleep.toFixed(1)} h
                </p>
                <p className={`font-semibold ${sleepVerdict.tone}`}>{sleepVerdict.label}</p>
              </div>
            </div>

            <div className="space-y-3">
              <div>
                <div className="flex justify-between font-semibold tabular-nums">
                  <span>{tr('Séances intenses / semaine', 'Hard sessions / week')}</span>
                  <span className="font-mono text-sky-700">{hardSessions} {tr('j', 'd')}</span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={6}
                  value={hardSessions}
                  onChange={(e) => setHardSessions(Number(e.target.value))}
                  className="w-full accent-sky-700"
                />
              </div>
              <div>
                <div className="flex justify-between font-semibold tabular-nums">
                  <span>
                    {tr(
                      'Récupération active (marche, vélo doux, étirements)',
                      'Active recovery (walking, easy spin, stretching)'
                    )}
                  </span>
                  <span className="font-mono text-emerald-700">{activeRecupDays} {tr('j', 'd')}</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={3}
                  value={activeRecupDays}
                  onChange={(e) => setActiveRecupDays(Number(e.target.value))}
                  className="w-full accent-emerald-700"
                />
              </div>
              <div>
                <div className="flex justify-between font-semibold tabular-nums">
                  <span>{tr('Jours de repos complet', 'Full rest days')}</span>
                  <span className="font-mono text-slate-900">{restDays} {tr('j', 'd')}</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={3}
                  value={restDays}
                  onChange={(e) => setRestDays(Number(e.target.value))}
                  className="w-full accent-slate-700"
                />
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 space-y-1">
                <p className="font-mono font-bold text-slate-900 tabular-nums">
                  {tr('Planification', 'Weekly total')}: {totalDays} {tr('jours', 'days')}
                </p>
                <p className="text-slate-700 leading-relaxed">{recupVerdict}</p>
              </div>
            </div>
          </div>
        )}

        {moduleId === 'mod_mental' && (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 items-center text-xs">
            <div className="space-y-3">
              <div>
                <div className="flex justify-between font-semibold tabular-nums">
                  <span>
                    {tr('Pression / stress ressenti avant compétition', 'Pre-competition stress level')}
                  </span>
                  <span className="font-mono text-amber-700">{stressLevel} / 100</span>
                </div>
                <input
                  type="range"
                  min={10}
                  max={100}
                  value={stressLevel}
                  onChange={(e) => setStressLevel(Number(e.target.value))}
                  className="w-full accent-amber-600"
                />
              </div>

              <label className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-slate-200 p-3">
                <input
                  type="checkbox"
                  checked={hasMentalRoutine}
                  onChange={(e) => setHasMentalRoutine(e.target.checked)}
                  className="h-4 w-4 rounded text-sky-700"
                />
                <span className="font-medium text-slate-800">
                  {tr(
                    'Routine respiratoire + coupure réseaux la veille (−20 pts pression)',
                    'Breathing routine + evening social cutoff (−20 pressure pts)'
                  )}
                </span>
              </label>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-2 tabular-nums">
              <p className="text-slate-500">{tr('Stress régulé', 'Regulated stress')}</p>
              <p className="font-mono text-2xl font-bold text-slate-900">{effectiveStress} / 100</p>
              <p className="font-semibold text-sky-900">{mentalVerdict}</p>
            </div>
          </div>
        )}

        {moduleId === 'mod_finance' && athA && athB && (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 text-xs">
            {[
              { label: tr('Athlète A', 'Athlete A'), val: athA.id, setter: setCompareAthA, ath: athA },
              { label: tr('Athlète B', 'Athlete B'), val: athB.id, setter: setCompareAthB, ath: athB }
            ].map((slot) => (
              <div
                key={slot.label}
                className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-2 tabular-nums"
              >
                <label className="block font-bold text-slate-800">{slot.label}</label>
                <select
                  value={slot.val}
                  onChange={(e) => slot.setter(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                >
                  {athletes.map((a) => (
                    <option key={a.id} value={a.id}>
                      #{a.ficheNumber ?? ''} {a.name} · {a.level} ({a.sport})
                    </option>
                  ))}
                </select>
                <p>
                  <span className="text-slate-500">{tr('Niveau & volume :', 'Level & load:')}</span>{' '}
                  <strong>{slot.ath.level}</strong> · {slot.ath.frequency}
                </p>
                <p>
                  <span className="text-slate-500">{tr('Revenu annuel (S31) :', 'Annual income (S31):')}</span>{' '}
                  <strong className="font-mono text-slate-900">
                    {slot.ath.annualIncomeLabel ?? tr('Non précisé', 'Not specified')}
                  </strong>
                </p>
                <p>
                  <span className="text-slate-500">{tr('Impôt simplifié :', 'Simplified tax:')}</span>{' '}
                  <strong>~{slot.ath.taxRatePct ?? 45}%</strong>
                  {slot.ath.profession ? ` · ${tr('Métier', 'Job')}: ${slot.ath.profession}` : ''}
                </p>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* 5 SEQUENTIAL, VARIED, UNSEEN EXERCISES */}
      <ExerciseRunner
        moduleId={mod.id}
        exercises={exercises}
        progress={progress}
        canSyncProgress={canSyncProgress}
        onSyncProgress={onSaveModuleProgress}
      />
    </main>
  );
};
