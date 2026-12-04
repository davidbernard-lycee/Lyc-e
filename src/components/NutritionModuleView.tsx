import React from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2, Gauge, Lock, Utensils } from 'lucide-react';
import {
  CurriculumGateId,
  StudentProgressRecord,
  TeacherConfig,
  UnitId
} from '../types/game';
import { getCurriculumUnits } from '../i18n/curriculumEn';
import { useLang } from '../i18n/LanguageContext';

interface NutritionModuleViewProps {
  config: TeacherConfig;
  progress: StudentProgressRecord | null;
  onOpenUnit: (unitId: UnitId) => void;
  onBack: () => void;
}

export const NutritionModuleView: React.FC<NutritionModuleViewProps> = ({
  config,
  progress,
  onOpenUnit,
  onBack
}) => {
  const { lang, tr } = useLang();
  const isGateOpen = (gate: CurriculumGateId) => config.unlockedGates.includes(gate);
  const allUnits = getCurriculumUnits(lang);
  const introUnit = allUnits.find((u) => u.id === 'unit1');
  const nutritionUnits = allUnits.filter((u) => u.id !== 'unit1');
  const completedCount = nutritionUnits.filter((u) => progress?.units?.[u.id]?.completed).length;

  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <p className="font-mono text-xs font-semibold text-sky-700">
            {tr('Chapitre 2 · Compétences C2 à C6', 'Chapter 2 · Competencies C2 to C6')}
          </p>
          <h1 className="mt-1 font-display text-2xl font-bold text-slate-900 sm:text-3xl inline-flex items-center gap-2.5">
            <Utensils className="h-6 w-6 text-sky-700" aria-hidden="true" />
            {tr('2. Alimentation et Nutrition', '2. Food & Nutrition')}
          </h1>
          <p className="mt-1 text-sm text-slate-600 tabular-nums">
            {completedCount} / {nutritionUnits.length}{' '}
            {tr(
              'unités validées · 5 exercices séquentiels par unité',
              'units completed · 5 sequential exercises per unit'
            )}
          </p>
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

      {introUnit && isGateOpen('unit1') && !progress?.units?.unit1?.completed && (
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-sky-200 bg-sky-50/50 p-4">
          <div className="flex items-center gap-2.5 text-xs text-slate-700">
            <Gauge className="h-4 w-4 text-sky-700 shrink-0" aria-hidden="true" />
            <span>
              {tr('Tu n’as pas encore terminé ', 'You haven’t completed ')}
              <strong>{tr('1. La performance sportive', '1. Sports Performance')}</strong>
              {tr(
                ' (équation de la performance et fiche de sportif).',
                ' (performance equation and athlete profile).'
              )}
            </span>
          </div>
          <button
            type="button"
            onClick={() => onOpenUnit('unit1')}
            className="inline-flex items-center gap-1.5 rounded-lg bg-sky-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-sky-800 whitespace-nowrap"
          >
            {tr('Ouvrir Unité 1', 'Open Unit 1')}
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      )}

      <section className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
        {nutritionUnits.map((unit) => {
          const open = isGateOpen(unit.id);
          const entry = progress?.units?.[unit.id];
          const solvedCount =
            entry?.completedExerciseIds?.length ?? entry?.completedQuestions ?? 0;

          return (
            <article
              key={unit.id}
              className={`flex flex-col justify-between rounded-2xl border p-6 ${
                open
                  ? 'border-slate-200 bg-white'
                  : 'border-slate-200 bg-slate-100/80 opacity-80'
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-mono font-bold text-sky-700">
                    {tr(`Unité ${unit.number}`, `Unit ${unit.number}`)} · {unit.competencyIds.join(' · ')}
                  </span>
                  {entry?.completed ? (
                    <span className="inline-flex items-center gap-1 font-semibold text-emerald-700 tabular-nums">
                      <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                      5 / 5
                    </span>
                  ) : !open ? (
                    <span className="inline-flex items-center gap-1 text-slate-500">
                      <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                      {tr('Verrouillé', 'Locked')}
                    </span>
                  ) : (
                    <span className="font-mono text-slate-500 tabular-nums">
                      {solvedCount} / 5 {tr('exercices', 'exercises')}
                    </span>
                  )}
                </div>

                <h2 className="mt-2 font-display text-lg font-bold text-slate-900">
                  {unit.title}
                </h2>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                  {unit.subtitle}
                </p>
              </div>

              <div className="mt-5 border-t border-slate-100 pt-4">
                <button
                  type="button"
                  disabled={!open}
                  onClick={() => onOpenUnit(unit.id)}
                  className={`inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold transition-colors ${
                    open
                      ? 'bg-sky-700 text-white hover:bg-sky-800'
                      : 'bg-slate-200 text-slate-500 cursor-not-allowed'
                  }`}
                >
                  {open ? (
                    <>
                      {entry?.completed
                        ? tr('Revoir cette unité', 'Review this unit')
                        : tr(`Ouvrir l’Unité ${unit.number}`, `Open Unit ${unit.number}`)}
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </>
                  ) : (
                    <>
                      <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                      {tr('Verrouillé par l’enseignant', 'Locked by teacher')}
                    </>
                  )}
                </button>
              </div>
            </article>
          );
        })}
      </section>
    </main>
  );
};
