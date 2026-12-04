import React, { useState } from 'react';
import { Check, CheckCircle2, Copy, Printer, RotateCcw } from 'lucide-react';
import { CadenasModule, StudentSession, TeacherConfig } from '../types/game';
import { useLang } from '../i18n/LanguageContext';

interface EvaluationReportProps {
  activeCadenas: CadenasModule[];
  config: TeacherConfig;
  session: StudentSession;
  serverSyncStatus: 'saving' | 'saved' | 'error';
  onRetrySave: () => void;
  onRestart: () => void;
}

function formatDuration(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m} min ${String(s).padStart(2, '0')} s`;
}

export const EvaluationReport: React.FC<EvaluationReportProps> = ({
  activeCadenas,
  config,
  session,
  serverSyncStatus,
  onRetrySave,
  onRestart
}) => {
  const { tr } = useLang();
  const [copied, setCopied] = useState(false);

  const elapsedSec = Math.max(
    1,
    Math.round(((session.finishedAt ?? Date.now()) - session.startedAt) / 1000)
  );
  const officialSec = elapsedSec + session.penaltySec;

  const totalChallenges = activeCadenas.reduce((s, c) => s + c.challenges.length, 0);
  const firstTryCount = activeCadenas.reduce(
    (s, cad) =>
      s +
      cad.challenges.filter((ch) => session.records[ch.id]?.solvedOnFirstTry).length,
    0
  );

  const teacherScore20 = Number(
    Math.max(4, Math.min(20, 20 - session.totalErrors * 1.25)).toFixed(1)
  );

  const codeString = activeCadenas.map((c) => c.unlockDigit).join('');
  const passportCode = `PERF-${session.parcoursId}-${session.studentClass.replace(
    /\s+/g,
    ''
  )}-${officialSec}S-${session.totalErrors}E-${codeString}`;

  const buildSummaryText = () => {
    const lines = [
      tr(
        'PASSEPORT D’ÉVASION — LES COULISSES DE LA PERFORMANCE (4E)',
        'ESCAPE PASSPORT — BEHIND THE SCENES OF PERFORMANCE (GRADE 8)'
      ),
      `${tr('Élève', 'Student')}: ${session.studentName} (${session.studentClass})`,
      `${tr('Parcours', 'Track')}: ${session.parcoursId}`,
      `${tr('Cadenas débloqués', 'Unlocked locks')}: ${session.unlockedCadenasIds.length} / ${activeCadenas.length}`,
      `${tr('Erreurs', 'Errors')}: ${session.totalErrors} (${tr('Réussite 1er coup', '1st-try success')}: ${firstTryCount}/${totalChallenges})`,
      `${tr('Temps réel', 'Actual time')}: ${formatDuration(elapsedSec)} | ${tr('Pénalités', 'Penalties')}: +${session.penaltySec}s | ${tr('Chrono officiel', 'Official timer')}: ${formatDuration(officialSec)}`,
      `${tr('Code passeport', 'Passport code')}: ${passportCode}`
    ];
    return lines.join('\n');
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(buildSummaryText());
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Ignore if clipboard blocked
    }
  };

  return (
    <main className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 pb-6">
          <div>
            <p className="text-xs font-semibold text-emerald-700 inline-flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              {tr('Coffre déverrouillé · Mission accomplie', 'Vault unlocked · Mission accomplished')}
            </p>
            <h1 className="mt-1 font-display text-2xl font-bold text-slate-900 sm:text-3xl">
              {session.studentName} · {session.studentClass}
            </h1>
            <p className="mt-1 text-xs text-slate-500 tabular-nums">
              {tr('Parcours', 'Track')} {session.parcoursId} · {tr('Passeport :', 'Passport:')}{' '}
              <span className="font-mono font-semibold text-slate-800">{passportCode}</span>
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50 px-5 py-3 text-right tabular-nums">
            <p className="text-xs font-medium text-slate-500">{tr('Chrono officiel', 'Official timer')}</p>
            <p className="font-mono text-2xl font-bold text-slate-900">
              {formatDuration(officialSec)}
            </p>
            <p className="mt-0.5 text-xs font-medium text-slate-600">
              {session.totalErrors === 0
                ? tr('Aucune erreur · Sans pénalité', 'No mistakes · No penalty')
                : tr(
                    `${session.totalErrors} erreur(s) · dont +${session.penaltySec}s pénalité`,
                    `${session.totalErrors} mistake(s) · incl. +${session.penaltySec}s penalty`
                  )}
            </p>
            {config.showScoreToStudent && (
              <p className="mt-1 font-mono text-sm font-bold text-sky-700">
                {tr('Note indicative :', 'Indicative grade:')} {teacherScore20} / 20
              </p>
            )}
          </div>
        </div>

        {/* Server Submission Confirmation */}
        <div
          role="status"
          className={`mt-5 rounded-xl border p-3.5 text-xs ${
            serverSyncStatus === 'saved'
              ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
              : serverSyncStatus === 'error'
              ? 'border-amber-200 bg-amber-50 text-amber-900'
              : 'border-slate-200 bg-slate-50 text-slate-700'
          }`}
        >
          {serverSyncStatus === 'saved' && (
            <span>
              <strong>{tr('Résultat transmis à l’enseignant :', 'Result sent to teacher:')}</strong>{' '}
              {tr(
                'ton passage est enregistré dans le tableau de la classe.',
                'your run has been recorded in the class roster.'
              )}
            </span>
          )}
          {serverSyncStatus === 'saving' && (
            <span>{tr('Enregistrement du résultat en cours…', 'Saving your result…')}</span>
          )}
          {serverSyncStatus === 'error' && (
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span>
                {tr(
                  'Impossible de joindre le tableau de classe pour le moment. Copie ton passeport ou réessaie.',
                  'Unable to reach the class board right now. Copy your passport or try again.'
                )}
              </span>
              <button
                type="button"
                onClick={onRetrySave}
                className="rounded-lg bg-amber-700 px-3 py-1 font-semibold text-white hover:bg-amber-800"
              >
                {tr('Réessayer l’envoi', 'Retry upload')}
              </button>
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="mt-5 flex flex-wrap items-center gap-3 no-print">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-sky-700 px-4 py-2 text-xs font-semibold text-white hover:bg-sky-800 whitespace-nowrap shrink-0"
          >
            {copied ? <Check className="h-4 w-4" aria-hidden="true" /> : <Copy className="h-4 w-4" aria-hidden="true" />}
            {copied
              ? tr('Passeport copié', 'Passport copied')
              : tr('Copier mon passeport d’évasion', 'Copy my escape passport')}
          </button>

          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0"
          >
            <Printer className="h-4 w-4 text-slate-500" aria-hidden="true" />
            {tr('Imprimer / PDF', 'Print / PDF')}
          </button>

          <button
            type="button"
            onClick={onRestart}
            className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0"
          >
            <RotateCcw className="h-4 w-4 text-slate-500" aria-hidden="true" />
            {tr('Nouvelle partie', 'New game')}
          </button>
        </div>

        {/* Cadenas Breakdown (no points, just status + errors per lock) */}
        <section className="mt-7">
          <h2 className="font-display text-lg font-semibold text-slate-900">
            {tr(
              `Cadenas débloqués (${session.unlockedCadenasIds.length} / ${activeCadenas.length})`,
              `Unlocked Locks (${session.unlockedCadenasIds.length} / ${activeCadenas.length})`
            )}
          </h2>
          <div className="mt-3 overflow-x-auto rounded-xl border border-slate-200">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-600">
                <tr>
                  <th className="px-4 py-3 font-semibold">{tr('Cadenas', 'Lock')}</th>
                  <th className="px-4 py-3 font-semibold">{tr('Compétence validée', 'Validated competency')}</th>
                  <th className="px-4 py-3 font-semibold text-right">{tr('Erreurs', 'Errors')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {activeCadenas.map((cad) => {
                  const errors = cad.challenges.reduce(
                    (s, ch) => s + (session.records[ch.id]?.errorsCount ?? 0),
                    0
                  );
                  return (
                    <tr key={cad.id} className="print-break-inside-avoid">
                      <td className="px-4 py-3 font-semibold text-slate-900">
                        {cad.title} · {tr('Chiffre', 'Digit')} {cad.unlockDigit}
                      </td>
                      <td className="px-4 py-3 text-slate-600">{cad.competency}</td>
                      <td className="px-4 py-3 text-right font-mono font-semibold tabular-nums">
                        <span className={errors === 0 ? 'text-emerald-700' : 'text-amber-700'}>
                          {errors === 0
                            ? tr('0 erreur (1er coup)', '0 errors (1st try)')
                            : `${errors} ${tr('erreur(s)', 'error(s)')}`}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </main>
  );
};
