import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ChevronDown,
  ChevronUp,
  Droplets,
  FlaskConical,
  Lock,
  Save,
  Sliders,
  Sparkles,
  UserPlus
} from 'lucide-react';
import {
  AthleteProfile,
  CompetencyId,
  ModuleProgressId,
  PerformancePhaseId,
  StudentAthleteSheet,
  StudentProgressRecord,
  UnitId
} from '../types/game';
import { calculateDEJ, calculateIMC, calculateMB } from '../data/athletes';
import { PANORAMA_REGIMES } from '../data/regimes';
import { ExerciseRunner } from './ExerciseRunner';
import { ScientificCalculator } from './ScientificCalculator';
import { getCurriculumUnits, getModuleExercises } from '../i18n/curriculumEn';
import { Lang, useLang } from '../i18n/LanguageContext';

const SPORT_OPTIONS: { value: string; en: string }[] = [
  { value: 'Athlétisme / Course', en: 'Track & Field / Running' },
  { value: 'Basketball', en: 'Basketball' },
  { value: 'Badminton / Tennis', en: 'Badminton / Tennis' },
  { value: 'CrossFit / Musculation', en: 'CrossFit / Strength' },
  { value: 'Cyclisme / VTT', en: 'Cycling / Mountain Bike' },
  { value: 'Danse / Gymnastique', en: 'Dance / Gymnastics' },
  { value: 'Football / Soccer', en: 'Soccer' },
  { value: 'Handball', en: 'Handball' },
  { value: 'Hockey sur glace', en: 'Ice Hockey' },
  { value: 'Natation', en: 'Swimming' },
  { value: 'Rugby', en: 'Rugby' },
  { value: 'Ski / Snowboard', en: 'Skiing / Snowboard' },
  { value: 'Sports de combat / Judo', en: 'Martial Arts / Judo' },
  { value: 'Volleyball', en: 'Volleyball' },
  { value: 'EPS uniquement (aucun sport hors école)', en: 'PE class only (no outside sport)' }
];

const LEVEL_OPTIONS: { value: string; en: string }[] = [
  { value: 'EPS uniquement', en: 'PE class only' },
  { value: 'EPS et Phoenix', en: 'PE class & Phoenix' },
  { value: 'Club', en: 'Club' },
  { value: 'Niveau provincial', en: 'Provincial level' }
];

function getTierLabel(
  kind: 'potentiel' | 'charge' | 'fatigue',
  value: number,
  lang: Lang
): string {
  if (lang === 'en') {
    if (kind === 'potentiel') {
      if (value >= 90) return '90–100 · Elite ceiling';
      if (value >= 70) return '70–89 · Competitive level';
      if (value >= 50) return '50–69 · Recreational / PE base';
      return '15–49 · Beginner / returning';
    }
    if (kind === 'charge') {
      if (value >= 90) return '90–100 · Maximum load';
      if (value >= 70) return '70–89 · Hard training';
      if (value >= 50) return '50–69 · Moderate load';
      return '15–49 · Undertraining';
    }
    if (value >= 90) return '90–100 · Exhaustion / red zone';
    if (value >= 70) return '70–89 · High fatigue';
    if (value >= 50) return '50–69 · Moderate fatigue';
    return '15–49 · Fresh / optimal tapering';
  }

  if (kind === 'potentiel') {
    if (value >= 90) return '90–100 · Plafond élite';
    if (value >= 70) return '70–89 · Niveau compétition';
    if (value >= 50) return '50–69 · Base loisir / EPS';
    return '15–49 · Débutant / reprise';
  }
  if (kind === 'charge') {
    if (value >= 90) return '90–100 · Charge maximale';
    if (value >= 70) return '70–89 · Entraînement soutenu';
    if (value >= 50) return '50–69 · Charge modérée';
    return '15–49 · Sous-entraînement';
  }
  if (value >= 90) return '90–100 · Épuisement / zone rouge';
  if (value >= 70) return '70–89 · Fatigue élevée';
  if (value >= 50) return '50–69 · Fatigue modérée';
  return '15–49 · Frais / affûtage optimal';
}

interface UnitModuleViewProps {
  unitId: UnitId;
  athletes: AthleteProfile[];
  progress: StudentProgressRecord | null;
  canSyncProgress: boolean;
  onSaveUnitProgress: (
    unitId: ModuleProgressId,
    completedQuestions: number,
    totalQuestions: number,
    correctFirstTry: number,
    completed: boolean,
    completedExerciseIds?: string[],
    touchedCompetencyIds?: CompetencyId[]
  ) => Promise<void>;
  onSaveAthleteSheet: (sheet: Omit<StudentAthleteSheet, 'submittedAt'>) => Promise<void>;
  onBack: () => void;
}

