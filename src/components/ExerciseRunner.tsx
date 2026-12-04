import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowRight,
  ArrowUp,
  CheckCircle2,
  ShieldCheck,
  UserPlus,
  XCircle
} from 'lucide-react';
import {
  CompetencyId,
  InteractiveExercise,
  ModuleProgressId,
  PerformancePhaseId,
  StudentProgressRecord
} from '../types/game';
import { ScientificCalculator } from './ScientificCalculator';
import { useLang } from '../i18n/LanguageContext';

interface ExerciseRunnerProps {
  moduleId: ModuleProgressId;
  exercises: InteractiveExercise[];
  progress: StudentProgressRecord | null;
  canSyncProgress: boolean;
  onSyncProgress: (
    moduleId: ModuleProgressId,
    completedQuestions: number,
    totalQuestions: number,
    correctFirstTry: number,
    completed: boolean,
    completedExerciseIds: string[],
    touchedCompetencyIds: CompetencyId[]
  ) => Promise<void>;
  onJumpToAthleteSheet?: () => void;
}

function shuffleArray<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function shuffleSequenceNotSolved<T extends { correctIndex: number }>(items: T[]): T[] {
  if (items.length <= 1) return [...items];
  // Repeat random shuffle until NO item sits in its solved index (complete derangement)
  for (let tries = 0; tries < 40; tries += 1) {
    const candidate = shuffleArray(items);
    if (candidate.every((step, idx) => step.correctIndex !== idx)) {
      return candidate;
    }
  }
  // Fallback: Sattolo's cyclic permutation on items sorted by correctIndex guarantees 0 fixed points
  const sorted = [...items].sort((a, b) => a.correctIndex - b.correctIndex);
  for (let i = sorted.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * i);
    [sorted[i], sorted[j]] = [sorted[j], sorted[i]];
  }
  return sorted;
}

