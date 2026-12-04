import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  ClipboardCheck,
  Save,
  User
} from 'lucide-react';
import {
  AthleteProfile,
  CapstoneProjectSubmission,
  StudentProgressRecord
} from '../types/game';
import { calculateDEJ, calculateIMC, calculateMB } from '../data/athletes';
import { findPanoramaRegime } from '../data/regimes';
import { ScientificCalculator } from './ScientificCalculator';
import { useLang } from '../i18n/LanguageContext';

interface CapstoneProjectViewProps {
  athletes: AthleteProfile[];
  progress: StudentProgressRecord | null;
  canSyncProgress: boolean;
  onSubmitProject: (project: Omit<CapstoneProjectSubmission, 'submittedAt'>) => Promise<void>;
  onBack: () => void;
}

export const CapstoneProjectView: React.FC<CapstoneProjectViewProps> = ({
  athletes,
  progress,
  canSyncProgress,
  onSubmitProject,
  onBack
}) => {
  const { lang, tr } = useLang();
  const existing = progress?.capstoneProject;
  const [selectedId, setSelectedId] = useState(
    existing?.athleteId ?? progress?.assignedAthleteId ?? athletes[0]?.id ?? ''
  );
  const [perfDiagnosis, setPerfDiagnosis] = useState(existing?.perfDiagnosis ?? '');
  const [budgetTaxCalc, setBudgetTaxCalc] = useState(existing?.budgetTaxCalc ?? '');
  const [regimeAnalysis, setRegimeAnalysis] = useState(existing?.regimeAnalysis ?? '');
  const [energyMacrosPlan, setEnergyMacrosPlan] = useState(existing?.energyMacrosPlan ?? '');
  const [competitionMenu, setCompetitionMenu] = useState(existing?.competitionMenu ?? '');
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [imgErr, setImgErr] = useState<Record<string, boolean>>({});

  const athlete = useMemo(
    () => athletes.find((a) => a.id === selectedId) ?? athletes[0],
    [athletes, selectedId]
  );

  if (!athlete) {
    return (
      <main className="mx-auto max-w-4xl px-4 py-8">
        <p className="text-sm text-slate-600">{tr('Aucun athlète disponible.', 'No athlete available.')}</p>
      </main>
    );
  }

  const { formulaName, mb } = calculateMB(athlete);
  const dej = calculateDEJ(athlete);
  const imc = calculateIMC(athlete);
  const panorama = findPanoramaRegime(athlete.dietaryRegime);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    if (!canSyncProgress) {
      setErrorMsg(
        tr(
          'Connecte-toi (Google ou identité rapide) sur l’accueil avant d’envoyer ton projet.',
          'Sign in (Google or quick identity) on the home page before submitting your project.'
        )
      );
      return;
    }
    if (
      !perfDiagnosis.trim() ||
      !regimeAnalysis.trim() ||
      !energyMacrosPlan.trim() ||
      !competitionMenu.trim()
    ) {
      setErrorMsg(
        tr(
          'Complète toutes les parties du dossier avant de remettre ton projet.',
          'Complete all sections of the file before submitting your project.'
        )
      );
      return;
    }

    setSaving(true);
    try {
      await onSubmitProject({
        athleteId: athlete.id,
        athleteName: athlete.name,
        perfDiagnosis: perfDiagnosis.trim(),
        budgetTaxCalc: budgetTaxCalc.trim(),
        regimeAnalysis: regimeAnalysis.trim(),
        energyMacrosPlan: energyMacrosPlan.trim(),
        competitionMenu: competitionMenu.trim()
      });
      setSavedNotice(true);
      setTimeout(() => setSavedNotice(false), 3500);
    } catch {
      setErrorMsg(tr('Erreur lors de l’envoi du projet.', 'Error submitting the project.'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <p className="font-mono text-xs font-semibold text-emerald-700">
            {tr(
              'Projet Final de Synthèse · Compétences C1, C3, C4, C5, C6',
              'Final Capstone Project · Competencies C1, C3, C4, C5, C6'
            )}
          </p>
          <h1 className="mt-1 font-display text-2xl font-bold text-slate-900 sm:text-3xl">
            {tr('Dossier Coach 360°', '360° Coach Dossier')}
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            {tr(
              `Prends le rôle d’un coach nutritionnel pour l’un(e) des ${athletes.length} athlètes et rédige sa stratégie complète de performance.`,
              `Take on the role of a nutrition coach for one of the ${athletes.length} athletes and write their complete performance strategy.`
            )}
          </p>
        </div>

        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 whitespace-nowrap shrink-0"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          {tr('Retour à l’accueil', 'Back to home')}
        </button>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* LEFT: ATHLETE REFERENCE CARD */}
        <aside className="space-y-4 lg:col-span-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4">
            <div>
              <label htmlFor="proj-ath" className="block text-xs font-bold text-slate-900">
                {tr('1. Sélectionner ton athlète à coacher', '1. Select the athlete to coach')}
              </label>
              <select
                id="proj-ath"
                value={athlete.id}
                onChange={(e) => setSelectedId(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900"
              >
                {athletes.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.ficheNumber ? `#${a.ficheNumber} · ` : ''}{a.name} ({a.sport})
                  </option>
                ))}
              </select>
            </div>

            {athlete.imageUrl && !imgErr[athlete.id] ? (
              <div className="aspect-[4/3] overflow-hidden rounded-xl bg-slate-100">
                <img
                  src={athlete.imageUrl}
                  alt={athlete.name}
                  referrerPolicy="no-referrer"
                  onError={() => setImgErr((p) => ({ ...p, [athlete.id]: true }))}
                  className="h-full w-full object-cover object-top"
                />
              </div>
            ) : (
              <div className="flex h-36 items-center justify-center rounded-xl bg-slate-100 text-slate-400">
                <User className="h-10 w-10" aria-hidden="true" />
              </div>
            )}

            <div className="space-y-2 text-xs">
              <p className="font-display text-lg font-bold text-slate-900">{athlete.name}</p>
              <p className="font-medium text-sky-700">
                {athlete.level} · {athlete.sport} · {athlete.age} {tr('ans', 'yrs')} ({athlete.sex})
              </p>
              <p className="text-slate-600 leading-relaxed">{athlete.bio}</p>

              <div className="border-t border-slate-100 pt-2.5 space-y-1 tabular-nums">
                <p>
                  <span className="text-slate-500">{tr('Volume :', 'Volume:')}</span>{' '}
                  <strong className="text-slate-800">{athlete.frequency}</strong>
                </p>
                <p>
                  <span className="text-slate-500">{tr('Gabarit :', 'Profile:')}</span>{' '}
                  <strong className="font-mono text-slate-900">
                    {athlete.weightKg} kg · {athlete.heightCm} cm · {tr('NAP', 'PAL')} {athlete.nap}
                  </strong>
                </p>
                <p>
                  <span className="text-slate-500">{tr('Repères S31 :', 'S31 Ref:')}</span>{' '}
                  <strong className="text-slate-900">
                    {athlete.annualIncomeLabel ?? tr('Non précisé', 'Not specified')}
                    {athlete.taxRatePct ? ` (${tr('impôt simplifié', 'simplified tax')} ${athlete.taxRatePct}%)` : ''}
                  </strong>
                </p>
              </div>

              <div className="rounded-xl bg-slate-50 p-3 space-y-1">
                <p className="font-bold text-slate-900">{tr('Régime :', 'Diet:')} {athlete.dietaryRegime}</p>
                <p className="text-slate-600">
                  {athlete.regimeCategory ??
                    (panorama?.category === 'biologique'
                      ? tr('Contrainte biologique (Nutrition)', 'Biological constraint (Nutrition)')
                      : tr('Choix (Alimentation)', 'Choice (Diet)'))}
                </p>
                <p className="text-slate-600 leading-relaxed">{athlete.regimeWatchout}</p>
              </div>

              <div className="rounded-xl border border-slate-200 bg-white p-3 space-y-1 tabular-nums">
                <p className="font-semibold text-slate-800">
                  {tr('Repères de vérification', 'Reference checks')} ({formulaName.split(' ')[0]}):
                </p>
                <p className="font-mono text-slate-700">
                  {tr('MB', 'BMR')} ≈ {mb} {tr('kcal/j', 'kcal/d')} · {tr('DEJ', 'TDEE')} ≈ {dej} {tr('kcal/j', 'kcal/d')} · {tr('IMC', 'BMI')} {imc}
                </p>
                <p className="font-mono text-slate-700">
                  {tr('Glucides', 'Carbs')} {athlete.carbsRange[0]}–{athlete.carbsRange[1]} g/kg · {tr('Prot.', 'Prot.')}{' '}
                  {athlete.proteinRange[0]}–{athlete.proteinRange[1]} g/kg
                </p>
              </div>
            </div>
          </div>
        </aside>

        {/* RIGHT: STRUCTURED CAPSTONE FORM */}
        <form onSubmit={handleSubmit} className="space-y-5 lg:col-span-8">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
              <h2 className="font-display text-lg font-bold text-slate-900 inline-flex items-center gap-2">
                <ClipboardCheck className="h-4 w-4 text-emerald-700" aria-hidden="true" />
                {tr(
                  `2. Rédiger le Dossier Coach 360° de ${athlete.name}`,
                  `2. Write ${athlete.name}’s 360° Coach Dossier`
                )}
              </h2>
              {existing && (
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                  <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                  {tr('Dernière remise le', 'Last submitted on')}{' '}
                  {new Date(existing.submittedAt).toLocaleDateString(lang === 'en' ? 'en-CA' : 'fr-CA')}
                </span>
              )}
            </div>

            <ScientificCalculator
              contextHint={tr(
                'Calculs du dossier : IMC = Poids ÷ Taille² (bouton x²), MB, DEJ = MB × NAP, g/kg et impôt S31 (%).',
                'Dossier calculations: BMI = Weight ÷ Height² (x² key), BMR, TDEE = BMR × PAL, g/kg and S31 tax (%).'
              )}
            />

            <div>
              <label className="block text-xs font-bold text-slate-900">
                {tr(
                  'Partie 1 (Unit 1) · Diagnostic Charge / Fatigue & Leviers de récupération',
                  'Part 1 (Unit 1) · Load / Fatigue Diagnosis & Recovery Levers'
                )}
              </label>
              <p className="mt-0.5 text-xs text-slate-500">
                {tr(
                  'Identifie les risques de fatigue ou de pression liés à son emploi du temps et propose 2 actions concrètes (sommeil, affûtage avant compétition, gestion du stress).',
                  'Identify fatigue or pressure risks linked to their schedule and propose 2 concrete actions (sleep, pre-competition tapering, stress management).'
                )}
              </p>
              <textarea
                rows={3}
                required
                value={perfDiagnosis}
                onChange={(e) => setPerfDiagnosis(e.target.value)}
                placeholder={tr(
                  "Ex. Avec ses déplacements et son volume d'entraînement, le dénominateur Fatigue risque d'augmenter...",
                  'Ex. With travel and training volume, the Fatigue denominator may rise...'
                )}
                className="mt-2 w-full rounded-xl border border-slate-300 p-3 text-xs text-slate-900 focus:border-sky-600 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-900">
                {tr(
                  'Partie 2 (Unit 1 · S31) · Réalité économique, impôt simplifié & budget alimentaire',
                  'Part 2 (Unit 1 · S31) · Economic Reality, Simplified Tax & Food Budget'
                )}
              </label>
              <p className="mt-0.5 text-xs text-slate-500">
                {tr(
                  `Estime son revenu net approximatif après le taux d’impôt indiqué (${athlete.taxRatePct ?? 45}%) et explique comment cela influence ses choix alimentaires quotidiens.`,
                  `Estimate approximate net income after the listed tax rate (${athlete.taxRatePct ?? 45}%) and explain how it shapes daily food choices.`
                )}
              </p>
              <textarea
                rows={2}
                value={budgetTaxCalc}
                onChange={(e) => setBudgetTaxCalc(e.target.value)}
                placeholder={tr(
                  'Ex. Revenu brut indiqué → estimation nette après impôt ; stratégie de courses accessibles...',
                  'Ex. Gross income → estimated net after tax; affordable grocery strategy...'
                )}
                className="mt-2 w-full rounded-xl border border-slate-300 p-3 text-xs text-slate-900 focus:border-sky-600 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-900">
                {tr(
                  `Partie 3 (Unit 2) · Analyse du Régime alimentaire (${athlete.dietaryRegime})`,
                  `Part 3 (Unit 2) · Dietary Regime Analysis (${athlete.dietaryRegime})`
                )}
              </label>
              <p className="mt-0.5 text-xs text-slate-500">
                {tr(
                  'Indique s’il s’agit d’un CHOIX (Alimentation) ou d’une CONTRAINTE BIOLOGIQUE (Nutrition), liste les aliments exclus et les risques de carences ou pièges sur les étiquettes.',
                  'State whether it is a CHOICE (Diet) or BIOLOGICAL CONSTRAINT (Nutrition), list excluded foods, deficiency risks, and label traps.'
                )}
              </p>
              <textarea
                rows={3}
                required
                value={regimeAnalysis}
                onChange={(e) => setRegimeAnalysis(e.target.value)}
                placeholder={tr(
                  "Ex. Il s'agit d'un régime de choix / contrainte biologique ; aliments à éviter et remplacements...",
                  'Ex. This is a choice / biological constraint regime; foods to avoid and substitutes...'
                )}
                className="mt-2 w-full rounded-xl border border-slate-300 p-3 text-xs text-slate-900 focus:border-sky-600 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-900">
                {tr(
                  'Partie 4 (Units 3 & 4) · Calculs MB, DEJ, Limites de l’IMC & Cibles g/kg/jour',
                  'Part 4 (Units 3 & 4) · BMR, TDEE, BMI Limits & g/kg/day Targets'
                )}
              </label>
              <p className="mt-0.5 text-xs text-slate-500">
                {tr(
                  `Détaille ton calcul du MB (Mifflin-St Jeor ou Schofield), de la DEJ (MB × ${athlete.nap}), des besoins en glucides et protéines en grammes/jour, et commente son IMC (${imc}).`,
                  `Detail your BMR calculation (Mifflin-St Jeor or Schofield), TDEE (BMR × ${athlete.nap}), daily carb and protein targets in g/day, and comment on BMI (${imc}).`
                )}
              </p>
              <textarea
                rows={3}
                required
                value={energyMacrosPlan}
                onChange={(e) => setEnergyMacrosPlan(e.target.value)}
                placeholder={tr(
                  'Ex. MB = ... kcal ; DEJ = ... kcal ; Glucides = ... g/j ; Protéines = ... g/j ; IMC limite car...',
                  'Ex. BMR = ... kcal; TDEE = ... kcal; Carbs = ... g/d; Protein = ... g/d; BMI limited because...'
                )}
                className="mt-2 w-full rounded-xl border border-slate-300 p-3 text-xs text-slate-900 focus:border-sky-600 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-900">
                {tr(
                  'Partie 5 (Unit 5) · Menu « Jour de Compétition » réaliste, Hydratation & Salubrité',
                  'Part 5 (Unit 5) · Realistic "Competition Day" Menu, Hydration & Food Safety'
                )}
              </label>
              <p className="mt-0.5 text-xs text-slate-500">
                {tr(
                  `Propose un déjeuner, un dîner/lunch (chaîne du froid, budget), une collation post-effort et le plan d’hydratation compatibles avec son régime (${athlete.dietaryRegime}).`,
                  `Propose breakfast, packed lunch (cold chain, budget), post-effort snack, and hydration plan compatible with their diet (${athlete.dietaryRegime}).`
                )}
              </p>
              <textarea
                rows={4}
                required
                value={competitionMenu}
                onChange={(e) => setCompetitionMenu(e.target.value)}
                placeholder={tr(
                  "Ex. Déjeuner 3h avant l'effort... Lunch isotherme avec bloc réfrigérant... Hydratation 500 mL/h...",
                  'Ex. Breakfast 3h before effort... Insulated lunch with ice pack... Hydration 500 mL/h...'
                )}
                className="mt-2 w-full rounded-xl border border-slate-300 p-3 text-xs text-slate-900 focus:border-sky-600 focus:outline-none"
              />
            </div>

            {errorMsg && (
              <p role="alert" className="text-xs font-semibold text-red-700">
                {errorMsg}
              </p>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
              <button
                type="submit"
                disabled={saving}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-emerald-700 px-6 py-2.5 text-xs font-semibold text-white hover:bg-emerald-800 disabled:opacity-50"
              >
                <Save className="h-4 w-4" aria-hidden="true" />
                {saving
                  ? tr('Envoi en cours…', 'Submitting…')
                  : tr('Remettre mon Dossier Coach 360°', 'Submit my 360° Coach Dossier')}
              </button>

              {savedNotice && (
                <span className="text-xs font-semibold text-emerald-700">
                  {tr(
                    'Dossier remis ! Ton enseignant peut maintenant valider tes compétences C1–C6.',
                    'Dossier submitted! Your teacher can now validate competencies C1–C6.'
                  )}
                </span>
              )}
            </div>
          </div>
        </form>
      </div>
    </main>
  );
};