export const UnitModuleView: React.FC<UnitModuleViewProps> = ({
  unitId,
  athletes,
  progress,
  canSyncProgress,
  onSaveUnitProgress,
  onSaveAthleteSheet,
  onBack
}) => {
  const { lang, tr } = useLang();

  const allUnits = useMemo(() => getCurriculumUnits(lang), [lang]);
  const allExercises = useMemo(() => getModuleExercises(lang), [lang]);

  const unit = useMemo(
    () => allUnits.find((u) => u.id === unitId) ?? allUnits[0],
    [allUnits, unitId]
  );

  const exercises = useMemo(() => allExercises[unit.id] ?? [], [allExercises, unit.id]);

  // Unit 1 Simulation: Performance Equation sliders
  const [potentiel, setPotentiel] = useState(80);
  const [charge, setCharge] = useState(65);
  const [fatigue, setFatigue] = useState(50);
  const [selectedPhaseGuide, setSelectedPhaseGuide] = useState<PerformancePhaseId>('equilibre');
  const [showScaleTable, setShowScaleTable] = useState(false);

  // Unit 3 Simulation: MB / DEJ Athlete Explorer
  const [selectedAthleteId, setSelectedAthleteId] = useState(athletes[0]?.id ?? '');
  const [simIntake, setSimIntake] = useState(2600);

  // Unit 4 Simulation: Sport Macros & EPS Hydration
  const [selectedMacroAthleteId, setSelectedMacroAthleteId] = useState(athletes[0]?.id ?? '');
  const [epsMinutes, setEpsMinutes] = useState(60);

  // Unit 5 Simulation: Budget 7$ compromise preview
  const [budgetPick, setBudgetPick] = useState<'energy' | 'sandwich' | ''>('');

  // Unit 1 #6 Athlete Sheet Builder
  const existingSheet = progress?.athleteSheet;
  const knownSports = useMemo(() => SPORT_OPTIONS.map((s) => s.value), []);
  const knownRegimes = useMemo(
    () => ['Standard équilibré (aucune restriction)', ...PANORAMA_REGIMES.map((r) => r.name)],
    []
  );

  const initialSportIsOther =
    Boolean(existingSheet?.sport) && !knownSports.includes(existingSheet?.sport ?? '');
  const initialDietIsOther =
    Boolean(existingSheet?.dietaryNote) && !knownRegimes.includes(existingSheet?.dietaryNote ?? '');

  const [sportChoice, setSportChoice] = useState<string>(
    existingSheet?.sport
      ? initialSportIsOther
        ? '__other__'
        : existingSheet.sport
      : SPORT_OPTIONS[0].value
  );
  const [customSport, setCustomSport] = useState<string>(
    initialSportIsOther ? existingSheet?.sport ?? '' : ''
  );

  const [dietChoice, setDietChoice] = useState<string>(
    existingSheet?.dietaryNote
      ? initialDietIsOther
        ? '__other__'
        : existingSheet.dietaryNote
      : 'Standard équilibré (aucune restriction)'
  );
  const [customDiet, setCustomDiet] = useState<string>(
    initialDietIsOther ? existingSheet?.dietaryNote ?? '' : ''
  );

  const [sheetForm, setSheetForm] = useState<Omit<StudentAthleteSheet, 'submittedAt'>>({
    age: existingSheet?.age ?? '14',
    heightCm: existingSheet?.heightCm ?? '',
    weightKg: existingSheet?.weightKg ?? '',
    sport: existingSheet?.sport ?? SPORT_OPTIONS[0].value,
    level:
      existingSheet?.level && LEVEL_OPTIONS.some((l) => l.value === existingSheet.level)
        ? existingSheet.level
        : 'EPS uniquement',
    weeklyHours:
      existingSheet?.weeklyHours?.match(/\d+(?:[.,]\d+)?/)?.[0]?.replace(',', '.') || '2',
    sleepHours:
      existingSheet?.sleepHours?.match(/\d+(?:[.,]\d+)?/)?.[0]?.replace(',', '.') || '8.5',
    mainLever: existingSheet?.mainLever ?? 'Sommeil & écrans le soir',
    dietaryNote: existingSheet?.dietaryNote ?? 'Standard équilibré (aucune restriction)'
  });
  const [sheetSaved, setSheetSaved] = useState(false);

  const energyLabAthletes = useMemo(
    () => athletes.filter((a) => a.id !== 'maude-tremblay'),
    [athletes]
  );
  const selectedAth =
    energyLabAthletes.find((a) => a.id === selectedAthleteId) ?? energyLabAthletes[0] ?? athletes[0];
  const macroLabAthletes = useMemo(
    () => athletes.filter((a) => a.id !== 'kiptoo-bett'),
    [athletes]
  );
  const selectedMacroAth =
    macroLabAthletes.find((a) => a.id === selectedMacroAthleteId) ??
    macroLabAthletes[0] ??
    athletes[0];

  const perfValue = Math.round(potentiel * (charge / Math.max(10, fatigue)));
  const perfDiagnosis: {
    key: PerformancePhaseId;
    label: string;
    detail: string;
    cardStyle: string;
    badgeStyle: string;
  } =
    charge < 35
      ? {
          key: 'sous-entrainement',
          label: tr('Zone : Sous-entraînement', 'Zone: Undertraining'),
          detail: tr(
            'La Charge (< 35) est trop faible pour stimuler les adaptations physiques.',
            'Training Load (< 35) is too low to trigger physical adaptations.'
          ),
          cardStyle: 'border-indigo-300 bg-indigo-50/70',
          badgeStyle: 'bg-indigo-700 text-white'
        }
      : fatigue > charge + 10
      ? {
          key: 'surentrainement',
          label: tr('Zone : Surentraînement (Surcharge)', 'Zone: Overtraining (Overload)'),
          detail: tr(
            'La Fatigue dépasse nettement la Charge utile : sommeil et récupération active prioritaires.',
            'Fatigue clearly exceeds useful Load: sleep and active recovery are urgent priorities.'
          ),
          cardStyle: 'border-red-300 bg-red-50/80',
          badgeStyle: 'bg-red-700 text-white'
        }
      : fatigue <= 40 && charge >= 50
      ? {
          key: 'affutage',
          label: tr('Zone : Affûtage (Pic de forme)', 'Zone: Tapering (Peak Form)'),
          detail: tr(
            'La Fatigue est basse (≤ 40) tandis que la Charge reste solide (≥ 50) : performance maximale.',
            'Fatigue is low (≤ 40) while Load remains solid (≥ 50): peak performance.'
          ),
          cardStyle: 'border-emerald-400 bg-emerald-50/80',
          badgeStyle: 'bg-emerald-700 text-white'
        }
      : {
          key: 'equilibre',
          label: tr('Zone : Équilibre', 'Zone: Balanced Training'),
          detail: tr(
            'La Charge et la Fatigue restent équilibrées : bon compromis entre progression et récupération.',
            'Load and Fatigue stay balanced: solid trade-off between progress and recovery.'
          ),
          cardStyle: 'border-sky-300 bg-sky-50/70',
          badgeStyle: 'bg-sky-700 text-white'
        };

  const phaseClassificationGuide: {
    id: PerformancePhaseId;
    name: string;
    indexRange: string;
    condition: string;
    meaning: string;
    example: string;
    preset: { potentiel: number; charge: number; fatigue: number };
    pillStyle: string;
    activeBorder: string;
  }[] = [
    {
      id: 'sous-entrainement',
      name: tr('Sous-entraînement', 'Undertraining'),
      indexRange: tr('Indice < 70', 'Index < 70'),
      condition: tr(
        'Charge < 35 (quelle que soit la Fatigue)',
        'Load < 35 (regardless of Fatigue)'
      ),
      meaning: tr(
        'L’entraînement est trop rare ou trop léger : les acquis stagnent, même si la fatigue est faible.',
        'Training is too scarce or light: fitness stagnates even if fatigue is low.'
      ),
      example: '80 × (25 ÷ 30) ≈ 67',
      preset: { potentiel: 80, charge: 25, fatigue: 30 },
      pillStyle: 'bg-indigo-700 text-white',
      activeBorder: 'border-indigo-400 bg-indigo-50/60'
    },
    {
      id: 'equilibre',
      name: tr('Équilibre', 'Balanced'),
      indexRange: tr('Indice : 85 – 130', 'Index: 85 – 130'),
      condition: tr(
        'Charge ≥ 35 et Fatigue proche de la Charge (ex. Fatigue > 40 et ≤ Charge + 10)',
        'Load ≥ 35 and Fatigue close to Load (e.g., Fatigue > 40 and ≤ Load + 10)'
      ),
      meaning: tr(
        'L’athlète encaisse bien ses séances : le rapport Charge ÷ Fatigue est proche de 1 (autour de 0,9 à 1,3).',
        'The athlete tolerates training well: Load ÷ Fatigue ratio stays near 1 (around 0.9 to 1.3).'
      ),
      example: '90 × (60 ÷ 50) = 108',
      preset: { potentiel: 90, charge: 60, fatigue: 50 },
      pillStyle: 'bg-sky-700 text-white',
      activeBorder: 'border-sky-400 bg-sky-50/60'
    },
    {
      id: 'affutage',
      name: tr('Affûtage', 'Tapering'),
      indexRange: tr('Indice : 135 – 250+', 'Index: 135 – 250+'),
      condition: tr(
        'Charge ≥ 50 et Fatigue ≤ 40 (Fatigue très basse face à la Charge)',
        'Load ≥ 50 and Fatigue ≤ 40 (Fatigue much lower than Load)'
      ),
      meaning: tr(
        'Pic de forme pré-compétition : on garde la qualité et on vide la fatigue, donc Charge ÷ Fatigue ≥ 1,4.',
        'Pre-competition peak form: fitness stays high as fatigue drops, so Load ÷ Fatigue ≥ 1.4.'
      ),
      example: '85 × (75 ÷ 30) ≈ 213',
      preset: { potentiel: 85, charge: 75, fatigue: 30 },
      pillStyle: 'bg-emerald-700 text-white',
      activeBorder: 'border-emerald-400 bg-emerald-50/60'
    },
    {
      id: 'surentrainement',
      name: tr('Surentraînement', 'Overtraining'),
      indexRange: tr('Indice < 85', 'Index < 85'),
      condition: tr(
        'Fatigue > Charge + 10 (le dénominateur dépasse la Charge)',
        'Fatigue > Load + 10 (denominator exceeds Load)'
      ),
      meaning: tr(
        'La fatigue accumulée écrase le rapport Charge ÷ Fatigue (< 0,85) : baisse des chronos et risque de blessure.',
        'Accumulated fatigue crushes Load ÷ Fatigue (< 0.85): slower times and higher injury risk.'
      ),
      example: '90 × (60 ÷ 75) = 72',
      preset: { potentiel: 90, charge: 60, fatigue: 75 },
      pillStyle: 'bg-red-700 text-white',
      activeBorder: 'border-red-400 bg-red-50/60'
    }
  ];

  const applyPhasePreset = (phaseId: PerformancePhaseId) => {
    const found = phaseClassificationGuide.find((p) => p.id === phaseId);
    if (!found) return;
    setPotentiel(found.preset.potentiel);
    setCharge(found.preset.charge);
    setFatigue(found.preset.fatigue);
    setSelectedPhaseGuide(phaseId);
  };

  const activeGuidePhase =
    phaseClassificationGuide.find((p) => p.id === selectedPhaseGuide) ?? phaseClassificationGuide[1];

  const unit1CompletedCount = progress?.units?.unit1?.completedExerciseIds?.length ?? 0;
  const unit1UnlockedAll = unit1CompletedCount >= exercises.length;

  const handleSubmitSheet = async (e: React.FormEvent) => {
    e.preventDefault();
    const resolvedSport = sportChoice === '__other__' ? customSport.trim() : sportChoice;
    const resolvedDiet = dietChoice === '__other__' ? customDiet.trim() : dietChoice;
    if (
      !resolvedSport ||
      !resolvedDiet ||
      !sheetForm.age?.trim() ||
      !sheetForm.heightCm?.trim() ||
      !sheetForm.weightKg?.trim() ||
      !unit1UnlockedAll
    ) {
      return;
    }
    await onSaveAthleteSheet({
      ...sheetForm,
      sport: resolvedSport,
      dietaryNote: resolvedDiet
    });
    setSheetSaved(true);
    setTimeout(() => setSheetSaved(false), 3000);
  };

  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <p className="font-mono text-xs font-semibold text-sky-700">
            {unit.shortTitle} · {tr('Compétences', 'Competencies')} : {unit.competencyIds.join(' · ')}
          </p>
          <h1 className="mt-1 font-display text-2xl font-bold text-slate-900 sm:text-3xl">
            {unit.title}
          </h1>
          <p className="mt-1 text-sm text-slate-600">{unit.subtitle}</p>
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
      {unit.lessons.length > 0 && (
        <section
          className={`mt-6 grid grid-cols-1 gap-4 ${
            unit.lessons.length === 2 ? 'md:grid-cols-2' : 'md:grid-cols-3'
          }`}
        >
          {unit.lessons.map((lesson) => (
            <article key={lesson.title} className="rounded-2xl border border-slate-200 bg-white p-5">
              <h2 className="font-display text-base font-bold text-slate-900">{lesson.title}</h2>
              <p className="mt-1.5 text-xs font-semibold text-sky-800">{lesson.summary}</p>
              {lesson.highlights.length > 0 && (
                <ul className="mt-3 space-y-1.5 text-xs leading-relaxed text-slate-600 list-disc pl-4">
                  {lesson.highlights.map((h) => (
                    <li key={h}>{h}</li>
                  ))}
                </ul>
              )}
            </article>
          ))}
        </section>
      )}

      {/* Tableau explicatif 100/100 au-dessus du laboratoire (réduit par défaut, s'agrandit au clic) */}
      {unit.hasSimulation === 'performance-equation' && (
        <section className="mt-6 rounded-2xl border border-slate-200 bg-white">
          <button
            type="button"
            aria-expanded={showScaleTable}
            onClick={() => setShowScaleTable((prev) => !prev)}
            className="flex w-full items-center justify-between gap-3 px-5 py-4 text-left transition-colors hover:bg-slate-50 rounded-2xl"
          >
            <div>
              <h2 className="font-display text-sm font-bold text-slate-900">
                {tr(
                  'À quoi correspond le 100 / 100 ? Tableau de fourchette dégressive (0–100)',
                  'What does 100 / 100 mean? Step-down scale guide (0–100)'
                )}
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                {showScaleTable
                  ? tr('Cliquer pour réduire le tableau explicatif', 'Click to collapse reference table')
                  : tr('Cliquer pour afficher le tableau explicatif complet', 'Click to expand full reference table')}
              </p>
            </div>
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-sky-700 shrink-0">
              {showScaleTable ? (
                <>
                  {tr('Réduire', 'Collapse')}
                  <ChevronUp className="h-4 w-4" aria-hidden="true" />
                </>
              ) : (
                <>
                  {tr('Agrandir', 'Expand')}
                  <ChevronDown className="h-4 w-4" aria-hidden="true" />
                </>
              )}
            </span>
          </button>

          {showScaleTable && (
            <div className="border-t border-slate-200 px-5 pb-5 pt-4 space-y-3">
              <p className="text-xs text-slate-600">
                {tr(
                  'Les curseurs utilisent un indice pédagogique sur 100 : le 100/100 représente le maximum théorique pour chaque variable, puis les repères décroissent selon quatre fourchettes.',
                  'Sliders use a 0–100 learning scale: 100/100 represents the theoretical maximum for each variable, then benchmarks decrease across four tiers.'
                )}
              </p>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[640px] border-collapse text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 text-slate-500">
                      <th className="py-2 pr-3 font-semibold">{tr('Fourchette', 'Tier')}</th>
                      <th className="py-2 pr-3 font-semibold text-sky-900">
                        {tr('Potentiel (acquis & génétique)', 'Potential (skills & genetics)')}
                      </th>
                      <th className="py-2 pr-3 font-semibold text-sky-900">
                        {tr('Charge d’entraînement', 'Training Load')}
                      </th>
                      <th className="py-2 font-semibold text-amber-800">
                        {tr('Fatigue cumulée (dénominateur)', 'Accumulated Fatigue (denominator)')}
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 text-slate-700 tabular-nums">
                    <tr className="bg-slate-50/70">
                      <td className="py-2 pr-3 font-mono font-bold text-slate-900 whitespace-nowrap">
                        100 / 100
                      </td>
                      <td className="py-2 pr-3">
                        {tr(
                          'Plafond génétique, cardiovasculaire et technique d’un athlète de classe mondiale au sommet.',
                          'Peak genetic, cardiovascular, and technical ceiling of a world-class athlete.'
                        )}
                      </td>
                      <td className="py-2 pr-3">
                        {tr(
                          'Charge maximale tolérable (stage biquotidien élite ~24–28 h/sem. à haute intensité).',
                          'Maximum tolerable load (twice-daily elite camp ~24–28 h/week at high intensity).'
                        )}
                      </td>
                      <td className="py-2">
                        {tr(
                          'Épuisement critique total : dette de sommeil majeure, surentraînement et risque élevé de blessure.',
                          'Critical total exhaustion: severe sleep debt, overtraining, and high injury risk.'
                        )}
                      </td>
                    </tr>
                    <tr>
                      <td className="py-2 pr-3 font-mono font-bold text-sky-800 whitespace-nowrap">
                        90 – 100
                      </td>
                      <td className="py-2 pr-3">
                        {tr('Niveau international / élite nationale', 'International / national elite level')}
                      </td>
                      <td className="py-2 pr-3">
                        {tr('Volume très intense (pic de bloc de préparation)', 'Very intense volume (peak prep block)')}
                      </td>
                      <td className="py-2 font-medium text-red-700">
                        {tr('Zone rouge · Surcharge critique', 'Red zone · Critical overload')}
                      </td>
                    </tr>
                    <tr>
                      <td className="py-2 pr-3 font-mono font-bold text-sky-700 whitespace-nowrap">
                        70 – 89
                      </td>
                      <td className="py-2 pr-3">
                        {tr('Athlète très entraîné (club / régional)', 'Highly trained athlete (club / regional)')}
                      </td>
                      <td className="py-2 pr-3">
                        {tr('Entraînement soutenu (progresse fortement)', 'Sustained training (strong progress)')}
                      </td>
                      <td className="py-2 text-amber-800">
                        {tr('Fatigue élevée · Récupération prioritaire', 'High fatigue · Recovery priority')}
                      </td>
                    </tr>
                    <tr>
                      <td className="py-2 pr-3 font-mono font-bold text-slate-700 whitespace-nowrap">
                        50 – 69
                      </td>
                      <td className="py-2 pr-3">
                        {tr('Pratique scolaire (EPS) ou loisir régulier', 'School PE or regular recreational sport')}
                      </td>
                      <td className="py-2 pr-3">
                        {tr('Charge modérée / maintien ou affûtage contrôlé', 'Moderate load / maintenance or controlled taper')}
                      </td>
                      <td className="py-2">{tr('Fatigue normale d’entraînement', 'Normal training fatigue')}</td>
                    </tr>
                    <tr>
                      <td className="py-2 pr-3 font-mono font-bold text-emerald-700 whitespace-nowrap">
                        15 – 49
                      </td>
                      <td className="py-2 pr-3">
                        {tr('Débutant ou reprise après coupure', 'Beginner or returning from a break')}
                      </td>
                      <td className="py-2 pr-3">
                        {tr('Sous-entraînement (trop faible pour progresser)', 'Undertraining (too low to progress)')}
                      </td>
                      <td className="py-2 font-medium text-emerald-700">
                        {tr('Bas / Frais (idéal en affûtage jour J)', 'Low / Fresh (ideal for race-day tapering)')}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </section>
      )}

      {/* INTERACTIVE EXPLORATION LAB */}
      {unit.hasSimulation !== 'digestion-sort' && (
        <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2">
              <FlaskConical className="h-4 w-4 text-sky-700" aria-hidden="true" />
              <h2 className="font-display text-lg font-bold text-slate-900">
                {tr('Laboratoire interactif d’exploration', 'Interactive Exploration Lab')}
              </h2>
            </div>
            {unit.hasSimulation !== 'performance-equation' && (
              <ScientificCalculator
                contextHint={
                  unit.hasSimulation === 'energy-lab'
                    ? tr(
                        'IMC = Poids (kg) ÷ Taille (m)² (ex. 65 / 1.78^2 avec x²) · DEJ = MB × NAP',
                        'BMI = Weight (kg) ÷ Height (m)² (e.g., 65 / 1.78^2 with x²) · TDEE = BMR × PAL'
                      )
                    : tr(
                        'Calculatrice avec exposants x², xʸ et pourcentages (%)',
                        'Calculator with x², xʸ exponents and percentages (%)'
                      )
                }
              />
            )}
          </div>

          {unit.hasSimulation === 'performance-equation' && (
            <div className="mt-5 space-y-6">
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-center">
                <div className="space-y-4 lg:col-span-7">
                  <div>
                    <div className="flex flex-wrap justify-between gap-2 text-xs font-semibold text-slate-800 tabular-nums">
                      <label htmlFor="sim-pot">
                        {tr('Potentiel (génétique & acquis)', 'Potential (genetics & skills)')}
                      </label>
                      <span className="font-mono text-sky-700">
                        {potentiel} / 100 · {getTierLabel('potentiel', potentiel, lang)}
                      </span>
                    </div>
                    <input
                      id="sim-pot"
                      type="range"
                      min={15}
                      max={100}
                      value={potentiel}
                      onChange={(e) => setPotentiel(Number(e.target.value))}
                      className="mt-1 w-full accent-sky-700"
                    />
                  </div>

                  <div>
                    <div className="flex flex-wrap justify-between gap-2 text-xs font-semibold text-slate-800 tabular-nums">
                      <label htmlFor="sim-chg">
                        {tr('Charge d’entraînement (volume × intensité)', 'Training Load (volume × intensity)')}
                      </label>
                      <span className="font-mono text-sky-700">
                        {charge} / 100 · {getTierLabel('charge', charge, lang)}
                      </span>
                    </div>
                    <input
                      id="sim-chg"
                      type="range"
                      min={15}
                      max={100}
                      value={charge}
                      onChange={(e) => setCharge(Number(e.target.value))}
                      className="mt-1 w-full accent-sky-700"
                    />
                  </div>

                  <div>
                    <div className="flex flex-wrap justify-between gap-2 text-xs font-semibold text-slate-800 tabular-nums">
                      <label htmlFor="sim-fat">
                        {tr('Fatigue cumulée (sommeil, stress, usure)', 'Accumulated Fatigue (sleep, stress, wear)')}
                      </label>
                      <span className="font-mono text-amber-700">
                        {fatigue} / 100 · {getTierLabel('fatigue', fatigue, lang)}
                      </span>
                    </div>
                    <input
                      id="sim-fat"
                      type="range"
                      min={15}
                      max={100}
                      value={fatigue}
                      onChange={(e) => setFatigue(Number(e.target.value))}
                      className="mt-1 w-full accent-amber-600"
                    />
                  </div>
                  {/* Sous les curseurs : uniquement les 4 zones à cliquer (sans le calcul) */}
                  <div className="pt-2">
                    <p className="mb-2 text-[11px] font-semibold text-slate-600">
                      {tr('Simuler une zone :', 'Simulate a zone:')}
                    </p>
                    <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                      {phaseClassificationGuide.map((zone) => {
                        const isCurrentZone = perfDiagnosis.key === zone.id;
                        return (
                          <button
                            key={zone.id}
                            type="button"
                            onClick={() => applyPhasePreset(zone.id)}
                            className={`inline-flex items-center justify-center gap-1.5 rounded-lg border px-2.5 py-2 text-xs font-semibold transition-colors ${
                              isCurrentZone
                                ? `${zone.pillStyle} border-transparent shadow-sm`
                                : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-100'
                            }`}
                          >
                            <Sliders className="h-3 w-3 shrink-0" aria-hidden="true" />
                            <span className="truncate">{zone.name}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                <div className={`rounded-xl border p-5 lg:col-span-5 space-y-3 transition-colors ${perfDiagnosis.cardStyle}`}>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="text-xs font-semibold text-slate-600 block">
                        {tr('Indice de Performance', 'Performance Index')}
                      </span>
                      <span
                        className={`mt-1.5 inline-block rounded-md px-2.5 py-1 text-xs font-bold tracking-wide ${perfDiagnosis.badgeStyle}`}
                      >
                        {perfDiagnosis.label}
                      </span>
                    </div>
                    <span className="font-mono text-4xl font-bold text-slate-900 tabular-nums">
                      {perfValue}
                    </span>
                  </div>
                  <p className="text-xs text-slate-700 leading-relaxed border-t border-slate-200/80 pt-2.5">
                    {perfDiagnosis.detail}
                  </p>
                </div>
              </div>

              {/* COMMENT LIRE L'INDICE : 4 CASES AVEC JUSTE LA FOURCHETTE + DESCRIPTION & CALCUL EN DESSOUS */}
              <div className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5 space-y-4">
                <div>
                  <h3 className="font-display text-sm font-bold text-slate-900">
                    {tr(
                      'Comment lire l’Indice de Performance et classer les 4 zones ?',
                      'How to Read & Classify the Performance Index (4 Zones)'
                    )}
                  </h3>
                  <p className="mt-0.5 text-xs text-slate-600">
                    {tr(
                      'Clique sur une zone pour afficher sa description complète et son calcul exemple en dessous.',
                      'Click a zone to display its full description and sample calculation below.'
                    )}
                  </p>
                </div>

                {/* 4 cases cliquables : uniquement nom de la zone + fourchette de l'indice */}
                <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                  {phaseClassificationGuide.map((zone) => {
                    const isSelected = selectedPhaseGuide === zone.id;
                    const isLive = perfDiagnosis.key === zone.id;
                    return (
                      <button
                        key={zone.id}
                        type="button"
                        onClick={() => setSelectedPhaseGuide(zone.id)}
                        className={`rounded-xl border p-3 text-left transition-all ${
                          isSelected
                            ? `${zone.activeBorder} ring-2 ring-slate-900/10`
                            : 'border-slate-200 bg-slate-50/60 hover:bg-slate-100/70'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-1">
                          <span className={`inline-block rounded px-2 py-0.5 text-[11px] font-bold ${zone.pillStyle}`}>
                            {zone.name}
                          </span>
                          {isLive && (
                            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-700">
                              {tr('Actif', 'Live')}
                            </span>
                          )}
                        </div>
                        <p className="mt-2 font-mono text-xs font-bold text-slate-900">
                          {zone.indexRange}
                        </p>
                      </button>
                    );
                  })}
                </div>

                {/* En dessous : description complète + calcul exemple */}
                <div className={`rounded-xl border p-4 space-y-2 text-xs ${activeGuidePhase.activeBorder}`}>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className={`rounded-md px-2.5 py-0.5 text-xs font-bold ${activeGuidePhase.pillStyle}`}>
                        {activeGuidePhase.name}
                      </span>
                      <span className="font-mono font-bold text-slate-900">
                        {activeGuidePhase.indexRange}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => applyPhasePreset(activeGuidePhase.id)}
                      className="rounded-lg border border-slate-300 bg-white px-3 py-1 text-[11px] font-semibold text-slate-800 hover:bg-slate-50"
                    >
                      {tr('Simuler cette zone ↑', 'Simulate this zone ↑')}
                    </button>
                  </div>
                  <p className="text-slate-800">
                    <strong>{tr('Critère de classement :', 'Classification rule:')}</strong> {activeGuidePhase.condition}
                  </p>
                  <p className="text-slate-700 leading-relaxed">{activeGuidePhase.meaning}</p>
                  <p className="rounded-lg bg-white/80 px-3 py-2 font-mono text-xs text-slate-900">
                    <strong>{tr('Calcul exemple :', 'Sample calculation:')}</strong>{' '}
                    {tr('Potentiel × (Charge ÷ Fatigue) → ', 'Potential × (Load ÷ Fatigue) → ')}
                    {activeGuidePhase.example}
                  </p>
                </div>
              </div>
            </div>
          )}

          {unit.hasSimulation === 'energy-lab' && selectedAth && (() => {
            const { formulaName, formulaEquation, mb } = calculateMB(selectedAth);
            const dej = calculateDEJ(selectedAth);
            const imc = calculateIMC(selectedAth);
            const diff = simIntake - dej;
            const balance =
              diff > 150
                ? tr('Excédentaire (surplus énergétique)', 'Surplus (caloric excess)')
                : diff < -150
                ? tr('Déficitaire (attention récupération)', 'Deficit (watch recovery)')
                : tr('Équilibré (poids stable)', 'Balanced (stable weight)');
            return (
              <div className="mt-5 grid grid-cols-1 gap-6 lg:grid-cols-12">
                <div className="space-y-4 lg:col-span-6">
                  <div>
                    <label htmlFor="u3-ath" className="block text-xs font-semibold text-slate-800">
                      {tr(
                        `Explorer les besoins des ${athletes.length} athlètes`,
                        `Explore energy needs across ${athletes.length} athletes`
                      )}
                    </label>
                    <select
                      id="u3-ath"
                      value={selectedAth.id}
                      onChange={(e) => {
                        const next = energyLabAthletes.find((a) => a.id === e.target.value);
                        setSelectedAthleteId(e.target.value);
                        if (next) setSimIntake(calculateDEJ(next));
                      }}
                      className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900"
                    >
                      {energyLabAthletes.map((a) => (
                        <option key={a.id} value={a.id}>
                          {a.name} · {a.sport} ({a.weightKg} kg, {tr('NAP', 'PAL')} {a.nap})
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <div className="flex justify-between text-xs font-semibold text-slate-800 tabular-nums">
                      <label htmlFor="u3-intake">
                        {tr('Apport alimentaire simulé', 'Simulated daily intake')}
                      </label>
                      <span className="font-mono text-sky-700">{simIntake} kcal</span>
                    </div>
                    <input
                      id="u3-intake"
                      type="range"
                      min={1200}
                      max={5500}
                      step={50}
                      value={simIntake}
                      onChange={(e) => setSimIntake(Number(e.target.value))}
                      className="mt-1 w-full accent-sky-700"
                    />
                  </div>
                  <p className="rounded-xl bg-slate-50 p-3 font-mono text-[11px] text-slate-700">
                    {formulaName} : {formulaEquation}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs lg:col-span-6 tabular-nums">
                  <div>
                    <p className="text-slate-500">{tr('Métabolisme de base (MB)', 'Basal Metabolic Rate (BMR)')}</p>
                    <p className="font-mono text-xl font-bold text-slate-900">{mb} {tr('kcal/j', 'kcal/d')}</p>
                  </div>
                  <div>
                    <p className="text-slate-500">
                      {tr(`DEJ = MB × ${selectedAth.nap}`, `TDEE = BMR × ${selectedAth.nap}`)}
                    </p>
                    <p className="font-mono text-xl font-bold text-sky-700">{dej} {tr('kcal/j', 'kcal/d')}</p>
                  </div>
                  <div>
                    <p className="text-slate-500">{tr('IMC indicatif', 'Indicative BMI')}</p>
                    <p className="font-mono text-base font-bold text-slate-900">{imc} kg/m²</p>
                  </div>
                  <div>
                    <p className="text-slate-500">{tr('Bilan énergétique', 'Energy balance')}</p>
                    <p className="font-semibold text-slate-900">{balance}</p>
                  </div>
                </div>
              </div>
            );
          })()}

          {unit.hasSimulation === 'macro-sport-lab' && selectedMacroAth && (() => {
            const carbsMin = Math.round(selectedMacroAth.carbsRange[0] * selectedMacroAth.weightKg);
            const carbsMax = Math.round(selectedMacroAth.carbsRange[1] * selectedMacroAth.weightKg);
            const protMin = Math.round(selectedMacroAth.proteinRange[0] * selectedMacroAth.weightKg);
            const protMax = Math.round(selectedMacroAth.proteinRange[1] * selectedMacroAth.weightKg);
            const extraWaterMl = Math.round((epsMinutes / 60) * 500);
            return (
              <div className="mt-5 grid grid-cols-1 gap-6 lg:grid-cols-12">
                <div className="space-y-3 lg:col-span-6">
                  <label htmlFor="u4-ath" className="block text-xs font-semibold text-slate-800">
                    {tr('Calculateur g/kg/jour selon la discipline', 'g/kg/day Calculator by Sport')}
                  </label>
                  <select
                    id="u4-ath"
                    value={selectedMacroAth.id}
                    onChange={(e) => setSelectedMacroAthleteId(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900"
                  >
                    {macroLabAthletes.map((a) => (
                      <option key={a.id} value={a.id}>
                        {a.name} · {a.sport} ({a.weightKg} kg)
                      </option>
                    ))}
                  </select>
                  <div className="rounded-xl bg-slate-50 p-4 text-xs space-y-1.5 tabular-nums">
                    <div className="flex justify-between">
                      <span className="text-slate-600">
                        {tr('Glucides', 'Carbohydrates')} ({selectedMacroAth.carbsRange[0]}–{selectedMacroAth.carbsRange[1]} g/kg)
                      </span>
                      <span className="font-mono font-bold text-slate-900">
                        {carbsMin}–{carbsMax} {tr('g/j', 'g/d')}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-600">
                        {tr('Protéines', 'Proteins')} ({selectedMacroAth.proteinRange[0]}–{selectedMacroAth.proteinRange[1]} g/kg)
                      </span>
                      <span className="font-mono font-bold text-slate-900">
                        {protMin}–{protMax} {tr('g/j', 'g/d')}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-3 lg:col-span-6 text-xs">
                  <div className="flex items-center justify-between font-semibold text-slate-800 tabular-nums">
                    <span className="inline-flex items-center gap-1.5">
                      <Droplets className="h-4 w-4 text-sky-700" aria-hidden="true" />
                      {tr('Durée de ta séance d’EPS', 'PE Session Duration')}
                    </span>
                    <span className="font-mono text-sky-700">{epsMinutes} min</span>
                  </div>
                  <input
                    type="range"
                    min={20}
                    max={120}
                    step={10}
                    value={epsMinutes}
                    onChange={(e) => setEpsMinutes(Number(e.target.value))}
                    className="w-full accent-sky-700"
                  />
                  <p className="text-slate-700 tabular-nums">
                    {tr('Eau supplémentaire conseillée : ', 'Recommended extra water: ')}
                    <strong className="font-mono text-slate-900">+{extraWaterMl} mL</strong>{' '}
                    {tr('(~150 mL toutes les 15–20 min).', '(~150 mL every 15–20 min).')}
                  </p>
                </div>
              </div>
            );
          })()}

          {unit.hasSimulation === 'myth-budget-lab' && (
            <div className="mt-5 rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-3 text-xs">
              <p className="font-bold text-slate-900">
                {tr(
                  'Simulateur rapide : 7,00 $ et 15 min avant le tournoi',
                  'Quick Simulator: $7.00 and 15 min before the tournament'
                )}
              </p>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => setBudgetPick('energy')}
                  className={`rounded-lg border p-3 text-left ${
                    budgetPick === 'energy' ? 'border-red-400 bg-red-50' : 'border-slate-200 bg-white'
                  }`}
                >
                  {tr(
                    'Option A · Boisson énergisante + chips (6,50 $)',
                    'Option A · Energy drink + chips ($6.50)'
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => setBudgetPick('sandwich')}
                  className={`rounded-lg border p-3 text-left ${
                    budgetPick === 'sandwich' ? 'border-emerald-500 bg-emerald-50' : 'border-slate-200 bg-white'
                  }`}
                >
                  {tr(
                    'Option B · Sandwich poulet/œuf + banane + gourde d’eau (6,80 $)',
                    'Option B · Chicken/egg sandwich + banana + water bottle ($6.80)'
                  )}
                </button>
              </div>
              {budgetPick && (
                <p className="text-slate-700">
                  {budgetPick === 'sandwich'
                    ? tr(
                        'Bon compromis : glucides digestes, protéines et eau sans dépasser 7 $.',
                        'Smart trade-off: digestible carbs, protein and water under $7.'
                      )
                    : tr(
                        'Piège classique : beaucoup de sel, de sucre rapide et de caféine, sans carburant durable.',
                        'Classic trap: high salt, fast sugar and caffeine, with zero lasting fuel.'
                      )}
                </p>
              )}
            </div>
          )}
        </section>
      )}

      {/* 5 SEQUENTIAL, VARIED, UNSEEN EXERCISES */}
      <ExerciseRunner
        moduleId={unit.id}
        exercises={exercises}
        progress={progress}
        canSyncProgress={canSyncProgress}
        onSyncProgress={onSaveUnitProgress}
        onJumpToAthleteSheet={
          unit.hasAthleteSheetBuilder
            ? () =>
                document
                  .getElementById('athlete-sheet-builder')
                  ?.scrollIntoView({ behavior: 'smooth' })
            : undefined
        }
      />

      {/* UNIT 1 STEP #6: CREER MA FICHE DE SPORTIF */}
      {unit.hasAthleteSheetBuilder && (
        <section id="athlete-sheet-builder" className="mt-8 rounded-2xl border border-sky-200 bg-white p-6">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2">
              <UserPlus className="h-4 w-4 text-sky-700" aria-hidden="true" />
              <h2 className="font-display text-lg font-bold text-slate-900">
                {tr(
                  'Étape finale · Créer ma propre fiche de sportif',
                  'Final Step · Build My Athlete Profile'
                )}
              </h2>
            </div>
            {!unit1UnlockedAll && (
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-700">
                <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                {tr(
                  `Débloqué après les 5 exercices ci-dessus (${unit1CompletedCount}/5)`,
                  `Unlocks after the 5 exercises above (${unit1CompletedCount}/5)`
                )}
              </span>
            )}
          </div>
          <p className="mt-2 text-xs text-slate-600">
            {tr(
              'Renseigne ton profil sportif (âge, mensurations, activité, niveau, heures EPS incluses, sommeil et régime). Ton enseignant pourra le consulter dans son espace.',
              'Fill in your athlete profile (age, height, weight, sport, level, weekly hours including PE, sleep, and diet). Your teacher can view it in the Teacher Space.'
            )}
          </p>

          <form onSubmit={handleSubmitSheet} className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3 text-xs">
            {/* Âge, Taille, Poids */}
            <div>
              <label className="block font-semibold text-slate-800">
                {tr('Âge (ans)', 'Age (years)')}
              </label>
              <input
                type="number"
                min={8}
                max={99}
                required
                disabled={!unit1UnlockedAll}
                value={sheetForm.age ?? ''}
                onChange={(e) => setSheetForm({ ...sheetForm, age: e.target.value })}
                placeholder="14"
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-slate-900 disabled:bg-slate-100"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-800">
                {tr('Taille (cm)', 'Height (cm)')}
              </label>
              <input
                type="number"
                min={100}
                max={250}
                required
                disabled={!unit1UnlockedAll}
                value={sheetForm.heightCm ?? ''}
                onChange={(e) => setSheetForm({ ...sheetForm, heightCm: e.target.value })}
                placeholder="165"
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-slate-900 disabled:bg-slate-100"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-800">
                {tr('Poids (kg)', 'Weight (kg)')}
              </label>
              <input
                type="number"
                min={25}
                max={200}
                step="0.5"
                required
                disabled={!unit1UnlockedAll}
                value={sheetForm.weightKg ?? ''}
                onChange={(e) => setSheetForm({ ...sheetForm, weightKg: e.target.value })}
                placeholder="55"
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-slate-900 disabled:bg-slate-100"
              />
            </div>

            {/* Activité sportive (liste + Autre) */}
            <div>
              <label className="block font-semibold text-slate-800">
                {tr('Activité sportive principale', 'Main sport activity')}
              </label>
              <select
                disabled={!unit1UnlockedAll}
                value={sportChoice}
                onChange={(e) => {
                  const val = e.target.value;
                  setSportChoice(val);
                  if (val !== '__other__') {
                    setSheetForm({ ...sheetForm, sport: val });
                  }
                }}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900 disabled:bg-slate-100"
              >
                {SPORT_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {lang === 'en' ? opt.en : opt.value}
                  </option>
                ))}
                <option value="__other__">{tr('Autre (préciser)…', 'Other (specify)…')}</option>
              </select>
              {sportChoice === '__other__' && (
                <input
                  type="text"
                  required
                  disabled={!unit1UnlockedAll}
                  value={customSport}
                  onChange={(e) => {
                    setCustomSport(e.target.value);
                    setSheetForm({ ...sheetForm, sport: e.target.value });
                  }}
                  placeholder={tr('Précise ton activité sportive…', 'Specify your sport…')}
                  className="mt-2 w-full rounded-lg border border-sky-300 px-3 py-2 text-slate-900 disabled:bg-slate-100"
                />
              )}
            </div>

            {/* Niveau / cadre */}
            <div>
              <label className="block font-semibold text-slate-800">
                {tr('Niveau', 'Level')}
              </label>
              <select
                disabled={!unit1UnlockedAll}
                value={sheetForm.level}
                onChange={(e) => setSheetForm({ ...sheetForm, level: e.target.value })}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900 disabled:bg-slate-100"
              >
                {LEVEL_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {lang === 'en' ? opt.en : opt.value}
                  </option>
                ))}
              </select>
            </div>

            {/* Heures d'activité / semaine (chiffre uniquement, EPS inclus = 2:00) */}
            <div>
              <label className="block font-semibold text-slate-800">
                {tr(
                  'Heures d’activité / semaine (EPS inclus : 2:00)',
                  'Activity hours / week (PE included: 2:00)'
                )}
              </label>
              <input
                type="number"
                min={0}
                max={40}
                step="0.5"
                required
                disabled={!unit1UnlockedAll}
                value={sheetForm.weeklyHours}
                onChange={(e) => setSheetForm({ ...sheetForm, weeklyHours: e.target.value })}
                placeholder="2"
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-slate-900 disabled:bg-slate-100"
              />
              <p className="mt-1 text-[11px] text-slate-500">
                {tr('Saisis uniquement un chiffre (ex. 2 pour 2h00 d’EPS, ou 5.5).', 'Enter a number only (e.g., 2 for 2:00 PE, or 5.5).')}
              </p>
            </div>

            {/* Heures de sommeil en moyenne / nuit (chiffre uniquement) */}
            <div>
              <label className="block font-semibold text-slate-800">
                {tr('Heures de sommeil en moyenne / nuit', 'Average sleep hours / night')}
              </label>
              <input
                type="number"
                min={3}
                max={14}
                step="0.5"
                required
                disabled={!unit1UnlockedAll}
                value={sheetForm.sleepHours}
                onChange={(e) => setSheetForm({ ...sheetForm, sleepHours: e.target.value })}
                placeholder="8.5"
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-slate-900 disabled:bg-slate-100"
              />
              <p className="mt-1 text-[11px] text-slate-500">
                {tr('Saisis uniquement un chiffre (ex. 8 ou 8.5).', 'Enter a number only (e.g., 8 or 8.5).')}
              </p>
            </div>

            {/* Régime alimentaire (liste + Autre) */}
            <div>
              <label className="block font-semibold text-slate-800">
                {tr('Régime alimentaire', 'Dietary regime')}
              </label>
              <select
                disabled={!unit1UnlockedAll}
                value={dietChoice}
                onChange={(e) => {
                  const val = e.target.value;
                  setDietChoice(val);
                  if (val !== '__other__') {
                    setSheetForm({ ...sheetForm, dietaryNote: val });
                  }
                }}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900 disabled:bg-slate-100"
              >
                <option value="Standard équilibré (aucune restriction)">
                  {tr('Standard équilibré (aucune restriction)', 'Standard balanced (no restrictions)')}
                </option>
                {PANORAMA_REGIMES.map((r) => (
                  <option key={r.id} value={r.name}>
                    {lang === 'en' ? r.englishName : r.name}
                  </option>
                ))}
                <option value="__other__">{tr('Autre (préciser)…', 'Other (specify)…')}</option>
              </select>
              {dietChoice === '__other__' && (
                <input
                  type="text"
                  required
                  disabled={!unit1UnlockedAll}
                  value={customDiet}
                  onChange={(e) => {
                    setCustomDiet(e.target.value);
                    setSheetForm({ ...sheetForm, dietaryNote: e.target.value });
                  }}
                  placeholder={tr('Précise ton régime ou contrainte…', 'Specify your diet or restriction…')}
                  className="mt-2 w-full rounded-lg border border-sky-300 px-3 py-2 text-slate-900 disabled:bg-slate-100"
                />
              )}
            </div>

            {/* Levier à améliorer en priorité */}
            <div>
              <label className="block font-semibold text-slate-800">
                {tr('Levier à améliorer en priorité', 'Priority improvement lever')}
              </label>
              <select
                disabled={!unit1UnlockedAll}
                value={sheetForm.mainLever}
                onChange={(e) => setSheetForm({ ...sheetForm, mainLever: e.target.value })}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900 disabled:bg-slate-100"
              >
                <option value="Sommeil & écrans le soir">
                  {tr('Sommeil & écrans le soir', 'Sleep & evening screens')}
                </option>
                <option value="Nutrition & hydratation">
                  {tr('Nutrition & hydratation', 'Nutrition & hydration')}
                </option>
                <option value="Récupération active & repos">
                  {tr('Récupération active & repos', 'Active recovery & rest')}
                </option>
                <option value="Gestion du stress">
                  {tr('Gestion du stress', 'Stress management')}
                </option>
              </select>
            </div>

            <div className="sm:col-span-3 flex flex-wrap items-center gap-3 pt-1">
              <button
                type="submit"
                disabled={!canSyncProgress || !unit1UnlockedAll}
                className="inline-flex items-center gap-1.5 rounded-lg bg-sky-700 px-5 py-2.5 text-xs font-semibold text-white hover:bg-sky-800 disabled:opacity-40"
              >
                <Save className="h-3.5 w-3.5" aria-hidden="true" />
                {tr('Enregistrer ma fiche de sportif', 'Save my athlete profile')}
              </button>
              {sheetSaved && (
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                  <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                  {tr('Fiche enregistrée pour ton enseignant !', 'Profile saved for your teacher!')}
                </span>
              )}
              {!canSyncProgress && (
                <span className="text-xs text-amber-700">
                  {tr(
                    'Connecte-toi sur l’accueil pour envoyer ta fiche à ton enseignant.',
                    'Sign in on the Home page to send your profile to your teacher.'
                  )}
                </span>
              )}
            </div>
          </form>
        </section>
      )}
    </main>
  );
};
