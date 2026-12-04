import React, { useMemo, useState } from 'react';
import { AthleteProfile } from '../types/game';
import { calculateDEJ, calculateIMC, calculateMB } from '../data/athletes';
import { PANORAMA_REGIMES } from '../data/regimes';
import { ArrowLeft, Calculator, Scale, Search, User, Utensils } from 'lucide-react';
import { useLang } from '../i18n/LanguageContext';

interface AthleteProfilesViewProps {
  athletes: AthleteProfile[];
  allowAthleteCards?: boolean;
  maskEnergyTotals?: boolean;
  onBack: () => void;
}

export const AthleteProfilesView: React.FC<AthleteProfilesViewProps> = ({
  athletes,
  allowAthleteCards = false,
  maskEnergyTotals = false,
  onBack
}) => {
  const { lang, tr } = useLang();
  const [viewTab, setViewTab] = useState<'athletes' | 'panorama'>(
    allowAthleteCards ? 'athletes' : 'panorama'
  );
  const effectiveTab: 'athletes' | 'panorama' = allowAthleteCards ? viewTab : 'panorama';
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const [showInfographic, setShowInfographic] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [sportFilter, setSportFilter] = useState('all');
  const [levelFilter, setLevelFilter] = useState<'all' | AthleteProfile['level']>('all');

  const distinctSports = useMemo(() => {
    const s = new Set(athletes.map((a) => a.sport));
    return Array.from(s).sort();
  }, [athletes]);

  const filteredAthletes = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return athletes.filter((a) => {
      if (sportFilter !== 'all' && a.sport !== sportFilter) return false;
      if (levelFilter !== 'all' && a.level !== levelFilter) return false;
      if (!q) return true;
      return (
        a.name.toLowerCase().includes(q) ||
        a.sport.toLowerCase().includes(q) ||
        a.dietaryRegime.toLowerCase().includes(q) ||
        (a.country ?? '').toLowerCase().includes(q)
      );
    });
  }, [athletes, searchQuery, sportFilter, levelFilter]);

  const choiceRegimes = useMemo(
    () => PANORAMA_REGIMES.filter((r) => r.category === 'choix'),
    []
  );
  const bioRegimes = useMemo(
    () => PANORAMA_REGIMES.filter((r) => r.category === 'biologique'),
    []
  );

  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <p className="text-xs font-semibold text-sky-700">
            {allowAthleteCards
              ? tr(
                  `Référentiel du cours · ${athletes.length} athlètes · ${PANORAMA_REGIMES.length} régimes alimentaires`,
                  `Course Reference · ${athletes.length} athletes · ${PANORAMA_REGIMES.length} dietary regimes`
                )
              : tr(
                  `Référentiel du cours · ${PANORAMA_REGIMES.length} régimes alimentaires`,
                  `Course Reference · ${PANORAMA_REGIMES.length} dietary regimes`
                )}
          </p>
          <h1 className="mt-1 font-display text-2xl font-bold text-slate-900 sm:text-3xl">
            {allowAthleteCards
              ? tr('Athlètes & Panorama des régimes', 'Athletes & Dietary Regimes Overview')
              : tr('Panorama des régimes alimentaires', 'Dietary Regimes Overview')}
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            {allowAthleteCards
              ? tr(
                  'Consulte les fiches officielles (gabarit, revenus S31, régime alimentaire) et le panorama complet Choix vs Contrainte biologique.',
                  'Browse official athlete cards (body profile, S31 income, diet) and the full Choice vs Biological Constraint overview.'
                )
              : tr(
                  'Consulte le panorama complet des régimes alimentaires : distingue les choix (alimentation) des contraintes biologiques (nutrition).',
                  'Browse the full dietary regimes overview: distinguish personal choices (diet) from biological constraints (nutrition).'
                )}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setShowInfographic((v) => !v)}
            className="rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0"
          >
            {showInfographic
              ? tr('Masquer l’infographie', 'Hide infographic')
              : tr('Mémo Alimentation vs Nutrition', 'Diet vs Nutrition Memo')}
          </button>
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            {tr('Retour', 'Back')}
          </button>
        </div>
      </div>

      {/* Two-Tab Switch (shown only when teacher unlocks athlete profiles) */}
      {allowAthleteCards && (
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex rounded-xl bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => setViewTab('athletes')}
              className={`rounded-lg px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                effectiveTab === 'athletes'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {tr(`Fiches Athlètes (${athletes.length})`, `Athlete Profiles (${athletes.length})`)}
            </button>
            <button
              type="button"
              onClick={() => setViewTab('panorama')}
              className={`rounded-lg px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                effectiveTab === 'panorama'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {tr(
                `Panorama des ${PANORAMA_REGIMES.length} régimes`,
                `Overview of ${PANORAMA_REGIMES.length} Diets`
              )}
            </button>
          </div>
        </div>
      )}

      {showInfographic && (
        <section className="mt-5 rounded-2xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between gap-4 mb-3">
            <h2 className="font-display text-base font-semibold text-slate-900">
              {tr('Mémo visuel : Alimentation vs Nutrition (Unit 2)', 'Visual Memo: Diet vs Nutrition (Unit 2)')}
            </h2>
            <span className="text-xs text-slate-500">
              {tr('Document de référence du cours', 'Course reference document')}
            </span>
          </div>
          <img
            src="/assets/aistudio/S2_Bilan_AlimentationVSNutition_57894a74.png"
            alt={tr(
              'Infographie bilan Unit 2 : Alimentation égale choix, Nutrition égale transformation',
              'Unit 2 summary infographic: Diet equals choice, Nutrition equals transformation'
            )}
            referrerPolicy="no-referrer"
            className="mx-auto max-h-[540px] w-auto rounded-lg border border-slate-100 object-contain"
          />
        </section>
      )}

      {/* TAB 1: ATHLETES */}
      {effectiveTab === 'athletes' && allowAthleteCards && (
        <>
          <div className="mt-5 flex flex-wrap items-center gap-3 rounded-xl border border-slate-200 bg-white p-3.5">
            <div className="relative flex-1 min-w-[200px]">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={tr(
                  'Rechercher un athlète, un sport, un pays ou un régime…',
                  'Search an athlete, sport, country, or diet…'
                )}
                className="w-full rounded-lg border border-slate-300 bg-white py-2 pl-9 pr-3 text-xs text-slate-900 focus:border-sky-600 focus:outline-none"
              />
            </div>
            <select
              aria-label={tr('Filtrer par niveau', 'Filter by level')}
              value={levelFilter}
              onChange={(e) => setLevelFilter(e.target.value as 'all' | AthleteProfile['level'])}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-800"
            >
              <option value="all">{tr('Tous niveaux', 'All levels')}</option>
              <option value="Élite">{tr('Élite', 'Elite')}</option>
              <option value="Semi-professionnel">{tr('Semi-professionnel', 'Semi-pro')}</option>
              <option value="Amateur">{tr('Amateur', 'Amateur')}</option>
            </select>
            <select
              aria-label={tr('Filtrer par sport', 'Filter by sport')}
              value={sportFilter}
              onChange={(e) => setSportFilter(e.target.value)}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-800"
            >
              <option value="all">
                {tr(`Tous les sports (${athletes.length})`, `All sports (${athletes.length})`)}
              </option>
              {distinctSports.map((sp) => (
                <option key={sp} value={sp}>
                  {sp}
                </option>
              ))}
            </select>
          </div>

          <section className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filteredAthletes.map((ath) => {
              const { formulaName, mb } = calculateMB(ath);
              const dej = calculateDEJ(ath);
              const imc = calculateIMC(ath);
              const carbsMin = Math.round(ath.carbsRange[0] * ath.weightKg);
              const carbsMax = Math.round(ath.carbsRange[1] * ath.weightKg);
              const protMin = Math.round(ath.proteinRange[0] * ath.weightKg);
              const protMax = Math.round(ath.proteinRange[1] * ath.weightKg);
              const fatMin = Math.round(ath.fatRange[0] * ath.weightKg);
              const fatMax = Math.round(ath.fatRange[1] * ath.weightKg);

              const hasPhoto = Boolean(ath.imageUrl) && !failedImages[ath.id];

              return (
                <article
                  key={ath.id}
                  className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white"
                >
                  {hasPhoto ? (
                    <div className="aspect-[4/3] w-full bg-slate-100 overflow-hidden">
                      <img
                        src={ath.imageUrl}
                        alt={`${ath.name}, ${ath.sport}`}
                        referrerPolicy="no-referrer"
                        onError={() => setFailedImages((p) => ({ ...p, [ath.id]: true }))}
                        className="h-full w-full object-cover object-top"
                      />
                    </div>
                  ) : (
                    <div className="flex items-center gap-3 border-b border-slate-100 bg-slate-50 px-5 py-4">
                      <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-sky-100 text-sky-800 shrink-0">
                        <User className="h-5 w-5" aria-hidden="true" />
                      </div>
                      <div className="min-w-0">
                        <p className="truncate text-xs font-semibold text-sky-700">
                          {ath.ficheNumber ? `${tr('Fiche', 'Card')} #${ath.ficheNumber} · ` : ''}{ath.level} · {ath.sport}
                        </p>
                        <p className="truncate font-display text-base font-bold text-slate-900">
                          {ath.name}
                        </p>
                      </div>
                    </div>
                  )}

                  <div className="flex flex-1 flex-col justify-between p-5">
                    <div>
                      {hasPhoto && (
                        <>
                          <p className="text-xs font-medium text-sky-700">
                            {ath.ficheNumber ? `${tr('Fiche', 'Card')} #${ath.ficheNumber} · ` : ''}{ath.level} · {ath.sport} · {ath.age} {tr('ans', 'yrs')} ({ath.sex})
                          </p>
                          <h2 className="mt-1 font-display text-xl font-bold text-slate-900">
                            {ath.name}
                          </h2>
                        </>
                      )}
                      <p className="mt-1.5 text-xs text-slate-500">
                        {ath.frequency}
                        {ath.residence ? ` · ${ath.residence}` : ''}
                      </p>
                      <p className="mt-2 text-xs leading-relaxed text-slate-600">{ath.bio}</p>

                      {(ath.annualIncomeLabel || ath.profession) && (
                        <div className="mt-3 rounded-lg bg-slate-50 px-3 py-2 text-[11px] text-slate-700 space-y-0.5 tabular-nums">
                          {ath.profession && (
                            <p>
                              <span className="text-slate-500">{tr('Métier :', 'Job:')}</span>{' '}
                              <strong className="text-slate-900">{ath.profession}</strong>
                            </p>
                          )}
                          {ath.annualIncomeLabel && (
                            <p>
                              <span className="text-slate-500">{tr('Revenu (S31) :', 'Income (S31):')}</span>{' '}
                              <strong className="text-slate-900">{ath.annualIncomeLabel}</strong>
                              {ath.taxRatePct ? ` · ${tr('impôt', 'tax')} ~${ath.taxRatePct}%` : ''}
                            </p>
                          )}
                        </div>
                      )}

                      <div className="mt-3 grid grid-cols-2 gap-2 border-y border-slate-100 py-3 text-xs tabular-nums">
                        <div>
                          <span className="text-slate-500">{tr('Poids / Taille', 'Weight / Height')}</span>
                          <p className="font-mono font-semibold text-slate-900">
                            {ath.weightKg} kg · {ath.heightCm} cm
                          </p>
                        </div>
                        <div>
                          <span className="text-slate-500">{tr('Coefficient NAP', 'PAL Factor')}</span>
                          <p className="font-mono font-semibold text-slate-900">
                            {ath.nap.toFixed(2)}
                          </p>
                        </div>
                        <div>
                          <span className="text-slate-500">{tr('MB', 'BMR')} ({formulaName.split(' ')[0]})</span>
                          <p className="font-mono font-semibold text-slate-900">
                            {maskEnergyTotals ? tr('Masqué (mission)', 'Hidden (mission)') : `${mb} ${tr('kcal/j', 'kcal/d')}`}
                          </p>
                        </div>
                        <div>
                          <span className="text-slate-500">{tr('DEJ estimée', 'Estimated TDEE')}</span>
                          <p className="font-mono font-semibold text-sky-700">
                            {maskEnergyTotals ? tr('Masqué (mission)', 'Hidden (mission)') : `${dej} ${tr('kcal/j', 'kcal/d')}`}
                          </p>
                        </div>
                      </div>

                      <div className="mt-2.5 flex items-center justify-between text-xs">
                        <span className="inline-flex items-center gap-1.5 text-slate-600">
                          <Scale className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                          {tr('IMC indicatif', 'Indicative BMI')}
                        </span>
                        <span className="font-mono font-semibold text-slate-900 tabular-nums">
                          {maskEnergyTotals ? tr('Masqué', 'Hidden') : `${imc} kg/m²`}
                        </span>
                      </div>

                      <div className="mt-3 space-y-1 rounded-xl bg-slate-50 p-3 text-xs tabular-nums">
                        <p className="font-semibold text-slate-800 inline-flex items-center gap-1.5">
                          <Utensils className="h-3.5 w-3.5 text-emerald-700" aria-hidden="true" />
                          {tr('Cibles macronutriments / jour', 'Daily macronutrient targets')}
                        </p>
                        <div className="flex justify-between text-slate-600">
                          <span>{tr('Glucides', 'Carbs')} ({ath.carbsRange[0]}–{ath.carbsRange[1]} g/kg)</span>
                          <span className="font-mono font-medium text-slate-900">
                            {maskEnergyTotals ? tr('Masqué', 'Hidden') : `${carbsMin}–${carbsMax} g`}
                          </span>
                        </div>
                        <div className="flex justify-between text-slate-600">
                          <span>{tr('Protéines', 'Protein')} ({ath.proteinRange[0]}–{ath.proteinRange[1]} g/kg)</span>
                          <span className="font-mono font-medium text-slate-900">
                            {maskEnergyTotals ? tr('Masqué', 'Hidden') : `${protMin}–${protMax} g`}
                          </span>
                        </div>
                        <div className="flex justify-between text-slate-600">
                          <span>{tr('Lipides', 'Fats')} ({ath.fatRange[0]}–{ath.fatRange[1]} g/kg)</span>
                          <span className="font-mono font-medium text-slate-900">
                            {maskEnergyTotals ? tr('Masqué', 'Hidden') : `${fatMin}–${fatMax} g`}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Dedicated Dietary Regime Line/Block */}
                    <div className="mt-3 border-t border-slate-100 pt-3 text-xs space-y-1">
                      <p className="font-semibold text-slate-900">
                        {tr('Régime alimentaire :', 'Dietary regime:')} {ath.dietaryRegime}
                      </p>
                      <p className="text-[11px] font-medium text-sky-800">
                        {ath.regimeCategory ?? ath.regimeReason}
                      </p>
                      <p className="text-slate-600 leading-relaxed">{ath.regimeWatchout}</p>
                    </div>
                  </div>
                </article>
              );
            })}
          </section>
        </>
      )}

      {/* TAB 2: PANORAMA DES 22 REGIMES */}
      {effectiveTab === 'panorama' && (
        <div className="mt-6 space-y-8">
          <section className="space-y-4">
            <div>
              <p className="font-mono text-xs font-semibold text-sky-700">
                {tr(
                  `Partie 1 · Relève de l’ALIMENTATION (${choiceRegimes.length} régimes)`,
                  `Part 1 · Belongs to DIET (${choiceRegimes.length} regimes)`
                )}
              </p>
              <h2 className="mt-1 font-display text-xl font-bold text-slate-900">
                {tr(
                  'Régimes qui relèvent d’un CHOIX (éthique, religieux, culturel ou performance)',
                  'Diets based on CHOICE (ethical, religious, cultural, or performance)'
                )}
              </h2>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {choiceRegimes.map((reg) => (
                <article
                  key={reg.id}
                  className="rounded-2xl border border-slate-200 bg-white p-5 space-y-2 text-xs"
                >
                  <div className="flex items-baseline justify-between gap-2 border-b border-slate-100 pb-2">
                    <h3 className="font-display text-base font-bold text-slate-900">
                      {lang === 'en' ? reg.englishName : reg.name}
                    </h3>
                    <span className="font-mono text-[11px] text-slate-500">
                      {lang === 'en' ? reg.name : reg.englishName}
                    </span>
                  </div>
                  {reg.athletesConcerned.length > 0 && (
                    <p className="font-semibold text-sky-800">
                      {tr('Athlète concerné(e) :', 'Athlete(s) concerned:')} {reg.athletesConcerned.join(', ')}
                    </p>
                  )}
                  <p className="text-slate-600">
                    <strong className="text-slate-800">{tr('Origine :', 'Origin:')}</strong> {reg.origin}
                  </p>
                  <p className="text-slate-600">
                    <strong className="text-red-800">{tr('Aliments exclus :', 'Excluded foods:')}</strong> {reg.excluded}
                  </p>
                  <p className="text-slate-600">
                    <strong className="text-emerald-800">{tr('Aliments consommés :', 'Allowed foods:')}</strong> {reg.allowed}
                  </p>
                  <p className="rounded-lg bg-slate-50 p-2.5 text-slate-700">
                    <strong className="text-slate-900">{tr('Point clé sportif :', 'Sports key point:')}</strong> {reg.keyPoint}
                  </p>
                </article>
              ))}
            </div>
          </section>

          <section className="space-y-4">
            <div>
              <p className="font-mono text-xs font-semibold text-amber-800">
                {tr(
                  `Partie 2 · Relève de la NUTRITION (${bioRegimes.length} régimes)`,
                  `Part 2 · Belongs to NUTRITION (${bioRegimes.length} regimes)`
                )}
              </p>
              <h2 className="mt-1 font-display text-xl font-bold text-slate-900">
                {tr(
                  'Régimes qui relèvent d’une CONTRAINTE BIOLOGIQUE (médicale, génétique ou allergie)',
                  'Diets caused by a BIOLOGICAL CONSTRAINT (medical, genetic, or allergy)'
                )}
              </h2>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {bioRegimes.map((reg) => (
                <article
                  key={reg.id}
                  className="rounded-2xl border border-slate-200 bg-white p-5 space-y-2 text-xs"
                >
                  <div className="flex items-baseline justify-between gap-2 border-b border-slate-100 pb-2">
                    <h3 className="font-display text-base font-bold text-slate-900">
                      {lang === 'en' ? reg.englishName : reg.name}
                    </h3>
                    <span className="font-mono text-[11px] text-slate-500">
                      {lang === 'en' ? reg.name : reg.englishName}
                    </span>
                  </div>
                  {reg.athletesConcerned.length > 0 && (
                    <p className="font-semibold text-amber-800">
                      {tr('Athlète concerné(e) :', 'Athlete(s) concerned:')} {reg.athletesConcerned.join(', ')}
                    </p>
                  )}
                  <p className="text-slate-600">
                    <strong className="text-slate-800">{tr('Origine :', 'Origin:')}</strong> {reg.origin}
                  </p>
                  <p className="text-slate-600">
                    <strong className="text-red-800">{tr('Aliments exclus / surveillés :', 'Excluded / monitored foods:')}</strong> {reg.excluded}
                  </p>
                  <p className="text-slate-600">
                    <strong className="text-emerald-800">{tr('Aliments autorisés :', 'Allowed foods:')}</strong> {reg.allowed}
                  </p>
                  <p className="rounded-lg bg-slate-50 p-2.5 text-slate-700">
                    <strong className="text-slate-900">{tr('Point clé sportif :', 'Sports key point:')}</strong> {reg.keyPoint}
                  </p>
                </article>
              ))}
            </div>
          </section>
        </div>
      )}

      <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-6">
        <h2 className="font-display text-lg font-semibold text-slate-900 inline-flex items-center gap-2">
          <Calculator className="h-4 w-4 text-sky-700" aria-hidden="true" />
          {tr('Aide-mémoire des formules du cours', 'Course Formula Reference')}
        </h2>
        <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3 text-xs">
          <div className="rounded-xl bg-slate-50 p-4">
            <p className="font-semibold text-slate-900">
              {tr('Formule de Schofield (10–18 ans)', 'Schofield Formula (ages 10–18)')}
            </p>
            <p className="mt-2 font-mono text-slate-700">
              {tr('Garçon : MB = 17,5 × Poids(kg) + 651', 'Boy: BMR = 17.5 × Weight(kg) + 651')}
            </p>
            <p className="mt-1 font-mono text-slate-700">
              {tr('Fille : MB = 12,2 × Poids(kg) + 746', 'Girl: BMR = 12.2 × Weight(kg) + 746')}
            </p>
          </div>
          <div className="rounded-xl bg-slate-50 p-4">
            <p className="font-semibold text-slate-900">
              {tr('Formule de Mifflin-St Jeor (Adulte)', 'Mifflin-St Jeor Formula (Adult)')}
            </p>
            <p className="mt-2 font-mono text-slate-700">
              {tr('Homme : 10×P + 6,25×T(cm) − 5×Âge + 5', 'Male: 10×W + 6.25×H(cm) − 5×Age + 5')}
            </p>
            <p className="mt-1 font-mono text-slate-700">
              {tr('Femme : 10×P + 6,25×T(cm) − 5×Âge − 161', 'Female: 10×W + 6.25×H(cm) − 5×Age − 161')}
            </p>
          </div>
          <div className="rounded-xl bg-slate-50 p-4">
            <p className="font-semibold text-slate-900">
              {tr('DEJ & Valeurs énergétiques', 'TDEE & Energy Values')}
            </p>
            <p className="mt-2 font-mono text-slate-700">{tr('DEJ = MB × NAP', 'TDEE = BMR × PAL')}</p>
            <p className="mt-1 font-mono text-slate-700">
              {tr('Glucides 4 kcal/g · Prot. 4 · Lip. 9', 'Carbs 4 kcal/g · Prot. 4 · Fats 9')}
            </p>
          </div>
        </div>
      </section>
    </main>
  );
};
