import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowRight,
  ArrowUp,
  CheckCircle2,
  Clock,
  KeyRound,
  Lock,
  LockOpen,
  ShieldAlert,
  User
} from 'lucide-react';
import {
  AthleteProfile,
  CadenasModule,
  ChallengeItem,
  StudentSession,
  TeacherConfig
} from '../types/game';
import { calculateDEJ, calculateMB } from '../data/athletes';
import { buildDynamicEnergyChallenge } from '../data/cadenas';
import { ScientificCalculator } from './ScientificCalculator';
import { useLang } from '../i18n/LanguageContext';

interface EscapeRoomPlayerProps {
  activeCadenas: CadenasModule[];
  athletes: AthleteProfile[];
  config: TeacherConfig;
  session: StudentSession;
  onRecordSolve: (challengeId: string, cadenasId: number, errorsOnChallenge: number) => void;
  onRegisterError: (challengeId: string, cadenasId: number) => void;
  onUnlockCadenas: (cadenasId: number) => void;
  onCompleteVault: () => void;
}

function scrambleSequence<T extends { id: string }>(items: T[]): T[] {
  if (items.length <= 1) return items;
  return [items[3], items[0], items[5], items[1], items[4], items[2]].filter(Boolean);
}

function formatClock(totalSeconds: number): string {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export const EscapeRoomPlayer: React.FC<EscapeRoomPlayerProps> = ({
  activeCadenas,
  athletes,
  config,
  session,
  onRecordSolve,
  onRegisterError,
  onUnlockCadenas,
  onCompleteVault
}) => {
  const { tr } = useLang();
  const firstPendingRoomIdx = useMemo(() => {
    const idx = activeCadenas.findIndex(
      (c) => !session.unlockedCadenasIds.includes(c.id)
    );
    return idx === -1 ? activeCadenas.length : idx;
  }, [activeCadenas, session.unlockedCadenasIds]);

  const [roomIndex, setRoomIndex] = useState<number>(firstPendingRoomIdx);
  const [challengeIndex, setChallengeIndex] = useState<number>(0);

  // Live timer
  const [nowMs, setNowMs] = useState<number>(Date.now());
  useEffect(() => {
    const timer = window.setInterval(() => setNowMs(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  // Cooldown timer on wrong answer (anti-brute-force & anti-sharing penalty)
  const [cooldownLeft, setCooldownLeft] = useState<number>(0);
  useEffect(() => {
    if (cooldownLeft <= 0) return;
    const t = window.setTimeout(() => setCooldownLeft((c) => Math.max(0, c - 1)), 1000);
    return () => window.clearTimeout(t);
  }, [cooldownLeft]);

  // Interactive states
  const [sortAnswers, setSortAnswers] = useState<Record<string, 'alimentation' | 'nutrition'>>({});
  const [orderedSeq, setOrderedSeq] = useState<{ id: string; label: string; correctIndex: number }[]>([]);
  const [labelTotalSugar, setLabelTotalSugar] = useState('');
  const [labelCubes, setLabelCubes] = useState('');
  const [selectedMcq, setSelectedMcq] = useState('');
  const [calcMb, setCalcMb] = useState('');
  const [calcDej, setCalcDej] = useState('');
  const [calcBalance, setCalcBalance] = useState<'excedentaire' | 'equilibre' | 'deficitaire' | ''>('');
  const [macroSelections, setMacroSelections] = useState<Record<string, string>>({});
  const [selectedMealIds, setSelectedMealIds] = useState<string[]>([]);
  const [mythSelections, setMythSelections] = useState<Record<string, 'true' | 'false'>>({});
  const [selectedCompromise, setSelectedCompromise] = useState('');

  const [localErrors, setLocalErrors] = useState(0);
  const [validationError, setValidationError] = useState('');
  const [solvedFeedback, setSolvedFeedback] = useState<string | null>(null);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);

  // Vault state
  const [vaultDigits, setVaultDigits] = useState<string[]>(() =>
    activeCadenas.map(() => '')
  );
  const [vaultError, setVaultError] = useState('');

  const isVaultPhase = roomIndex >= activeCadenas.length;
  const currentCadenas = !isVaultPhase ? activeCadenas[roomIndex] : null;
  const rawChallenge: ChallengeItem | null =
    currentCadenas ? currentCadenas.challenges[challengeIndex] ?? null : null;

  const currentAthlete = useMemo(() => {
    if (!currentCadenas) return null;
    // In Cadenas 2 (energy calculation) or when the teacher has > 3 custom profiles,
    // use the student's uniquely assigned athlete from the 20+ profile bank.
    if (currentCadenas.id === 2 || athletes.length > 3) {
      return (
        athletes.find((a) => a.id === session.assignedAthleteId) ??
        athletes.find((a) => a.id === currentCadenas.athleteId) ??
        athletes[0]
      );
    }
    return athletes.find((a) => a.id === currentCadenas.athleteId) ?? athletes[0];
  }, [currentCadenas, athletes, session.assignedAthleteId]);

  const currentChallenge: ChallengeItem | null = useMemo(() => {
    if (!rawChallenge) return null;
    if (rawChallenge.type === 'energy-calculator' && currentAthlete) {
      return buildDynamicEnergyChallenge(currentAthlete, session.studentName, rawChallenge);
    }
    return rawChallenge;
  }, [rawChallenge, currentAthlete, session.studentName]);

  useEffect(() => {
    setValidationError('');
    setSolvedFeedback(null);
    setErrorBanner(null);
    setLocalErrors(0);
    setSortAnswers({});
    setLabelTotalSugar('');
    setLabelCubes('');
    setSelectedMcq('');
    setCalcMb('');
    setCalcDej('');
    setCalcBalance('');
    setMacroSelections({});
    setSelectedMealIds([]);
    setMythSelections({});
    setSelectedCompromise('');

    if (currentChallenge?.type === 'sequence-order' && currentChallenge.sequenceItems) {
      setOrderedSeq(scrambleSequence(currentChallenge.sequenceItems));
    } else {
      setOrderedSeq([]);
    }
  }, [currentChallenge?.id]);

  useEffect(() => {
    setVaultDigits(activeCadenas.map(() => ''));
  }, [activeCadenas.length]);

  const moveSeqItem = (idx: number, direction: -1 | 1) => {
    const target = idx + direction;
    if (target < 0 || target >= orderedSeq.length) return;
    const copy = [...orderedSeq];
    const tmp = copy[idx];
    copy[idx] = copy[target];
    copy[target] = tmp;
    setOrderedSeq(copy);
  };

  const toggleMealItem = (id: string, maxCount: number) => {
    if (solvedFeedback || cooldownLeft > 0) return;
    setSelectedMealIds((prev) => {
      if (prev.includes(id)) return prev.filter((item) => item !== id);
      if (prev.length >= maxCount) return prev;
      return [...prev, id];
    });
  };

  const testChallengeLock = () => {
    if (!currentChallenge || !currentCadenas || cooldownLeft > 0 || solvedFeedback) return;
    setValidationError('');
    setErrorBanner(null);

    let isCorrect = false;

    switch (currentChallenge.type) {
      case 'binary-sort': {
        const items = currentChallenge.sortItems ?? [];
        if (Object.keys(sortAnswers).length < items.length) {
          setValidationError(tr('Classe les 4 cartes avant de tester le verrou.', 'Classify all 4 cards before testing the lock.'));
          return;
        }
        isCorrect = items.every((item) => sortAnswers[item.id] === item.correctBucket);
        break;
      }
      case 'sequence-order': {
        isCorrect = orderedSeq.every((item, idx) => item.correctIndex === idx);
        break;
      }
      case 'label-detective': {
        const ld = currentChallenge.labelData;
        if (!ld) return;
        const sugarNum = Number(labelTotalSugar.replace(',', '.'));
        const cubesNum = Number(labelCubes.replace(',', '.'));
        if (!labelTotalSugar.trim() || !labelCubes.trim() || !selectedMcq) {
          setValidationError(tr('Complète les deux calculs et choisis un verdict.', 'Complete both calculations and select a verdict.'));
          return;
        }
        const sugarOk = Math.abs(sugarNum - ld.expectedTotalSugarA) <= 1;
        const cubesOk = Math.abs(cubesNum - ld.expectedSugarCubesA) <= 1;
        const mcqOk = selectedMcq === ld.correctMcqId;
        isCorrect = sugarOk && cubesOk && mcqOk;
        break;
      }
      case 'energy-calculator': {
        const ec = currentChallenge.energyCalcData;
        if (!ec) return;
        const mbNum = Number(calcMb.replace(',', '.'));
        const dejNum = Number(calcDej.replace(',', '.'));
        if (!calcMb.trim() || !calcDej.trim() || !calcBalance) {
          setValidationError(tr('Renseigne le MB, la DEJ et le bilan énergétique.', 'Enter BMR, TDEE, and the energy balance.'));
          return;
        }
        const mbOk = Math.abs(mbNum - ec.expectedMb) <= ec.mbTolerance;
        const dejOk = Math.abs(dejNum - ec.expectedDej) <= ec.dejTolerance;
        const balOk = calcBalance === ec.expectedBalance;
        isCorrect = mbOk && dejOk && balOk;
        break;
      }
      case 'mcq': {
        if (!selectedMcq) {
          setValidationError(tr('Sélectionne une réponse avant de tester le verrou.', 'Select an answer before testing the lock.'));
          return;
        }
        isCorrect = selectedMcq === currentChallenge.correctMcqId;
        break;
      }
      case 'macro-match': {
        const rows = currentChallenge.macroRows ?? [];
        if (Object.keys(macroSelections).length < rows.length) {
          setValidationError(tr('Complète toutes les lignes avant de tester le verrou.', 'Complete every row before testing the lock.'));
          return;
        }
        isCorrect = rows.every((r) => macroSelections[r.id] === r.correctOption);
        break;
      }
      case 'meal-builder': {
        const md = currentChallenge.mealData;
        if (!md) return;
        if (selectedMealIds.length !== md.requiredCount) {
          setValidationError(
            tr(
              `Sélectionne exactement ${md.requiredCount} aliments pour le plateau.`,
              `Select exactly ${md.requiredCount} foods for the tray.`
            )
          );
          return;
        }
        isCorrect = selectedMealIds.every((id) => md.items.find((it) => it.id === id)?.isValid);
        break;
      }
      case 'myth-buster': {
        const claims = currentChallenge.mythClaims ?? [];
        if (Object.keys(mythSelections).length < claims.length) {
          setValidationError(tr('Évalue les 3 affirmations (Vrai ou Mythe).', 'Evaluate all 3 claims (True or Myth).'));
          return;
        }
        isCorrect = claims.every((c) => (mythSelections[c.id] === 'true') === c.isTrue);
        break;
      }
      case 'menu-compromise': {
        const cd = currentChallenge.compromiseData;
        if (!cd || !selectedCompromise) {
          setValidationError(tr('Choisis l’une des 3 options avant de tester le verrou.', 'Choose one of the 3 options before testing the lock.'));
          return;
        }
        isCorrect = Boolean(cd.options.find((o) => o.id === selectedCompromise)?.isOptimal);
        break;
      }
    }

    if (isCorrect) {
      onRecordSolve(currentChallenge.id, currentCadenas.id, localErrors);
      setSolvedFeedback(currentChallenge.explanation);
    } else {
      const nextErr = localErrors + 1;
      setLocalErrors(nextErr);
      onRegisterError(currentChallenge.id, currentCadenas.id);
      if (config.penaltyCooldownSec > 0) {
        setCooldownLeft(config.penaltyCooldownSec);
      }
      setErrorBanner(
        tr(
          `Verrou bloqué ! Pénalité appliquée (+${config.penaltyTimeSec}s au chrono). Indice : ${currentChallenge.nudgeOnError}`,
          `Lock blocked! Penalty applied (+${config.penaltyTimeSec}s on timer). Hint: ${currentChallenge.nudgeOnError}`
        )
      );
    }
  };

  const handleNextStep = () => {
    if (!currentCadenas) return;
    if (challengeIndex + 1 < currentCadenas.challenges.length) {
      setChallengeIndex((i) => i + 1);
    } else {
      onUnlockCadenas(currentCadenas.id);
      if (roomIndex + 1 < activeCadenas.length) {
        setRoomIndex((r) => r + 1);
        setChallengeIndex(0);
      } else {
        setRoomIndex(activeCadenas.length);
      }
    }
  };

  const handleVerifyVault = (e: React.FormEvent) => {
    e.preventDefault();
    const expected = activeCadenas.map((c) => c.unlockDigit).join('');
    const entered = vaultDigits.map((d) => d.trim()).join('');
    if (entered === expected) {
      setVaultError('');
      onCompleteVault();
    } else {
      setVaultError(
        tr(
          `Code incorrect. Vérifie les chiffres affichés sur tes cadenas ouverts (${activeCadenas.map((c) => c.unlockDigit).join(' - ')}).`,
          `Incorrect code. Check the digits displayed on your opened locks (${activeCadenas.map((c) => c.unlockDigit).join(' - ')}).`
        )
      );
    }
  };

  const elapsedSec = Math.max(1, Math.floor((nowMs - session.startedAt) / 1000));
  const officialSec = elapsedSec + session.penaltySec;

  if (isVaultPhase) {
    return (
      <main className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-10">
          <div className="flex items-center gap-3 text-emerald-700">
            <KeyRound className="h-6 w-6" aria-hidden="true" />
            <p className="text-xs font-semibold uppercase tracking-wider">
              {tr('Dernière étape', 'Final Step')} · {tr('Parcours', 'Track')} {session.parcoursId}
            </p>
          </div>
          <h1 className="mt-2 font-display text-2xl font-bold text-slate-900 sm:text-3xl">
            {tr(
              `Entre le code à ${activeCadenas.length} chiffres pour ouvrir le coffre`,
              `Enter the ${activeCadenas.length}-digit code to open the vault`
            )}
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            {tr(
              'Reporte les chiffres obtenus sur tes cadenas débloqués pour valider ta sortie et transmettre ton bilan.',
              'Copy the digits from your unlocked padlocks to validate your escape and submit your report.'
            )}
          </p>

          <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-5">
            {activeCadenas.map((cad) => {
              const unlocked = session.unlockedCadenasIds.includes(cad.id);
              return (
                <div
                  key={cad.id}
                  className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-center"
                >
                  <p className="text-[11px] font-medium text-slate-500">
                    {tr('Cadenas', 'Lock')} {cad.id}
                  </p>
                  <p className="mt-1 font-mono text-2xl font-bold text-sky-700 tabular-nums">
                    {unlocked ? cad.unlockDigit : '?'}
                  </p>
                </div>
              );
            })}
          </div>

          <form onSubmit={handleVerifyVault} className="mt-8 space-y-5">
            <div>
              <label className="block text-sm font-semibold text-slate-800">
                {tr('Code secret du coffre :', 'Vault secret code:')}
              </label>
              <div className="mt-3 flex flex-wrap items-center gap-3">
                {activeCadenas.map((cad, idx) => (
                  <input
                    key={cad.id}
                    type="text"
                    inputMode="numeric"
                    maxLength={1}
                    aria-label={`${tr('Chiffre du cadenas', 'Digit for lock')} ${cad.id}`}
                    value={vaultDigits[idx] ?? ''}
                    onChange={(e) => {
                      const val = e.target.value.replace(/\D/g, '').slice(0, 1);
                      setVaultDigits((prev) => {
                        const copy = [...prev];
                        copy[idx] = val;
                        return copy;
                      });
                      setVaultError('');
                    }}
                    className="h-14 w-14 rounded-xl border border-slate-300 bg-white text-center font-mono text-2xl font-bold text-slate-900 focus:border-sky-600 focus:outline-none focus:ring-2 focus:ring-sky-600/20"
                  />
                ))}
              </div>
            </div>

            {vaultError && (
              <p role="alert" className="text-sm font-medium text-red-700">
                {vaultError}
              </p>
            )}

            <button
              type="submit"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-emerald-700 px-6 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800 whitespace-nowrap shrink-0"
            >
              <LockOpen className="h-4 w-4" aria-hidden="true" />
              {tr('Ouvrir le coffre final', 'Open Final Vault')}
            </button>
          </form>
        </div>
      </main>
    );
  }

  if (!currentCadenas || !currentChallenge || !currentAthlete) return null;

  const { mb } = calculateMB(currentAthlete);
  const dej = calculateDEJ(currentAthlete);
  const isLockedCooldown = cooldownLeft > 0;

  return (
    <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6">
      {/* Top Progress Bar: Cadenas & Official Chrono (NO points!) */}
      <section aria-label={tr('Progression des cadenas', 'Lock progress')} className="mb-6 rounded-xl border border-slate-200 bg-white p-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-medium text-slate-600 tabular-nums">
            <span className="font-semibold text-slate-900">{session.studentName}</span>
            <span className="text-slate-300">·</span>
            <span>{session.studentClass}</span>
            <span className="text-slate-300">·</span>
            <span className="font-semibold text-sky-700">{tr('Parcours', 'Track')} {session.parcoursId}</span>
            <span className="text-slate-300">·</span>
            <span className="inline-flex items-center gap-1 font-mono text-slate-800">
              <Clock className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
              {formatClock(officialSec)}
              {session.penaltySec > 0 && (
                <span className="text-amber-700">
                  {' '}({tr(`dont +${session.penaltySec}s pénalité`, `incl. +${session.penaltySec}s penalty`)})
                </span>
              )}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {activeCadenas.map((cad, idx) => {
              const unlocked = session.unlockedCadenasIds.includes(cad.id);
              const isCurrent = idx === roomIndex;
              return (
                <button
                  key={cad.id}
                  type="button"
                  disabled={!unlocked && !isCurrent}
                  onClick={() => {
                    if (unlocked || isCurrent) {
                      setRoomIndex(idx);
                      setChallengeIndex(0);
                    }
                  }}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-mono text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    isCurrent
                      ? 'bg-sky-700 text-white'
                      : unlocked
                      ? 'bg-emerald-50 text-emerald-800 border border-emerald-200 hover:bg-emerald-100'
                      : 'bg-slate-100 text-slate-400 cursor-not-allowed'
                  }`}
                >
                  {unlocked ? (
                    <LockOpen className="h-3.5 w-3.5" aria-hidden="true" />
                  ) : (
                    <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                  <span>
                    C{cad.id}
                    {unlocked ? ` : ${cad.unlockDigit}` : ''}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        {/* Left Zone: Athlete Dossier */}
        <aside className="rounded-2xl border border-slate-200 bg-white p-5 lg:col-span-4">
          <p className="text-xs font-semibold text-sky-700">
            {tr('Dossier athlète', 'Athlete Dossier')} · {tr('Parcours', 'Track')} {session.parcoursId}
          </p>
          <div className="mt-3 flex items-center gap-3.5">
            {currentAthlete.imageUrl ? (
              <img
                src={currentAthlete.imageUrl}
                alt={currentAthlete.name}
                referrerPolicy="no-referrer"
                className="h-16 w-16 rounded-xl object-cover object-top border border-slate-200 shrink-0"
              />
            ) : (
              <div className="flex h-16 w-16 items-center justify-center rounded-xl border border-slate-200 bg-sky-50 text-sky-700 shrink-0">
                <User className="h-7 w-7" aria-hidden="true" />
              </div>
            )}
            <div>
              <h2 className="font-display text-lg font-bold text-slate-900">
                {currentAthlete.name}
              </h2>
              <p className="text-xs text-slate-600">
                {currentAthlete.age} {tr('ans', 'yrs')} · {currentAthlete.sport}
              </p>
            </div>
          </div>

          <p className="mt-4 text-xs leading-relaxed text-slate-600">
            {currentCadenas.introBrief}
          </p>

          <div className="mt-4 grid grid-cols-2 gap-2 border-y border-slate-100 py-3 text-xs tabular-nums">
            <div>
              <span className="text-slate-500">{tr('Poids / Taille', 'Weight / Height')}</span>
              <p className="font-mono font-semibold text-slate-900">
                {currentAthlete.weightKg} kg · {currentAthlete.heightCm} cm
              </p>
            </div>
            <div>
              <span className="text-slate-500">{tr('NAP', 'PAL')}</span>
              <p className="font-mono font-semibold text-slate-900">
                {currentAthlete.nap.toFixed(1)}
              </p>
            </div>
            <div>
              <span className="text-slate-500">{tr('MB repère', 'Ref BMR')}</span>
              <p className="font-mono font-semibold text-slate-900">
                {currentCadenas.id === 2 && !solvedFeedback ? tr('À calculer', 'To calculate') : `${mb} kcal`}
              </p>
            </div>
            <div>
              <span className="text-slate-500">{tr('DEJ repère', 'Ref TDEE')}</span>
              <p className="font-mono font-semibold text-sky-700">
                {currentCadenas.id === 2 && !solvedFeedback ? tr('À calculer', 'To calculate') : `${dej} kcal`}
              </p>
            </div>
          </div>

          <div className="mt-3 text-xs">
            <p className="font-semibold text-slate-800">
              {tr('Régime :', 'Diet:')} {currentAthlete.dietaryRegime}
            </p>
            <p className="mt-1 text-slate-600">{currentAthlete.regimeWatchout}</p>
          </div>
        </aside>

        {/* Right Zone: Interactive Puzzle Stage */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-7 lg:col-span-8">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-4">
            <div>
              <p className="text-xs font-medium text-slate-500 tabular-nums">
                {currentCadenas.title} · {tr('Énigme', 'Puzzle')} {challengeIndex + 1} {tr('sur', 'of')}{' '}
                {currentCadenas.challenges.length}
                {session.totalErrors > 0 ? ` · ${session.totalErrors} ${tr('erreur(s)', 'error(s)')}` : ''}
              </p>
              <h1 className="mt-1 font-display text-xl font-bold text-slate-900 sm:text-2xl">
                {currentChallenge.title}
              </h1>
            </div>
          </div>

          <p className="mt-4 text-sm leading-relaxed text-slate-700">
            {currentChallenge.prompt}
          </p>

          {/* Interactive Puzzle Widgets */}
          <div className={`mt-6 ${isLockedCooldown ? 'opacity-60 pointer-events-none' : ''}`}>
            {currentChallenge.type === 'binary-sort' && currentChallenge.sortItems && (
              <div className="space-y-3">
                {currentChallenge.sortItems.map((item) => {
                  const chosen = sortAnswers[item.id];
                  return (
                    <div
                      key={item.id}
                      className="flex flex-col justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4 sm:flex-row sm:items-center"
                    >
                      <p className="text-sm font-medium text-slate-800">{item.label}</p>
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          disabled={Boolean(solvedFeedback)}
                          onClick={() =>
                            setSortAnswers((p) => ({ ...p, [item.id]: 'alimentation' }))
                          }
                          className={`min-h-[40px] rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                            chosen === 'alimentation'
                              ? 'bg-sky-700 text-white'
                              : 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-100'
                          }`}
                        >
                          {tr('Alimentation (Choix)', 'Diet (Choice)')}
                        </button>
                        <button
                          type="button"
                          disabled={Boolean(solvedFeedback)}
                          onClick={() =>
                            setSortAnswers((p) => ({ ...p, [item.id]: 'nutrition' }))
                          }
                          className={`min-h-[40px] rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                            chosen === 'nutrition'
                              ? 'bg-emerald-700 text-white'
                              : 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-100'
                          }`}
                        >
                          {tr('Nutrition (Transformation)', 'Nutrition (Processing)')}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {currentChallenge.type === 'sequence-order' && (
              <div className="space-y-2.5">
                {orderedSeq.map((step, idx) => (
                  <div
                    key={step.id}
                    className="flex items-center justify-between gap-4 rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-3"
                  >
                    <div className="flex items-center gap-3">
                      <span className="font-mono text-xs font-bold text-sky-700 tabular-nums">
                        {tr('Étape', 'Step')} {idx + 1}
                      </span>
                      <span className="text-sm font-semibold text-slate-900">{step.label}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        disabled={Boolean(solvedFeedback) || idx === 0}
                        aria-label={`${tr('Monter', 'Move up')} ${step.label}`}
                        onClick={() => moveSeqItem(idx, -1)}
                        className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-300 bg-white text-slate-700 hover:bg-slate-100 disabled:opacity-40"
                      >
                        <ArrowUp className="h-4 w-4" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        disabled={Boolean(solvedFeedback) || idx === orderedSeq.length - 1}
                        aria-label={`${tr('Descendre', 'Move down')} ${step.label}`}
                        onClick={() => moveSeqItem(idx, 1)}
                        className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-300 bg-white text-slate-700 hover:bg-slate-100 disabled:opacity-40"
                      >
                        <ArrowDown className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {currentChallenge.type === 'label-detective' && currentChallenge.labelData && (
              <div className="space-y-5">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {[currentChallenge.labelData.productA, currentChallenge.labelData.productB].map(
                    (prod, idx) => (
                      <div
                        key={prod.name}
                        className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs"
                      >
                        <p className="font-mono font-semibold text-sky-700">
                          {tr('Produit', 'Product')} {idx === 0 ? 'A' : 'B'}
                        </p>
                        <h3 className="mt-1 font-display text-base font-bold text-slate-900">
                          {prod.name}
                        </h3>
                        <p className="mt-1 text-slate-600">{prod.marketingClaim}</p>
                        <dl className="mt-3 space-y-1.5 border-t border-slate-200 pt-2.5 tabular-nums">
                          <div className="flex justify-between">
                            <dt className="text-slate-500">{tr('Contenu total', 'Total content')}</dt>
                            <dd className="font-mono font-semibold text-slate-900">{prod.totalWeightLabel}</dd>
                          </div>
                          <div className="flex justify-between">
                            <dt className="text-slate-500">{tr('Nombre de portions', 'Servings')}</dt>
                            <dd className="font-mono font-semibold text-slate-900">{prod.portionsCount} {tr('portions', 'servings')}</dd>
                          </div>
                          <div className="flex justify-between">
                            <dt className="text-slate-500">{tr('Sucres / portion', 'Sugars / serving')}</dt>
                            <dd className="font-mono font-semibold text-slate-900">{prod.sugarPerPortionG} g</dd>
                          </div>
                          <div className="flex justify-between">
                            <dt className="text-slate-500">{tr('Protéines / portion', 'Protein / serving')}</dt>
                            <dd className="font-mono font-semibold text-slate-900">{prod.proteinPerPortionG} g</dd>
                          </div>
                          <div className="flex justify-between">
                            <dt className="text-slate-500">{tr('Prix', 'Price')}</dt>
                            <dd className="font-mono font-semibold text-slate-900">{prod.priceCad.toFixed(2)} $</dd>
                          </div>
                        </dl>
                      </div>
                    )
                  )}
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="sugar-total-input" className="block text-xs font-semibold text-slate-800">
                      {tr('Sucre total dans TOUT le Produit A (en grammes)', 'Total sugar in ALL of Product A (grams)')}
                    </label>
                    <input
                      id="sugar-total-input"
                      type="number"
                      disabled={Boolean(solvedFeedback)}
                      value={labelTotalSugar}
                      onChange={(e) => setLabelTotalSugar(e.target.value)}
                      placeholder={tr('Total en grammes', 'Total in grams')}
                      className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-sm focus:border-sky-600 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="sugar-cubes-input" className="block text-xs font-semibold text-slate-800">
                      {tr('Morceaux de sucre équivalents (arrondi, 1 morceau = 5 g)', 'Equivalent sugar cubes (rounded, 1 cube = 5 g)')}
                    </label>
                    <input
                      id="sugar-cubes-input"
                      type="number"
                      disabled={Boolean(solvedFeedback)}
                      value={labelCubes}
                      onChange={(e) => setLabelCubes(e.target.value)}
                      placeholder={tr('Nombre de morceaux', 'Number of cubes')}
                      className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-sm focus:border-sky-600 focus:outline-none"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <p className="text-xs font-semibold text-slate-800">
                    {currentChallenge.labelData.questionText}
                  </p>
                  {currentChallenge.labelData.mcqOptions.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      disabled={Boolean(solvedFeedback)}
                      onClick={() => setSelectedMcq(opt.id)}
                      className={`w-full min-h-[44px] rounded-xl border p-3.5 text-left text-sm transition-colors ${
                        selectedMcq === opt.id
                          ? 'border-sky-700 bg-sky-50 font-medium text-slate-900'
                          : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {currentChallenge.type === 'energy-calculator' && currentChallenge.energyCalcData && (
              <div className="space-y-5">
                <div className="rounded-xl bg-slate-50 p-4 font-mono text-xs text-slate-800">
                  {currentChallenge.energyCalcData.formulaHint}
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="calc-mb" className="block text-xs font-semibold text-slate-800">
                      {tr('Métabolisme de Base (MB) en kcal/jour', 'Basal Metabolic Rate (BMR) in kcal/day')}
                    </label>
                    <input
                      id="calc-mb"
                      type="number"
                      disabled={Boolean(solvedFeedback)}
                      value={calcMb}
                      onChange={(e) => setCalcMb(e.target.value)}
                      placeholder={tr('En kcal/jour', 'In kcal/day')}
                      className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-sm focus:border-sky-600 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="calc-dej" className="block text-xs font-semibold text-slate-800">
                      {tr('Dépense Énergétique Journalière (DEJ) en kcal/jour', 'Total Daily Energy Expenditure (TDEE) in kcal/day')}
                    </label>
                    <input
                      id="calc-dej"
                      type="number"
                      disabled={Boolean(solvedFeedback)}
                      value={calcDej}
                      onChange={(e) => setCalcDej(e.target.value)}
                      placeholder={tr('En kcal/jour', 'In kcal/day')}
                      className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-sm focus:border-sky-600 focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <p className="text-xs font-semibold text-slate-800">
                    {tr(
                      `Avec ${currentChallenge.energyCalcData.intakeKcal} kcal consommées aujourd’hui, quel est le bilan ?`,
                      `With ${currentChallenge.energyCalcData.intakeKcal} kcal consumed today, what is the balance?`
                    )}
                  </p>
                  <div className="mt-2 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                    {[
                      { id: 'excedentaire' as const, label: tr('Excédentaire (Calories > DEJ)', 'Surplus (Calories > TDEE)') },
                      { id: 'equilibre' as const, label: tr('Équilibré (Calories ≈ DEJ)', 'Balanced (Calories ≈ TDEE)') },
                      { id: 'deficitaire' as const, label: tr('Déficitaire (Calories < DEJ)', 'Deficit (Calories < TDEE)') }
                    ].map((b) => (
                      <button
                        key={b.id}
                        type="button"
                        disabled={Boolean(solvedFeedback)}
                        onClick={() => setCalcBalance(b.id)}
                        className={`min-h-[44px] rounded-xl border px-3 py-2.5 text-xs font-semibold transition-colors ${
                          calcBalance === b.id
                            ? 'border-sky-700 bg-sky-50 text-sky-900'
                            : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                        }`}
                      >
                        {b.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {currentChallenge.type === 'mcq' && currentChallenge.mcqOptions && (
              <div className="space-y-2.5">
                {currentChallenge.mcqOptions.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    disabled={Boolean(solvedFeedback)}
                    onClick={() => setSelectedMcq(opt.id)}
                    className={`w-full min-h-[48px] rounded-xl border p-4 text-left text-sm leading-relaxed transition-colors ${
                      selectedMcq === opt.id
                        ? 'border-sky-700 bg-sky-50 font-medium text-slate-900'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            )}

            {currentChallenge.type === 'macro-match' && currentChallenge.macroRows && (
              <div className="space-y-3">
                {currentChallenge.macroRows.map((row) => (
                  <div
                    key={row.id}
                    className="flex flex-col justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4 sm:flex-row sm:items-center"
                  >
                    <div>
                      <p className="text-sm font-semibold text-slate-900">{row.nutrient}</p>
                      <p className="text-xs text-slate-600">{row.role}</p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      {row.options.map((opt) => (
                        <button
                          key={opt}
                          type="button"
                          disabled={Boolean(solvedFeedback)}
                          onClick={() =>
                            setMacroSelections((p) => ({ ...p, [row.id]: opt }))
                          }
                          className={`min-h-[40px] rounded-lg px-3 py-1.5 font-mono text-xs font-semibold transition-colors whitespace-nowrap ${
                            macroSelections[row.id] === opt
                              ? 'bg-sky-700 text-white'
                              : 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-100'
                          }`}
                        >
                          {opt}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {currentChallenge.type === 'meal-builder' && currentChallenge.mealData && (
              <div className="space-y-4">
                <div className="flex items-center justify-between text-xs text-slate-600">
                  <span>
                    {tr('Contrainte :', 'Constraint:')} <strong className="text-slate-900">{currentChallenge.mealData.regimeName}</strong>
                  </span>
                  <span className="font-mono font-semibold text-sky-700 tabular-nums">
                    {selectedMealIds.length} / {currentChallenge.mealData.requiredCount} {tr('sélectionnés', 'selected')}
                  </span>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {currentChallenge.mealData.items.map((item) => {
                    const active = selectedMealIds.includes(item.id);
                    return (
                      <button
                        key={item.id}
                        type="button"
                        disabled={Boolean(solvedFeedback)}
                        onClick={() =>
                          toggleMealItem(item.id, currentChallenge.mealData!.requiredCount)
                        }
                        className={`flex flex-col justify-between rounded-xl border p-4 text-left transition-colors ${
                          active
                            ? 'border-sky-700 bg-sky-50'
                            : 'border-slate-200 bg-white hover:bg-slate-50'
                        }`}
                      >
                        <div>
                          <p className="text-sm font-semibold text-slate-900">{item.name}</p>
                          <p className="mt-1 text-xs text-slate-600">{item.note}</p>
                        </div>
                        <p className="mt-3 text-[11px] font-medium text-sky-700">
                          {active
                            ? tr('Sélectionné sur le plateau', 'Selected on tray')
                            : tr('Cliquer pour ajouter', 'Click to add')}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {currentChallenge.type === 'myth-buster' && currentChallenge.mythClaims && (
              <div className="space-y-3">
                {currentChallenge.mythClaims.map((claim) => {
                  const chosen = mythSelections[claim.id];
                  return (
                    <div
                      key={claim.id}
                      className="rounded-xl border border-slate-200 bg-slate-50/70 p-4"
                    >
                      <p className="text-[11px] font-medium text-slate-500">{claim.source}</p>
                      <p className="mt-1 text-sm font-semibold text-slate-900">{claim.claim}</p>
                      <div className="mt-3 flex items-center gap-2">
                        <button
                          type="button"
                          disabled={Boolean(solvedFeedback)}
                          onClick={() =>
                            setMythSelections((p) => ({ ...p, [claim.id]: 'true' }))
                          }
                          className={`min-h-[40px] rounded-lg px-4 py-1.5 text-xs font-semibold transition-colors ${
                            chosen === 'true'
                              ? 'bg-emerald-700 text-white'
                              : 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-100'
                          }`}
                        >
                          {tr('Vrai', 'True')}
                        </button>
                        <button
                          type="button"
                          disabled={Boolean(solvedFeedback)}
                          onClick={() =>
                            setMythSelections((p) => ({ ...p, [claim.id]: 'false' }))
                          }
                          className={`min-h-[40px] rounded-lg px-4 py-1.5 text-xs font-semibold transition-colors ${
                            chosen === 'false'
                              ? 'bg-amber-700 text-white'
                              : 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-100'
                          }`}
                        >
                          {tr('Mythe (Infox)', 'Myth (Fake news)')}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {currentChallenge.type === 'menu-compromise' && currentChallenge.compromiseData && (
              <div className="space-y-4">
                <p className="rounded-xl bg-slate-50 p-3 text-xs font-medium text-slate-700">
                  {currentChallenge.compromiseData.scenario}
                </p>
                <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
                  {currentChallenge.compromiseData.options.map((opt) => {
                    const active = selectedCompromise === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        disabled={Boolean(solvedFeedback)}
                        onClick={() => setSelectedCompromise(opt.id)}
                        className={`flex flex-col justify-between rounded-xl border p-4 text-left transition-colors ${
                          active
                            ? 'border-sky-700 bg-sky-50'
                            : 'border-slate-200 bg-white hover:bg-slate-50'
                        }`}
                      >
                        <div>
                          <p className="font-mono text-xs font-semibold text-sky-700 tabular-nums">
                            {opt.cost} · {opt.time}
                          </p>
                          <h3 className="mt-1 font-display text-sm font-bold text-slate-900">
                            {opt.title}
                          </h3>
                          <ul className="mt-2.5 space-y-1 text-xs text-slate-600 list-disc pl-4">
                            {opt.items.map((line) => (
                              <li key={line}>{line}</li>
                            ))}
                          </ul>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {(currentChallenge.type === 'energy-calculator' ||
            currentChallenge.type === 'label-detective' ||
            currentChallenge.type === 'macro-match' ||
            currentChallenge.type === 'menu-compromise') && (
            <div className="mt-4">
              <ScientificCalculator
                contextHint={tr(
                  'Calculatrice scientifique (exposants x², xʸ, %) pour vérifier tes calculs MB, DEJ, IMC ou portions.',
                  'Scientific calculator (x², xʸ, % keys) to check your BMR, TDEE, BMI, or portion calculations.'
                )}
              />
            </div>
          )}

          {validationError && (
            <p role="alert" className="mt-4 text-sm font-medium text-red-700">
              {validationError}
            </p>
          )}

          {/* Error + Cooldown Penalty Banner */}
          {errorBanner && !solvedFeedback && (
            <div
              role="alert"
              className="mt-5 rounded-xl border border-amber-300 bg-amber-50 p-4 text-xs text-amber-950"
            >
              <div className="flex items-start gap-2.5">
                <ShieldAlert className="mt-0.5 h-5 w-5 text-amber-700 shrink-0" aria-hidden="true" />
                <div>
                  <p className="font-semibold">
                    {isLockedCooldown
                      ? tr(`Sécurité activée : nouvel essai dans ${cooldownLeft}s`, `Security lock: next try in ${cooldownLeft}s`)
                      : tr('Verrou débloqué pour un nouvel essai', 'Lock cleared for another try')}
                  </p>
                  <p className="mt-1 leading-relaxed">{errorBanner}</p>
                </div>
              </div>
            </div>
          )}

          {/* Solved Confirmation Banner */}
          {solvedFeedback && (
            <div
              role="status"
              className="mt-5 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-950"
            >
              <div className="flex items-start gap-2.5">
                <CheckCircle2 className="mt-0.5 h-5 w-5 text-emerald-700 shrink-0" aria-hidden="true" />
                <div>
                  <p className="font-semibold">{tr('Énigme résolue !', 'Puzzle solved!')}</p>
                  <p className="mt-1 text-xs leading-relaxed">{solvedFeedback}</p>
                </div>
              </div>
            </div>
          )}

          {/* Action Bar */}
          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-5">
            {!solvedFeedback ? (
              <button
                type="button"
                disabled={isLockedCooldown}
                onClick={testChallengeLock}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-sky-700 px-6 py-2.5 text-sm font-semibold text-white hover:bg-sky-800 disabled:bg-slate-300 disabled:text-slate-600 whitespace-nowrap shrink-0"
              >
                <Lock className="h-4 w-4" aria-hidden="true" />
                {isLockedCooldown
                  ? tr(`Verrou bloqué (${cooldownLeft}s)`, `Locked (${cooldownLeft}s)`)
                  : tr('Tester la combinaison', 'Test combination')}
              </button>
            ) : (
              <div className="flex w-full flex-wrap items-center justify-between gap-3">
                {challengeIndex + 1 === currentCadenas.challenges.length ? (
                  <p className="font-mono text-sm font-bold text-emerald-700 tabular-nums">
                    {tr('Cadenas', 'Lock')} {currentCadenas.id} {tr('ouvert', 'opened')} · {tr('Chiffre obtenu :', 'Unlocked digit:')} {currentCadenas.unlockDigit}
                  </p>
                ) : (
                  <span className="text-xs text-slate-500">
                    {tr('Continue pour débloquer le chiffre du cadenas.', 'Continue to unlock the padlock digit.')}
                  </span>
                )}
                <button
                  type="button"
                  onClick={handleNextStep}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-slate-900 px-6 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 whitespace-nowrap shrink-0"
                >
                  {challengeIndex + 1 < currentCadenas.challenges.length
                    ? tr('Énigme suivante', 'Next puzzle')
                    : roomIndex + 1 < activeCadenas.length
                    ? `${tr('Passer au Cadenas', 'Go to Lock')} ${activeCadenas[roomIndex + 1].id}`
                    : tr('Accéder au Coffre Final', 'Go to Final Vault')}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            )}
          </div>
        </section>
      </div>
    </main>
  );
};