export const ExerciseRunner: React.FC<ExerciseRunnerProps> = ({
  moduleId,
  exercises,
  progress,
  canSyncProgress,
  onSyncProgress,
  onJumpToAthleteSheet
}) => {
  const { tr } = useLang();
  const savedUnit = progress?.units?.[moduleId];

  const [completedIds, setCompletedIds] = useState<string[]>(
    savedUnit?.completedExerciseIds ?? []
  );
  const [firstTryWrongIds, setFirstTryWrongIds] = useState<string[]>([]);
  const [activeIndex, setActiveIndex] = useState(0);
  const [syncNotice, setSyncNotice] = useState('');
  const [lastTransitionNotice, setLastTransitionNotice] = useState<{
    ok: boolean;
    exNumber: number;
    title: string;
    msg: string;
  } | null>(null);
  const [missingAlertExId, setMissingAlertExId] = useState<string | null>(null);

  // Randomize all options/cards/steps per module/exercise set so right answers are never predictably #1
  const shuffledBank = useMemo(() => {
    const map: Record<
      string,
      {
        mcqOptions: { id: string; label: string }[];
        sortCards: { id: string; label: string; correctBucket: 'left' | 'right' }[];
        sequenceSteps: { id: string; label: string; correctIndex: number }[];
        verdictOptions: { id: string; label: string }[];
        matchOptionsByPair: Record<string, string[]>;
        regimeOptionsByCase: Record<string, { id: string; label: string }[]>;
      }
    > = {};

    for (const ex of exercises) {
      const matchOptionsByPair: Record<string, string[]> = {};
      if (ex.matchPairs) {
        for (const p of ex.matchPairs) {
          matchOptionsByPair[p.id] = shuffleArray(p.options);
        }
      }
      const regimeOptionsByCase: Record<string, { id: string; label: string }[]> = {};
      if (ex.regimeAuditCases) {
        for (const c of ex.regimeAuditCases) {
          regimeOptionsByCase[c.id] = shuffleArray(c.options);
        }
      }
      map[ex.id] = {
        mcqOptions: ex.mcqOptions ? shuffleArray(ex.mcqOptions) : [],
        sortCards: ex.sortCards ? shuffleArray(ex.sortCards) : [],
        sequenceSteps: ex.sequenceSteps ? shuffleSequenceNotSolved(ex.sequenceSteps) : [],
        verdictOptions: ex.labelDuel?.verdictOptions
          ? shuffleArray(ex.labelDuel.verdictOptions)
          : [],
        matchOptionsByPair,
        regimeOptionsByCase
      };
    }
    return map;
  }, [exercises]);

  const [initializedForModule, setInitializedForModule] = useState<string>('');

  // Sync saved completedIds when moduleId or saved progress loads
  useEffect(() => {
    const unitRecord = progress?.units?.[moduleId];
    const restored = unitRecord?.completedExerciseIds ?? [];
    setCompletedIds(restored);
    if (initializedForModule !== moduleId) {
      const savedCorrect = Math.min(restored.length, unitRecord?.correctFirstTry ?? restored.length);
      setFirstTryWrongIds(restored.slice(savedCorrect));
      const firstUnsolvedIdx = exercises.findIndex((ex) => !restored.includes(ex.id));
      setActiveIndex(firstUnsolvedIdx >= 0 ? firstUnsolvedIdx : Math.max(0, exercises.length - 1));
      setSyncNotice('');
      setLastTransitionNotice(null);
      setMissingAlertExId(null);
      setInitializedForModule(moduleId);
    }
  }, [moduleId, exercises, progress?.units, initializedForModule]);

  // Reset user selections only for sequence / match if language swaps (labels changed)
  useEffect(() => {
    setSeqLists({});
    setMatchInputs({});
  }, [exercises]);

  // Interactive states keyed by exercise.id
  // 1. slider-challenge
  const [perfCharge, setPerfCharge] = useState(40);
  const [perfFatigue, setPerfFatigue] = useState(65);

  const [sleepHours, setSleepHours] = useState(6.5);
  const [screensOff, setScreensOff] = useState(false);
  const [restDays, setRestDays] = useState(0);

  const [mentalRawStress, setMentalRawStress] = useState(80);
  const [mentalRoutine, setMentalRoutine] = useState(false);

  // 2. binary-sort
  const [sortChoices, setSortChoices] = useState<Record<string, Record<string, 'left' | 'right'>>>({});

  // 3. sequence-order
  const [seqLists, setSeqLists] = useState<
    Record<string, { id: string; label: string; correctIndex: number }[]>
  >({});

  // 4. label-detective
  const [sugarInputs, setSugarInputs] = useState<
    Record<string, { totalA: string; totalB: string; verdict: string }>
  >({});

  // 5. athlete-regime-audit
  const [regimeInputs, setRegimeInputs] = useState<
    Record<string, Record<string, { category: '' | 'choix' | 'biologique'; optionId: string }>>
  >({});

  // 6. energy-calculator
  const [energyInputs, setEnergyInputs] = useState<
    Record<string, { mb: string; dej: string; balance: '' | 'excedentaire' | 'equilibre' | 'deficitaire' }>
  >({});

  // 7. macro-match
  const [matchInputs, setMatchInputs] = useState<Record<string, Record<string, string>>>({});

  // 8. number-input
  const [numberInputs, setNumberInputs] = useState<Record<string, string>>({});

  // 9. perf-two-phases
  const [twoPhasesInputs, setTwoPhasesInputs] = useState<
    Record<string, Record<string, { value: string; phase: '' | PerformancePhaseId }>>
  >({});

  // 10. mcq
  const [mcqInputs, setMcqInputs] = useState<Record<string, string>>({});

  // Validation feedback per exercise
  const [feedback, setFeedback] = useState<Record<string, { ok: boolean; msg: string }>>({});

  const activeEx = exercises[activeIndex] ?? exercises[0];
  if (!activeEx) return null;

  const getSequenceForEx = (ex: InteractiveExercise) => {
    return seqLists[ex.id] ?? shuffledBank[ex.id]?.sequenceSteps ?? [];
  };

  const moveSeqItem = (ex: InteractiveExercise, idx: number, delta: -1 | 1) => {
    const list = [...getSequenceForEx(ex)];
    const target = idx + delta;
    if (target < 0 || target >= list.length) return;
    const tmp = list[idx];
    list[idx] = list[target];
    list[target] = tmp;
    setSeqLists((prev) => ({ ...prev, [ex.id]: list }));
    setFeedback((prev) => {
      const next = { ...prev };
      delete next[ex.id];
      return next;
    });
  };

  const clearMissingAlert = (exId: string) => {
    setMissingAlertExId((prev) => (prev === exId ? null : prev));
  };

  const markAttemptResult = async (ex: InteractiveExercise, isCorrect: boolean, customError: string) => {
    setMissingAlertExId(null);
    const alreadySubmitted = completedIds.includes(ex.id);
    const nextWrongIds =
      !isCorrect && !alreadySubmitted && !firstTryWrongIds.includes(ex.id)
        ? [...firstTryWrongIds, ex.id]
        : firstTryWrongIds;

    if (nextWrongIds !== firstTryWrongIds) {
      setFirstTryWrongIds(nextWrongIds);
    }

    const nextCompleted = alreadySubmitted ? completedIds : [...completedIds, ex.id];
    setCompletedIds(nextCompleted);

    const wrongMsg = `${customError} ${tr(
      'Réponse enregistrée pour l’évaluation des compétences.',
      'Response recorded for competency evaluation.'
    )}`;

    setFeedback((prev) => ({
      ...prev,
      [ex.id]: isCorrect
        ? { ok: true, msg: ex.explanation }
        : { ok: false, msg: wrongMsg }
    }));

    const currentIdx = exercises.findIndex((item) => item.id === ex.id);
    if (currentIdx >= 0 && currentIdx < exercises.length - 1) {
      setLastTransitionNotice({
        ok: isCorrect,
        exNumber: currentIdx + 1,
        title: ex.title,
        msg: isCorrect ? ex.explanation : wrongMsg
      });
      setActiveIndex(currentIdx + 1);
    } else {
      setLastTransitionNotice(null);
    }

    const touchedCompetencies = Array.from(
      new Set(
        exercises
          .filter((item) => nextCompleted.includes(item.id))
          .map((item) => item.competencyId)
      )
    );
    const firstTryCorrectCount = nextCompleted.filter((id) => !nextWrongIds.includes(id)).length;
    const allCompleted = nextCompleted.length === exercises.length;

    if (canSyncProgress) {
      try {
        await onSyncProgress(
          moduleId,
          nextCompleted.length,
          exercises.length,
          firstTryCorrectCount,
          allCompleted,
          nextCompleted,
          touchedCompetencies
        );
        setSyncNotice(
          allCompleted
            ? tr(
                `Les 5 exercices sont complétés et la compétence (${touchedCompetencies.join(', ')}) est enregistrée.`,
                `All 5 exercises completed and competency (${touchedCompetencies.join(', ')}) saved.`
              )
            : tr(
                `Réponse enregistrée · Compétence ${ex.competencyId} transmise à ton enseignant.`,
                `Response recorded · Competency ${ex.competencyId} sent to your teacher.`
              )
        );
      } catch {
        setSyncNotice(
          tr(
            'Connecte-toi sur l’accueil pour enregistrer ton avancement.',
            'Sign in on the Home page to save your progress.'
          )
        );
      }
    }
  };

  const handleCheckActive = async () => {
    const ex = activeEx;

    if (ex.type === 'slider-challenge' && ex.sliderProblem) {
      if (ex.sliderProblem.mode === 'perf-tapering') {
        const perf = Math.round(85 * (perfCharge / Math.max(10, perfFatigue)));
        const ok = perfCharge >= 60 && perfFatigue <= 35 && perf >= 150;
        await markAttemptResult(
          ex,
          ok,
          tr(
            `Indice actuel : ${perf}. Ajuste la Charge (sans tomber en sous-entraînement) et réduis la Fatigue cumulée pour atteindre un Indice d’au moins 150.`,
            `Current Index: ${perf}. Adjust Training Load (without undertraining) and reduce Accumulated Fatigue to reach an Index of at least 150.`
          )
        );
        return;
      }
      if (ex.sliderProblem.mode === 'sleep-recup') {
        const effective = Math.max(4, sleepHours - (screensOff ? 0 : 1));
        const ok = screensOff && effective >= 8.5 && restDays >= 1;
        await markAttemptResult(
          ex,
          ok,
          tr(
            `Sommeil effectif : ${effective.toFixed(1)}h · Écrans coupés : ${screensOff ? 'Oui' : 'Non'} · Repos : ${restDays} j. Vise ≥ 8,5h effectives sans écrans et ≥ 1 jour de repos.`,
            `Effective sleep: ${effective.toFixed(1)}h · Screens off: ${screensOff ? 'Yes' : 'No'} · Rest: ${restDays} d. Aim for ≥ 8.5h screen-free sleep and ≥ 1 rest day.`
          )
        );
        return;
      }
      if (ex.sliderProblem.mode === 'mental-zone') {
        const effective = Math.max(5, mentalRawStress - (mentalRoutine ? 20 : 0));
        const ok = mentalRoutine && effective >= 30 && effective <= 55;
        await markAttemptResult(
          ex,
          ok,
          tr(
            `Stress régulé : ${effective}/100 (Routine : ${mentalRoutine ? 'Activée' : 'Désactivée'}). Place le curseur entre 30 et 55 avec la routine activée.`,
            `Regulated stress: ${effective}/100 (Routine: ${mentalRoutine ? 'Active' : 'Off'}). Aim between 30 and 55 with the routine active.`
          )
        );
        return;
      }
    }

    if (ex.type === 'binary-sort' && ex.sortCards) {
      const picks = sortChoices[ex.id] ?? {};
      const allPicked = ex.sortCards.every((c) => picks[c.id] === 'left' || picks[c.id] === 'right');
      if (!allPicked) {
        setMissingAlertExId(ex.id);
        setFeedback((prev) => ({
          ...prev,
          [ex.id]: {
            ok: false,
            msg: tr(
              'Il reste des cartes non classées (encadrées en rouge ci-dessus).',
              'Some cards still need to be sorted (highlighted in red above).'
            )
          }
        }));
        return;
      }
      const wrongCount = ex.sortCards.filter((c) => picks[c.id] !== c.correctBucket).length;
      await markAttemptResult(
        ex,
        wrongCount === 0,
        tr(
          `${wrongCount} carte(s) mal placée(s). ${ex.explanation}`,
          `${wrongCount} card(s) in the wrong column. ${ex.explanation}`
        )
      );
      return;
    }

    if (ex.type === 'sequence-order' && ex.sequenceSteps) {
      const current = getSequenceForEx(ex);
      const wrong = current.filter((s, idx) => s.correctIndex !== idx).length;
      await markAttemptResult(
        ex,
        wrong === 0,
        tr(
          `${wrong} étape(s) n’étaient pas au bon rang. ${ex.explanation}`,
          `${wrong} step(s) were not in the right position. ${ex.explanation}`
        )
      );
      return;
    }

    if (ex.type === 'label-detective' && ex.labelDuel) {
      const val = sugarInputs[ex.id] ?? { totalA: '', totalB: '', verdict: '' };
      const totalANum = Number(val.totalA.replace(',', '.'));
      const totalBNum = Number(val.totalB.replace(',', '.'));
      if (!val.totalA.trim() || !val.totalB.trim() || !val.verdict || Number.isNaN(totalANum) || Number.isNaN(totalBNum)) {
        setMissingAlertExId(ex.id);
        setFeedback((prev) => ({
          ...prev,
          [ex.id]: {
            ok: false,
            msg: tr(
              'Complète les zones manquantes encadrées en rouge avant de continuer.',
              'Complete the missing fields highlighted in red before continuing.'
            )
          }
        }));
        return;
      }
      const expectedB =
        ex.labelDuel.expectedTotalSugarB ??
        ex.labelDuel.productB.portions * ex.labelDuel.productB.sugarPerPortionG;
      const ok =
        Math.abs(totalANum - ex.labelDuel.expectedTotalSugarA) <= 1 &&
        Math.abs(totalBNum - expectedB) <= 1 &&
        val.verdict === ex.labelDuel.correctVerdictId;
      await markAttemptResult(
        ex,
        ok,
        tr(
          'Vérifie le calcul : portions × g de sucre par portion pour chacun des deux paquets.',
          'Check your calculation: servings × g of sugar per serving for each package.'
        )
      );
      return;
    }

    if (ex.type === 'athlete-regime-audit' && ex.regimeAuditCases) {
      const cases = ex.regimeAuditCases;
      const ans = regimeInputs[ex.id] ?? {};
      const complete = cases.every((c) => ans[c.id]?.category && ans[c.id]?.optionId);
      if (!complete) {
        setMissingAlertExId(ex.id);
        setFeedback((prev) => ({
          ...prev,
          [ex.id]: {
            ok: false,
            msg: tr(
              'Complète les éléments manquants encadrés en rouge (nature du régime et plateau) pour chaque athlète.',
              'Complete the missing items highlighted in red (diet category and meal tray) for each athlete.'
            )
          }
        }));
        return;
      }
      const wrong = cases.filter(
        (c) =>
          ans[c.id]?.category !== c.categoryExpected ||
          ans[c.id]?.optionId !== c.correctOptionId
      ).length;
      await markAttemptResult(
        ex,
        wrong === 0,
        tr(
          `${wrong} dossier(s) d’athlète comportent une erreur (rappel : Halal/Casher = choix culturel ; Cœliaque = contrainte biologique auto-immune face au gluten).`,
          `${wrong} athlete file(s) contain an error (reminder: Halal/Kosher = cultural choice; Celiac = autoimmune biological constraint against gluten).`
        )
      );
      return;
    }

    if (ex.type === 'energy-calculator' && ex.energyProblem) {
      const val = energyInputs[ex.id] ?? { mb: '', dej: '', balance: '' };
      const mbNum = Number(val.mb.replace(',', '.'));
      const dejNum = Number(val.dej.replace(',', '.'));
      if (!val.mb.trim() || !val.dej.trim() || !val.balance || Number.isNaN(mbNum) || Number.isNaN(dejNum)) {
        setMissingAlertExId(ex.id);
        setFeedback((prev) => ({
          ...prev,
          [ex.id]: {
            ok: false,
            msg: tr(
              'Remplis les champs manquants encadrés en rouge (MB, DEJ et bilan).',
              'Fill in the missing fields highlighted in red (BMR, TDEE, and balance).'
            )
          }
        }));
        return;
      }
      const okMb = Math.abs(mbNum - ex.energyProblem.expectedMb) <= ex.energyProblem.mbTolerance;
      const okDej = Math.abs(dejNum - ex.energyProblem.expectedDej) <= ex.energyProblem.dejTolerance;
      const okBal = val.balance === ex.energyProblem.expectedBalance;
      await markAttemptResult(
        ex,
        okMb && okDej && okBal,
        !okMb
          ? tr(
              'Revois ton calcul du MB avec la formule Mifflin-St Jeor Femme.',
              'Double-check your BMR calculation using the Female Mifflin-St Jeor formula.'
            )
          : !okDej
          ? tr('La DEJ est égale au MB × NAP (2,1).', 'TDEE equals BMR × PAL (2.1).')
          : tr(
              'Compare l’apport (2 700 kcal) à sa DEJ pour qualifier le bilan.',
              'Compare intake (2,700 kcal) against her TDEE to diagnose the balance.'
            )
      );
      return;
    }

    if (ex.type === 'macro-match' && ex.matchPairs) {
      const picks = matchInputs[ex.id] ?? {};
      const complete = ex.matchPairs.every((p) => Boolean(picks[p.id]));
      if (!complete) {
        setMissingAlertExId(ex.id);
        setFeedback((prev) => ({
          ...prev,
          [ex.id]: {
            ok: false,
            msg: tr(
              'Associe les lignes manquantes encadrées en rouge avant de continuer.',
              'Match the missing rows highlighted in red before continuing.'
            )
          }
        }));
        return;
      }
      const wrong = ex.matchPairs.filter((p) => picks[p.id] !== p.correctOption).length;
      await markAttemptResult(
        ex,
        wrong === 0,
        tr(
          `${wrong} association(s) incorrecte(s). ${ex.explanation}`,
          `${wrong} incorrect match(es). ${ex.explanation}`
        )
      );
      return;
    }

    if (ex.type === 'number-input' && ex.numberProblem) {
      const raw = (numberInputs[ex.id] ?? '').trim().replace(/\s+/g, '').replace(',', '.');
      if (!raw || Number.isNaN(Number(raw))) {
        setMissingAlertExId(ex.id);
        setFeedback((prev) => ({
          ...prev,
          [ex.id]: {
            ok: false,
            msg: tr(
              'Remplis le champ numérique encadré en rouge.',
              'Fill in the numeric field highlighted in red.'
            )
          }
        }));
        return;
      }
      const val = Number(raw);
      const ok = Math.abs(val - ex.numberProblem.expectedValue) <= ex.numberProblem.tolerance;
      await markAttemptResult(
        ex,
        ok,
        tr(
          `Ce n’est pas encore la bonne valeur. Indice : ${ex.numberProblem.hint}`,
          `Not quite right yet. Hint: ${ex.numberProblem.hint}`
        )
      );
      return;
    }

    if (ex.type === 'perf-two-phases' && ex.twoPhasesProblem) {
      const cases = ex.twoPhasesProblem.cases;
      const ans = twoPhasesInputs[ex.id] ?? {};
      const complete = cases.every((c) => {
        const raw = (ans[c.id]?.value ?? '').trim().replace(/\s+/g, '').replace(',', '.');
        return raw.length > 0 && !Number.isNaN(Number(raw)) && Boolean(ans[c.id]?.phase);
      });
      if (!complete) {
        setMissingAlertExId(ex.id);
        setFeedback((prev) => ({
          ...prev,
          [ex.id]: {
            ok: false,
            msg: tr(
              'Complète les champs manquants encadrés en rouge (calcul et phase) pour chaque situation.',
              'Complete the missing fields highlighted in red (calculation and phase) for each situation.'
            )
          }
        }));
        return;
      }
      const wrongCalc = cases.filter((c) => {
        const val = Number((ans[c.id]?.value ?? '').trim().replace(/\s+/g, '').replace(',', '.'));
        return Math.abs(val - c.expectedValue) > c.tolerance;
      }).length;
      const wrongPhase = cases.filter((c) => ans[c.id]?.phase !== c.expectedPhase).length;
      await markAttemptResult(
        ex,
        wrongCalc === 0 && wrongPhase === 0,
        wrongCalc > 0
          ? tr(
              'Vérifie tes calculs avec la formule Potentiel × (Charge ÷ Fatigue).',
              'Check your calculations using Potential × (Load ÷ Fatigue).'
            )
          : tr(
              'Tes calculs sont bons, mais revois la phase associée à l’une des deux situations (compare Fatigue vs Charge).',
              'Your calculations are right, but review the phase selected for one of the situations (compare Fatigue vs Load).'
            )
      );
      return;
    }

    if (ex.type === 'mcq' && ex.correctMcqId) {
      const picked = mcqInputs[ex.id] ?? '';
      if (!picked) {
        setMissingAlertExId(ex.id);
        setFeedback((prev) => ({
          ...prev,
          [ex.id]: {
            ok: false,
            msg: tr(
              'Sélectionne une proposition dans le bloc encadré en rouge.',
              'Select an option in the block highlighted in red.'
            )
          }
        }));
        return;
      }
      await markAttemptResult(
        ex,
        picked === ex.correctMcqId,
        tr(
          'Ce n’était pas la bonne réponse. ' + ex.explanation,
          'That was not the right answer. ' + ex.explanation
        )
      );
    }
  };

  const activeSolved = completedIds.includes(activeEx.id);
  const activeFeedback = feedback[activeEx.id];
  const shuffleForEx = shuffledBank[activeEx.id];

  const perfIndex = Math.round(85 * (perfCharge / Math.max(10, perfFatigue)));
  const sleepEff = Math.max(4, sleepHours - (screensOff ? 0 : 1));
  const mentalEff = Math.max(5, mentalRawStress - (mentalRoutine ? 20 : 0));

  const phaseOptions: { id: PerformancePhaseId; label: string }[] = [
    { id: 'sous-entrainement', label: tr('Sous-entraînement', 'Undertraining') },
    { id: 'equilibre', label: tr('Équilibre', 'Balanced') },
    { id: 'affutage', label: tr('Affûtage', 'Tapering') },
    { id: 'surentrainement', label: tr('Surentraînement', 'Overtraining') }
  ];

  const showCalculatorInExercise =
    activeEx.type === 'number-input' ||
    activeEx.type === 'perf-two-phases' ||
    activeEx.type === 'energy-calculator' ||
    activeEx.type === 'label-detective' ||
    moduleId === 'unit3' ||
    moduleId === 'mod_finance';

  return (
    <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 space-y-5">
      {/* Header & Sequential Progress Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
        <div>
          <p className="font-mono text-xs font-semibold text-sky-700">
            {tr(
              'Navigation libre · Valide chaque exercice pour enregistrer tes compétences',
              'Free navigation · Submit each exercise to record your competencies'
            )}
          </p>
          <h2 className="mt-0.5 font-display text-lg font-bold text-slate-900">
            {tr('Exercices du module', 'Module Exercises')} ({completedIds.length} / {exercises.length}{' '}
            {tr('complétés', 'completed')})
          </h2>
        </div>

        <div className="text-right">
          {syncNotice ? (
            <p className="text-xs font-semibold text-emerald-700 inline-flex items-center gap-1">
              <ShieldCheck className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              {syncNotice}
            </p>
          ) : (
            <p className="text-xs text-slate-500">
              {canSyncProgress
                ? tr(
                    'Chaque validation transmet les compétences évaluées à ton enseignant.',
                    'Each submission sends evaluated competencies to your teacher.'
                  )
                : tr(
                    'Identifie-toi sur l’accueil pour enregistrer ta progression.',
                    'Sign in on the Home page to save your progress.'
                  )}
            </p>
          )}
        </div>
      </div>

      {/* Stepper 1 -> 5 (all exercises freely accessible) */}
      <div className="grid grid-cols-5 gap-2">
        {exercises.map((ex, idx) => {
          const solved = completedIds.includes(ex.id);
          const missedFirstTry = solved && firstTryWrongIds.includes(ex.id);
          const isCurrent = idx === activeIndex;

          return (
            <button
              key={ex.id}
              type="button"
              onClick={() => {
                setLastTransitionNotice(null);
                setMissingAlertExId(null);
                setActiveIndex(idx);
              }}
              className={`flex flex-col items-start gap-1 rounded-xl border p-2.5 text-left text-xs transition-colors ${
                isCurrent
                  ? 'border-sky-700 bg-sky-50/70'
                  : missedFirstTry
                  ? 'border-amber-300 bg-amber-50/50 hover:bg-amber-50'
                  : solved
                  ? 'border-emerald-300 bg-emerald-50/50 hover:bg-emerald-50'
                  : 'border-slate-300 bg-white hover:bg-slate-50'
              }`}
            >
              <div className="flex w-full items-center justify-between">
                <span className="font-mono font-bold">
                  {String(idx + 1).padStart(2, '0')}
                </span>
                {missedFirstTry ? (
                  <CheckCircle2 className="h-3.5 w-3.5 text-amber-600" aria-hidden="true" />
                ) : solved ? (
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-700" aria-hidden="true" />
                ) : (
                  <span className="font-mono text-[10px] font-bold text-sky-700">
                    {ex.competencyId}
                  </span>
                )}
              </div>
              <span className="line-clamp-1 text-[11px] font-medium">
                {ex.title.replace(/^(Atelier|Jeu|Activité|QCM|Workshop|Game|Activity|Quiz)\s*\d+\s*·\s*/i, '')}
              </span>
            </button>
          );
        })}
      </div>

      {lastTransitionNotice && (
        <div
          role="status"
          className={`flex items-start gap-2 rounded-xl border p-3.5 text-xs font-medium ${
            lastTransitionNotice.ok
              ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
              : 'border-amber-200 bg-amber-50 text-amber-900'
          }`}
        >
          {lastTransitionNotice.ok ? (
            <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5 text-emerald-700" aria-hidden="true" />
          ) : (
            <ShieldCheck className="h-4 w-4 shrink-0 mt-0.5 text-amber-700" aria-hidden="true" />
          )}
          <div>
            <p className="font-bold">
              {tr('Exercice', 'Exercise')} {lastTransitionNotice.exNumber} :{' '}
              {lastTransitionNotice.ok
                ? tr('Validé !', 'Correct!')
                : tr('Enregistré (compétence évaluée)', 'Recorded (competency evaluated)')}
            </p>
            <p className="mt-0.5">{lastTransitionNotice.msg}</p>
          </div>
        </div>
      )}

      {/* Active Exercise Body */}
      <div className="rounded-xl border border-slate-200 bg-slate-50/50 p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-3">
          <div>
            <p className="font-mono text-[11px] font-semibold text-sky-700">
              {tr('Exercice', 'Exercise')} {activeIndex + 1} {tr('sur', 'of')} {exercises.length} ·{' '}
              {tr('Évalue', 'Evaluates')} {activeEx.competencyId}
            </p>
            <h3 className="mt-0.5 font-display text-base font-bold text-slate-900">
              {activeEx.title}
            </h3>
          </div>
          {activeSolved && (
            <span
              className={`inline-flex items-center gap-1 text-xs font-bold ${
                firstTryWrongIds.includes(activeEx.id) ? 'text-amber-700' : 'text-emerald-700'
              }`}
            >
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              {tr('Enregistré', 'Recorded')}
            </span>
          )}
        </div>

        <p className="text-sm text-slate-800 leading-relaxed">{activeEx.prompt}</p>

        {/* MODE 1: SLIDER CHALLENGE (sans conseils de réponse ni calculatrice) */}
        {activeEx.type === 'slider-challenge' && activeEx.sliderProblem?.mode === 'perf-tapering' && (
          <div className="grid grid-cols-1 gap-4 rounded-xl border border-slate-200 bg-white p-4 md:grid-cols-2 text-xs">
            <div className="space-y-3">
              <div>
                <div className="flex justify-between font-semibold tabular-nums">
                  <span>{tr('Charge d’entraînement', 'Training Load')}</span>
                  <span className="font-mono text-sky-700">{perfCharge} / 100</span>
                </div>
                <input
                  type="range"
                  min={20}
                  max={100}
                  value={perfCharge}
                  onChange={(e) => setPerfCharge(Number(e.target.value))}
                  className="w-full accent-sky-700"
                />
              </div>
              <div>
                <div className="flex justify-between font-semibold tabular-nums">
                  <span>{tr('Fatigue cumulée', 'Accumulated Fatigue')}</span>
                  <span className="font-mono text-amber-700">{perfFatigue} / 100</span>
                </div>
                <input
                  type="range"
                  min={15}
                  max={100}
                  value={perfFatigue}
                  onChange={(e) => setPerfFatigue(Number(e.target.value))}
                  className="w-full accent-amber-600"
                />
              </div>
            </div>
            <div className="rounded-lg bg-slate-50 p-3 space-y-1.5 tabular-nums flex flex-col justify-center">
              <p className="text-slate-500">{tr('Potentiel fixe : 85 / 100', 'Fixed Potential: 85 / 100')}</p>
              <p className="font-mono text-2xl font-bold text-slate-900">
                {tr('Indice', 'Index')} = {perfIndex}
              </p>
              <p className="text-slate-600">{activeEx.sliderProblem.targetDescription}</p>
            </div>
          </div>
        )}

        {activeEx.type === 'slider-challenge' && activeEx.sliderProblem?.mode === 'sleep-recup' && (
          <div className="grid grid-cols-1 gap-4 rounded-xl border border-slate-200 bg-white p-4 md:grid-cols-2 text-xs">
            <div className="space-y-3">
              <div>
                <div className="flex justify-between font-semibold tabular-nums">
                  <span>{tr('Durée de sommeil', 'Sleep duration')}</span>
                  <span className="font-mono text-sky-700">{sleepHours.toFixed(1)} h</span>
                </div>
                <input
                  type="range"
                  min={5}
                  max={10.5}
                  step={0.5}
                  value={sleepHours}
                  onChange={(e) => setSleepHours(Number(e.target.value))}
                  className="w-full accent-sky-700"
                />
              </div>
              <div>
                <div className="flex justify-between font-semibold tabular-nums">
                  <span>{tr('Jours de repos complet / semaine', 'Full rest days / week')}</span>
                  <span className="font-mono text-emerald-700">
                    {restDays} {tr('j', 'd')}
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={3}
                  value={restDays}
                  onChange={(e) => setRestDays(Number(e.target.value))}
                  className="w-full accent-emerald-700"
                />
              </div>
              <label className="flex cursor-pointer items-center gap-2 font-medium text-slate-800">
                <input
                  type="checkbox"
                  checked={screensOff}
                  onChange={(e) => setScreensOff(e.target.checked)}
                  className="h-4 w-4 rounded text-sky-700"
                />
                {tr(
                  'Couper les écrans 1h avant le coucher (évite −1h d’efficacité)',
                  'Turn off screens 1h before bed (avoids −1h efficiency loss)'
                )}
              </label>
            </div>
            <div className="rounded-lg bg-slate-50 p-3 space-y-1.5 tabular-nums">
              <p className="text-slate-500">{tr('Sommeil effectif calculé', 'Calculated effective sleep')}</p>
              <p className="font-mono text-2xl font-bold text-slate-900">{sleepEff.toFixed(1)} h</p>
              <p className="text-slate-600">{activeEx.sliderProblem.targetDescription}</p>
            </div>
          </div>
        )}

        {activeEx.type === 'slider-challenge' && activeEx.sliderProblem?.mode === 'mental-zone' && (
          <div className="grid grid-cols-1 gap-4 rounded-xl border border-slate-200 bg-white p-4 md:grid-cols-2 text-xs">
            <div className="space-y-3">
              <div>
                <div className="flex justify-between font-semibold tabular-nums">
                  <span>{tr('Niveau de pression brute', 'Raw pressure level')}</span>
                  <span className="font-mono text-amber-700">{mentalRawStress} / 100</span>
                </div>
                <input
                  type="range"
                  min={15}
                  max={100}
                  value={mentalRawStress}
                  onChange={(e) => setMentalRawStress(Number(e.target.value))}
                  className="w-full accent-amber-600"
                />
              </div>
              <label className="flex cursor-pointer items-center gap-2 font-medium text-slate-800">
                <input
                  type="checkbox"
                  checked={mentalRoutine}
                  onChange={(e) => setMentalRoutine(e.target.checked)}
                  className="h-4 w-4 rounded text-sky-700"
                />
                {tr(
                  'Activer routine respiration + coupure réseaux (−20 pts pression)',
                  'Activate breathing routine + social media cutoff (−20 pressure pts)'
                )}
              </label>
            </div>
            <div className="rounded-lg bg-slate-50 p-3 space-y-1.5 tabular-nums">
              <p className="text-slate-500">{tr('Stress régulé final', 'Final regulated stress')}</p>
              <p className="font-mono text-2xl font-bold text-slate-900">{mentalEff} / 100</p>
              <p className="text-slate-600">{activeEx.sliderProblem.targetDescription}</p>
            </div>
          </div>
        )}

        {/* MODE 2: BINARY SORT */}
        {activeEx.type === 'binary-sort' && shuffleForEx?.sortCards && (
          <div className="space-y-2.5">
            {shuffleForEx.sortCards.map((card) => {
              const picked = sortChoices[activeEx.id]?.[card.id];
              const isMissing = missingAlertExId === activeEx.id && !picked;
              return (
                <div
                  key={card.id}
                  className={`flex flex-wrap items-center justify-between gap-2 rounded-xl border p-3 text-xs transition-colors ${
                    isMissing
                      ? 'border-red-500 bg-red-50/70 ring-1 ring-red-300'
                      : 'border-slate-200 bg-white'
                  }`}
                >
                  <span className="font-medium text-slate-800 flex-1 min-w-[200px]">
                    {card.label}
                    {isMissing && (
                      <span className="ml-2 font-semibold text-red-600">
                        ({tr('À classer', 'Required')})
                      </span>
                    )}
                  </span>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        clearMissingAlert(activeEx.id);
                        setSortChoices((prev) => ({
                          ...prev,
                          [activeEx.id]: { ...(prev[activeEx.id] ?? {}), [card.id]: 'left' }
                        }));
                      }}
                      className={`rounded-lg px-3 py-1.5 font-semibold transition-colors ${
                        picked === 'left'
                          ? 'bg-sky-700 text-white'
                          : 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      {activeEx.leftBucketLabel}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        clearMissingAlert(activeEx.id);
                        setSortChoices((prev) => ({
                          ...prev,
                          [activeEx.id]: { ...(prev[activeEx.id] ?? {}), [card.id]: 'right' }
                        }));
                      }}
                      className={`rounded-lg px-3 py-1.5 font-semibold transition-colors ${
                        picked === 'right'
                          ? 'bg-slate-900 text-white'
                          : 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      {activeEx.rightBucketLabel}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* MODE 3: SEQUENCE ORDER */}
        {activeEx.type === 'sequence-order' && (
          <div className="space-y-2">
            {getSequenceForEx(activeEx).map((step, i, arr) => (
              <div
                key={step.id}
                className="flex items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs"
              >
                <span className="font-medium text-slate-800">
                  <span className="mr-2 font-mono font-bold text-sky-700">{i + 1}.</span>
                  {step.label}
                </span>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    aria-label={tr('Monter d’un rang', 'Move up')}
                    disabled={i === 0}
                    onClick={() => moveSeqItem(activeEx, i, -1)}
                    className="rounded border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-50 disabled:opacity-30"
                  >
                    <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    aria-label={tr('Descendre d’un rang', 'Move down')}
                    disabled={i === arr.length - 1}
                    onClick={() => moveSeqItem(activeEx, i, 1)}
                    className="rounded border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-50 disabled:opacity-30"
                  >
                    <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* MODE 4: LABEL DETECTIVE (Portion & Volume du paquet uniquement, poids sucre / paquet) */}
        {activeEx.type === 'label-detective' && activeEx.labelDuel && (
          <div className="space-y-4 text-xs">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {[
                { tag: tr('Produit A', 'Product A'), data: activeEx.labelDuel.productA },
                { tag: tr('Produit B', 'Product B'), data: activeEx.labelDuel.productB }
              ].map((slot) => (
                <div
                  key={slot.tag}
                  className="rounded-xl border border-slate-200 bg-white p-4 space-y-2 tabular-nums"
                >
                  <p className="font-mono font-bold text-sky-700">{slot.tag}</p>
                  <h4 className="font-display text-sm font-bold text-slate-900">{slot.data.name}</h4>
                  <div className="border-t border-slate-100 pt-2 space-y-1.5 text-slate-700">
                    <p>
                      {tr('Portion', 'Serving size')}:{' '}
                      <strong>
                        {slot.data.servingSize ? `${slot.data.servingSize} · ` : ''}
                        {slot.data.sugarPerPortionG} g {tr('de sucre / portion', 'sugar / serving')}
                      </strong>
                    </p>
                    <p>
                      {tr('Volume du paquet', 'Package volume')}:{' '}
                      <strong>{slot.data.volumeOrWeight}</strong>
                    </p>
                  </div>
                </div>
              ))}
            </div>

            {(() => {
              const showMissing = missingAlertExId === activeEx.id;
              const rawA = (sugarInputs[activeEx.id]?.totalA ?? '').trim();
              const rawB = (sugarInputs[activeEx.id]?.totalB ?? '').trim();
              const missA = showMissing && (!rawA || Number.isNaN(Number(rawA.replace(',', '.'))));
              const missB = showMissing && (!rawB || Number.isNaN(Number(rawB.replace(',', '.'))));
              const missVerdict = showMissing && !sugarInputs[activeEx.id]?.verdict;

              return (
                <>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div>
                      <label className="block font-semibold text-slate-800">
                        {tr(
                          'Poids total de sucre · Paquet A (en g)',
                          'Total sugar weight · Package A (g)'
                        )}
                      </label>
                      <input
                        type="text"
                        inputMode="decimal"
                        placeholder={tr('Portions × g/portion', 'Servings × g/serving')}
                        value={sugarInputs[activeEx.id]?.totalA ?? ''}
                        onChange={(e) => {
                          clearMissingAlert(activeEx.id);
                          setSugarInputs((p) => ({
                            ...p,
                            [activeEx.id]: {
                              totalA: e.target.value,
                              totalB: p[activeEx.id]?.totalB ?? '',
                              verdict: p[activeEx.id]?.verdict ?? ''
                            }
                          }));
                        }}
                        className={`mt-1 w-full rounded-lg border px-3 py-2 font-mono text-slate-900 ${
                          missA
                            ? 'border-red-500 bg-red-50/70 ring-1 ring-red-300'
                            : 'border-slate-300 bg-white'
                        }`}
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-slate-800">
                        {tr(
                          'Poids total de sucre · Paquet B (en g)',
                          'Total sugar weight · Package B (g)'
                        )}
                      </label>
                      <input
                        type="text"
                        inputMode="decimal"
                        placeholder={tr('Portions × g/portion', 'Servings × g/serving')}
                        value={sugarInputs[activeEx.id]?.totalB ?? ''}
                        onChange={(e) => {
                          clearMissingAlert(activeEx.id);
                          setSugarInputs((p) => ({
                            ...p,
                            [activeEx.id]: {
                              totalA: p[activeEx.id]?.totalA ?? '',
                              totalB: e.target.value,
                              verdict: p[activeEx.id]?.verdict ?? ''
                            }
                          }));
                        }}
                        className={`mt-1 w-full rounded-lg border px-3 py-2 font-mono text-slate-900 ${
                          missB
                            ? 'border-red-500 bg-red-50/70 ring-1 ring-red-300'
                            : 'border-slate-300 bg-white'
                        }`}
                      />
                    </div>
                  </div>

                  <div
                    className={`space-y-1.5 ${
                      missVerdict ? 'rounded-xl border border-red-400 bg-red-50/40 p-3' : ''
                    }`}
                  >
                    <p className="font-semibold text-slate-800">
                      {tr(
                        'Comparaison du poids de sucre par paquet :',
                        'Sugar weight comparison per package:'
                      )}
                      {missVerdict && (
                        <span className="ml-2 text-red-600">({tr('À choisir', 'Required')})</span>
                      )}
                    </p>
                    {shuffleForEx?.verdictOptions.map((opt) => (
                      <label
                        key={opt.id}
                        className={`flex cursor-pointer items-start gap-2 rounded-lg border bg-white p-2.5 ${
                          sugarInputs[activeEx.id]?.verdict === opt.id
                            ? 'border-sky-700 font-semibold'
                            : 'border-slate-200'
                        }`}
                      >
                        <input
                          type="radio"
                          name={`verdict-${activeEx.id}`}
                          checked={sugarInputs[activeEx.id]?.verdict === opt.id}
                          onChange={() => {
                            clearMissingAlert(activeEx.id);
                            setSugarInputs((p) => ({
                              ...p,
                              [activeEx.id]: {
                                totalA: p[activeEx.id]?.totalA ?? '',
                                totalB: p[activeEx.id]?.totalB ?? '',
                                verdict: opt.id
                              }
                            }));
                          }}
                          className="mt-0.5 text-sky-700"
                        />
                        <span>{opt.label}</span>
                      </label>
                    ))}
                  </div>
                </>
              );
            })()}
          </div>
        )}

        {/* MODE 5: ATHLETE REGIME AUDIT */}
        {activeEx.type === 'athlete-regime-audit' && activeEx.regimeAuditCases && (
          <div className="space-y-4 text-xs">
            {activeEx.regimeAuditCases.map((c) => {
              const current = regimeInputs[activeEx.id]?.[c.id] ?? {
                category: '',
                optionId: ''
              };
              const shuffledOpts = shuffleForEx?.regimeOptionsByCase[c.id] ?? c.options;
              const showMissing = missingAlertExId === activeEx.id;
              const missCat = showMissing && !current.category;
              const missOpt = showMissing && !current.optionId;

              return (
                <div
                  key={c.id}
                  className={`rounded-xl border bg-white p-4 space-y-3 ${
                    missCat || missOpt ? 'border-red-400 ring-1 ring-red-200' : 'border-slate-200'
                  }`}
                >
                  <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-slate-100 pb-2">
                    <div>
                      <p className="font-display text-sm font-bold text-slate-900">
                        {c.athleteName}
                      </p>
                      <p className="text-slate-500">{c.sport}</p>
                    </div>
                    <span className="font-mono font-bold text-sky-800">
                      {tr('Régime', 'Diet')}: {c.regimeName}
                    </span>
                  </div>

                  <div
                    className={`flex flex-wrap items-center gap-2 ${
                      missCat ? 'rounded-lg border border-red-400 bg-red-50/50 p-2' : ''
                    }`}
                  >
                    <span className="font-semibold text-slate-700">
                      {tr('1. Nature du régime :', '1. Diet category:')}
                    </span>
                    {(['choix', 'biologique'] as const).map((cat) => (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => {
                          clearMissingAlert(activeEx.id);
                          setRegimeInputs((p) => ({
                            ...p,
                            [activeEx.id]: {
                              ...(p[activeEx.id] ?? {}),
                              [c.id]: { ...current, category: cat }
                            }
                          }));
                        }}
                        className={`rounded-lg px-3 py-1 font-semibold ${
                          current.category === cat
                            ? 'bg-sky-700 text-white'
                            : 'border border-slate-300 bg-slate-50 text-slate-700'
                        }`}
                      >
                        {cat === 'choix'
                          ? tr('Choix culturel / personnel (Alimentation)', 'Cultural / personal choice (Eating)')
                          : tr('Contrainte biologique / médicale (Nutrition)', 'Biological / medical constraint (Nutrition)')}
                      </button>
                    ))}
                  </div>

                  <div
                    className={`space-y-1.5 ${
                      missOpt ? 'rounded-lg border border-red-400 bg-red-50/50 p-2.5' : ''
                    }`}
                  >
                    <span className="block font-semibold text-slate-700">
                      {tr('2. Plateau repas compatible à lui préparer :', '2. Safe compatible meal tray:')}
                      {missOpt && (
                        <span className="ml-2 text-red-600">({tr('À choisir', 'Required')})</span>
                      )}
                    </span>
                    {shuffledOpts.map((opt) => (
                      <label
                        key={opt.id}
                        className={`flex cursor-pointer items-start gap-2 rounded-lg border p-2.5 ${
                          current.optionId === opt.id
                            ? 'border-sky-700 bg-sky-50/40 font-semibold'
                            : 'border-slate-200 bg-white'
                        }`}
                      >
                        <input
                          type="radio"
                          name={`reg-${c.id}`}
                          checked={current.optionId === opt.id}
                          onChange={() => {
                            clearMissingAlert(activeEx.id);
                            setRegimeInputs((p) => ({
                              ...p,
                              [activeEx.id]: {
                                ...(p[activeEx.id] ?? {}),
                                [c.id]: { ...current, optionId: opt.id }
                              }
                            }));
                          }}
                          className="mt-0.5 text-sky-700"
                        />
                        <span>{opt.label}</span>
                      </label>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* MODE 6: ENERGY CALCULATOR */}
        {activeEx.type === 'energy-calculator' && activeEx.energyProblem && (() => {
          const showMissing = missingAlertExId === activeEx.id;
          const rawMb = (energyInputs[activeEx.id]?.mb ?? '').trim();
          const rawDej = (energyInputs[activeEx.id]?.dej ?? '').trim();
          const missMb = showMissing && (!rawMb || Number.isNaN(Number(rawMb.replace(',', '.'))));
          const missDej = showMissing && (!rawDej || Number.isNaN(Number(rawDej.replace(',', '.'))));
          const missBal = showMissing && !energyInputs[activeEx.id]?.balance;

          return (
            <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-4 text-xs">
              <p className="font-mono text-[11px] text-slate-600 bg-slate-50 p-2.5 rounded-lg">
                {activeEx.energyProblem.formulaText}
              </p>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div>
                  <label className="block font-semibold text-slate-800">
                    {tr('Métabolisme de base (kcal/j)', 'Basal Metabolic Rate (kcal/d)')}
                  </label>
                  <input
                    type="text"
                    inputMode="numeric"
                    placeholder={tr('Saisis le MB', 'Enter BMR')}
                    value={energyInputs[activeEx.id]?.mb ?? ''}
                    onChange={(e) => {
                      clearMissingAlert(activeEx.id);
                      setEnergyInputs((p) => ({
                        ...p,
                        [activeEx.id]: {
                          mb: e.target.value,
                          dej: p[activeEx.id]?.dej ?? '',
                          balance: p[activeEx.id]?.balance ?? ''
                        }
                      }));
                    }}
                    className={`mt-1 w-full rounded-lg border px-3 py-2 font-mono text-slate-900 ${
                      missMb ? 'border-red-500 bg-red-50/70 ring-1 ring-red-300' : 'border-slate-300'
                    }`}
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-800">
                    {tr('Dépense énergétique journalière — DEJ (kcal/j)', 'Total Daily Energy Expenditure — TDEE (kcal/d)')}
                  </label>
                  <input
                    type="text"
                    inputMode="numeric"
                    placeholder={tr('Saisis la DEJ', 'Enter TDEE')}
                    value={energyInputs[activeEx.id]?.dej ?? ''}
                    onChange={(e) => {
                      clearMissingAlert(activeEx.id);
                      setEnergyInputs((p) => ({
                        ...p,
                        [activeEx.id]: {
                          mb: p[activeEx.id]?.mb ?? '',
                          dej: e.target.value,
                          balance: p[activeEx.id]?.balance ?? ''
                        }
                      }));
                    }}
                    className={`mt-1 w-full rounded-lg border px-3 py-2 font-mono text-slate-900 ${
                      missDej ? 'border-red-500 bg-red-50/70 ring-1 ring-red-300' : 'border-slate-300'
                    }`}
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-800">
                    {tr(
                      `Bilan si elle mange ${activeEx.energyProblem.intakeKcal} kcal`,
                      `Balance if she eats ${activeEx.energyProblem.intakeKcal} kcal`
                    )}
                  </label>
                  <select
                    value={energyInputs[activeEx.id]?.balance ?? ''}
                    onChange={(e) => {
                      clearMissingAlert(activeEx.id);
                      setEnergyInputs((p) => ({
                        ...p,
                        [activeEx.id]: {
                          mb: p[activeEx.id]?.mb ?? '',
                          dej: p[activeEx.id]?.dej ?? '',
                          balance: e.target.value as '' | 'excedentaire' | 'equilibre' | 'deficitaire'
                        }
                      }));
                    }}
                    className={`mt-1 w-full rounded-lg border px-2.5 py-2 text-slate-900 ${
                      missBal
                        ? 'border-red-500 bg-red-50/70 ring-1 ring-red-300'
                        : 'border-slate-300 bg-white'
                    }`}
                  >
                    <option value="">{tr('Choisir…', 'Select…')}</option>
                    <option value="excedentaire">{tr('Excédentaire', 'Surplus')}</option>
                    <option value="equilibre">{tr('Équilibré', 'Balanced')}</option>
                    <option value="deficitaire">{tr('Déficitaire', 'Deficit')}</option>
                  </select>
                </div>
              </div>
            </div>
          );
        })()}

        {/* MODE 7: MACRO MATCH */}
        {activeEx.type === 'macro-match' && activeEx.matchPairs && (
          <div className="space-y-3 text-xs">
            {activeEx.matchPairs.map((pair) => {
              const opts = shuffleForEx?.matchOptionsByPair[pair.id] ?? pair.options;
              const picked = matchInputs[activeEx.id]?.[pair.id] ?? '';
              const isMissing = missingAlertExId === activeEx.id && !picked;
              return (
                <div
                  key={pair.id}
                  className={`grid grid-cols-1 gap-2 rounded-xl border p-3.5 sm:grid-cols-12 items-center ${
                    isMissing
                      ? 'border-red-500 bg-red-50/70 ring-1 ring-red-300'
                      : 'border-slate-200 bg-white'
                  }`}
                >
                  <p className="font-semibold text-slate-800 sm:col-span-6">{pair.label}</p>
                  <select
                    aria-label={pair.label}
                    value={picked}
                    onChange={(e) => {
                      clearMissingAlert(activeEx.id);
                      setMatchInputs((p) => ({
                        ...p,
                        [activeEx.id]: { ...(p[activeEx.id] ?? {}), [pair.id]: e.target.value }
                      }));
                    }}
                    className={`sm:col-span-6 w-full rounded-lg border px-3 py-2 text-slate-900 ${
                      isMissing ? 'border-red-400 bg-white' : 'border-slate-300 bg-white'
                    }`}
                  >
                    <option value="">{tr('Associer la réponse…', 'Match answer…')}</option>
                    {opts.map((o) => (
                      <option key={o} value={o}>
                        {o}
                      </option>
                    ))}
                  </select>
                </div>
              );
            })}
          </div>
        )}

        {/* MODE 8: NUMBER INPUT */}
        {activeEx.type === 'number-input' && activeEx.numberProblem && (() => {
          const raw = (numberInputs[activeEx.id] ?? '').trim().replace(/\s+/g, '').replace(',', '.');
          const isMissing = missingAlertExId === activeEx.id && (!raw || Number.isNaN(Number(raw)));
          return (
            <div
              className={`flex flex-wrap items-end gap-3 rounded-xl border p-4 text-xs ${
                isMissing ? 'border-red-500 bg-red-50/70 ring-1 ring-red-300' : 'border-slate-200 bg-white'
              }`}
            >
              <div className="flex-1 min-w-[200px]">
                <label className="block font-semibold text-slate-800">
                  {tr('Ta réponse', 'Your answer')} ({activeEx.numberProblem.unitLabel})
                </label>
                <input
                  type="text"
                  inputMode="decimal"
                  placeholder={tr('Saisis ton résultat', 'Enter your result')}
                  value={numberInputs[activeEx.id] ?? ''}
                  onChange={(e) => {
                    clearMissingAlert(activeEx.id);
                    setNumberInputs((p) => ({ ...p, [activeEx.id]: e.target.value }));
                  }}
                  className={`mt-1 w-full rounded-lg border px-3 py-2 font-mono text-sm text-slate-900 ${
                    isMissing ? 'border-red-500 bg-white' : 'border-slate-300 bg-white'
                  }`}
                />
              </div>
            </div>
          );
        })()}

        {/* MODE 9: PERF TWO PHASES (Atelier 4 : Calcul 1 + Calcul 2 + Phase) */}
        {activeEx.type === 'perf-two-phases' && activeEx.twoPhasesProblem && (
          <div className="space-y-4 text-xs">
            {activeEx.twoPhasesProblem.cases.map((c) => {
              const current = twoPhasesInputs[activeEx.id]?.[c.id] ?? { value: '', phase: '' };
              const showMissing = missingAlertExId === activeEx.id;
              const rawVal = current.value.trim().replace(/\s+/g, '').replace(',', '.');
              const missVal = showMissing && (!rawVal || Number.isNaN(Number(rawVal)));
              const missPhase = showMissing && !current.phase;
              return (
                <div
                  key={c.id}
                  className={`rounded-xl border bg-white p-4 space-y-3 ${
                    missVal || missPhase ? 'border-red-400 ring-1 ring-red-200' : 'border-slate-200'
                  }`}
                >
                  <div>
                    <h4 className="font-display text-sm font-bold text-slate-900">{c.title}</h4>
                    <p className="mt-0.5 font-mono text-xs text-sky-800">{c.scenario}</p>
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div>
                      <label className="block font-semibold text-slate-800">
                        {tr('Indice de Performance calculé', 'Calculated Performance Index')}
                      </label>
                      <input
                        type="text"
                        inputMode="decimal"
                        placeholder={tr('Ex. Potentiel × (Charge ÷ Fatigue)', 'e.g., Potential × (Load ÷ Fatigue)')}
                        value={current.value}
                        onChange={(e) => {
                          clearMissingAlert(activeEx.id);
                          setTwoPhasesInputs((p) => ({
                            ...p,
                            [activeEx.id]: {
                              ...(p[activeEx.id] ?? {}),
                              [c.id]: { ...current, value: e.target.value }
                            }
                          }));
                        }}
                        className={`mt-1 w-full rounded-lg border px-3 py-2 font-mono text-sm text-slate-900 ${
                          missVal ? 'border-red-500 bg-red-50/70 ring-1 ring-red-300' : 'border-slate-300'
                        }`}
                      />
                    </div>

                    <div>
                      <label className="block font-semibold text-slate-800">
                        {tr('Phase identifiée', 'Identified phase')}
                      </label>
                      <select
                        value={current.phase}
                        onChange={(e) => {
                          clearMissingAlert(activeEx.id);
                          setTwoPhasesInputs((p) => ({
                            ...p,
                            [activeEx.id]: {
                              ...(p[activeEx.id] ?? {}),
                              [c.id]: {
                                ...current,
                                phase: e.target.value as '' | PerformancePhaseId
                              }
                            }
                          }));
                        }}
                        className={`mt-1 w-full rounded-lg border px-3 py-2 text-sm text-slate-900 ${
                          missPhase
                            ? 'border-red-500 bg-red-50/70 ring-1 ring-red-300'
                            : 'border-slate-300 bg-white'
                        }`}
                      >
                        <option value="">{tr('Choisir la phase…', 'Select phase…')}</option>
                        {phaseOptions.map((po) => (
                          <option key={po.id} value={po.id}>
                            {po.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* MODE 10: MCQ (OPTIONS RANDOMISÉES) */}
        {activeEx.type === 'mcq' && shuffleForEx?.mcqOptions && (() => {
          const isMissing = missingAlertExId === activeEx.id && !mcqInputs[activeEx.id];
          return (
            <div
              className={`space-y-2 text-xs ${
                isMissing ? 'rounded-xl border border-red-400 bg-red-50/40 p-2.5' : ''
              }`}
            >
              {shuffleForEx.mcqOptions.map((opt) => {
                const picked = mcqInputs[activeEx.id] === opt.id;
                return (
                  <label
                    key={opt.id}
                    className={`flex cursor-pointer items-start gap-2.5 rounded-xl border bg-white p-3.5 transition-colors ${
                      picked ? 'border-sky-700 font-semibold text-slate-900' : 'border-slate-200 text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <input
                      type="radio"
                      name={activeEx.id}
                      value={opt.id}
                      checked={picked}
                      onChange={() => {
                        clearMissingAlert(activeEx.id);
                        setMcqInputs((p) => ({ ...p, [activeEx.id]: opt.id }));
                        setFeedback((p) => {
                          const next = { ...p };
                          delete next[activeEx.id];
                          return next;
                        });
                      }}
                      className="mt-0.5 h-3.5 w-3.5 text-sky-700"
                    />
                    <span>{opt.label}</span>
                  </label>
                );
              })}
            </div>
          );
        })()}

        {showCalculatorInExercise && (
          <div className="pt-1">
            <ScientificCalculator
              simpleMode={
                activeEx.type === 'perf-two-phases' || activeEx.type === 'label-detective'
              }
              contextHint={
                activeEx.type === 'perf-two-phases'
                  ? tr(
                      'Vérifie tes calculs : Potentiel × (Charge ÷ Fatigue)',
                      'Check your calculations: Potential × (Load ÷ Fatigue)'
                    )
                  : activeEx.type === 'energy-calculator' || activeEx.type === 'number-input'
                  ? tr(
                      'Calculatrice scientifique : utilise x² pour l’exposant 2 (ex. IMC = 65 / 1.78^2) ou % pour un taux.',
                      'Scientific calculator: use x² for exponent 2 (e.g., BMI = 65 / 1.78^2) or % for rates.'
                    )
                  : activeEx.type === 'label-detective'
                  ? tr(
                      'Astuce : Poids total de sucre / paquet = portions × g de sucre / portion',
                      'Tip: Total sugar weight / package = servings × g of sugar / serving'
                    )
                  : tr(
                      'Vérifie tes calculs d’équation ou de pourcentages avec les exposants x², xʸ.',
                      'Verify your equation or percentage calculations with x², xʸ exponents.'
                    )
              }
            />
          </div>
        )}

        {/* Action Footer */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          <button
            type="button"
            onClick={handleCheckActive}
            className="rounded-lg bg-slate-900 px-5 py-2.5 text-xs font-semibold text-white hover:bg-slate-800"
          >
            {tr('Valider', 'Submit')}
          </button>

          {activeIndex < exercises.length - 1 && (
            <button
              type="button"
              onClick={async () => {
                if (activeSolved) {
                  setLastTransitionNotice(null);
                  setMissingAlertExId(null);
                  setActiveIndex(activeIndex + 1);
                  return;
                }
                await handleCheckActive();
              }}
              className="inline-flex items-center gap-1.5 rounded-lg bg-sky-700 px-4 py-2.5 text-xs font-semibold text-white hover:bg-sky-800"
            >
              {tr('Exercice suivant', 'Next Exercise')} ({activeIndex + 2} / {exercises.length})
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          )}

          {moduleId === 'unit1' &&
            completedIds.length >= exercises.length &&
            onJumpToAthleteSheet && (
              <button
                type="button"
                onClick={onJumpToAthleteSheet}
                className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-700 px-4 py-2.5 text-xs font-semibold text-white hover:bg-emerald-800"
              >
                <UserPlus className="h-3.5 w-3.5" aria-hidden="true" />
                {tr(
                  'Passer à la création de ma fiche de sportif ↓',
                  'Go to Create My Athlete Profile ↓'
                )}
              </button>
            )}
        </div>

        {activeFeedback && (
          <div
            role="status"
            className={`flex items-start gap-2 rounded-xl border p-3.5 text-xs font-medium ${
              activeFeedback.ok
                ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
                : 'border-red-200 bg-red-50 text-red-800'
            }`}
          >
            {activeFeedback.ok ? (
              <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
            ) : (
              <XCircle className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
            )}
            <span>{activeFeedback.msg}</span>
          </div>
        )}
      </div>
    </section>
  );
};
