import { CompetencyId, ThematicModuleId } from '../types/game';
import { UnitLessonCard } from './units';

export interface ThematicModuleDefinition {
  id: ThematicModuleId;
  number: number;
  title: string;
  shortSubtitle: string;
  statusNote: string;
  competencyTag: string;
  competencyIds: CompetencyId[];
  lessons: UnitLessonCard[];
}

export const THEMATIC_MODULES: ThematicModuleDefinition[] = [
  {
    id: 'mod_sommeil_recup',
    number: 2,
    title: 'Sommeil & Récupération active',
    shortSubtitle:
      'Sommeil de 8 à 10h, impact des écrans, activité douce post-effort, jours de repos et affûtage.',
    statusNote: '5 exercices interactifs séquentiels · Valide la compétence C1',
    competencyTag: 'C1 · Sommeil & Récupération',
    competencyIds: ['C1'],
    lessons: [
      {
        title: 'Sommeil (8–10h) & coupure des écrans',
        summary: 'Réparation musculaire, régulation hormonale et mémorisation motrice',
        highlights: [
          'Entre 13 et 14 ans, 8 à 10 heures de sommeil par nuit soutiennent la croissance, la réparation des fibres et la mémorisation des gestes sportifs.',
          'La lumière bleue et les notifications avant le coucher retardent l’endormissement et alourdissent la Fatigue cumulée.'
        ]
      },
      {
        title: 'Récupération active, repos & affûtage',
        summary: 'Stimuler la circulation sans recréer de casse musculaire',
        highlights: [
          'Après un match ou une séance intense, une activité douce (marche, vélo léger, étirements) accélère le retour veineux.',
          'Le jour de repos et la semaine d’affûtage (baisse du volume avant le jour J) permettent de faire chuter la fatigue tout en gardant les acquis.'
        ]
      }
    ]
  },
  {
    id: 'mod_mental',
    number: 3,
    title: 'Santé Mentale',
    shortSubtitle:
      'Régulation du stress pré-compétition, routines d’attention et exposition aux réseaux sociaux.',
    statusNote: '5 exercices interactifs séquentiels · Valide la compétence C1',
    competencyTag: 'C1 · Santé Mentale & Pression',
    competencyIds: ['C1'],
    lessons: [
      {
        title: 'Dompter le stress pré-compétition',
        summary: 'Ni sous-activé, ni crispé : la zone optimale d’activation',
        highlights: [
          'Un niveau modéré d’activation prépare la réactivité et la concentration ; trop de pression provoque crispation et perte de lucidité.',
          'La respiration contrôlée et la focalisation sur le geste permettent de ramener le stress dans la zone efficace.'
        ]
      },
      {
        title: 'Réseaux sociaux & charge mentale',
        summary: 'Visibilité sportive vs comparaisons et commentaires permanents',
        highlights: [
          'Les réseaux peuvent soutenir un athlète (sponsors, communauté) mais amplifient la comparaison sociale et la fatigue nerveuse.',
          'Instaurer des plages hors ligne le soir protège l’estime de soi et la qualité du sommeil.'
        ]
      }
    ]
  },
  {
    id: 'mod_finance',
    number: 4,
    title: 'Écosystème financier et social',
    shortSubtitle:
      'Pyramide des revenus (sport, niveau, genre), impôt simplifié S31, budget et double projet.',
    statusNote: '5 exercices interactifs séquentiels · Valide C1 & C6',
    competencyTag: 'C1 & C6 · Écosystème sportif',
    competencyIds: ['C1', 'C6'],
    lessons: [
      {
        title: 'Pyramide des revenus & réalité des 20 fiches',
        summary: 'À volume égal, des écarts majeurs selon la discipline et le genre',
        highlights: [
          'Seule une minorité Élite très médiatisée perçoit des millions ; la majorité des semi-pros (Fiches 9 à 15) complètent leurs revenus par un emploi.',
          'Sur nos paires Fiches 1–2, 3–4 et 5–6, l’écart salarial hommes/femmes reste considérable à charge horaire identique.'
        ]
      },
      {
        title: 'Impôt S31, budget sportif & reconversion',
        summary: 'Calculer le revenu net réel et financer sa pratique durablement',
        highlights: [
          'Le salaire brut subit l’impôt (≈ 45 % en France, ≈ 48 % au Canada) : un budget sérieux raisonne toujours sur le revenu net disponible.',
          'Épargner et mener un double projet (études ou emploi) sécurisent l’après-carrière en cas de blessure ou de retraite sportive.'
        ]
      }
    ]
  }
];
