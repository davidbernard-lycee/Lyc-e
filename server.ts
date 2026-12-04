import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import express from 'express';
import type { Request, Response, NextFunction } from 'express';

const PORT = Number(process.env.PORT) || 3000;
const DATA_DIR = path.resolve(process.cwd(), 'data');
const PHOTOS_DIR = path.join(DATA_DIR, 'athlete-photos');
const RESULTS_FILE = path.join(DATA_DIR, 'results.json');
const CONFIG_FILE = path.join(DATA_DIR, 'class-config.json');
const ATHLETES_FILE = path.join(DATA_DIR, 'athletes.json');
const ROSTERS_FILE = path.join(DATA_DIR, 'rosters.json');
const PROGRESS_FILE = path.join(DATA_DIR, 'progress.json');
const AUTH_FILE = path.join(DATA_DIR, 'teacher-auth.json');

for (const dir of [DATA_DIR, PHOTOS_DIR]) {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
}

type UnitId = 'unit1' | 'unit2' | 'unit3' | 'unit4' | 'unit5';
type ThematicModuleId = 'mod_sommeil_recup' | 'mod_mental' | 'mod_finance';
type ModuleProgressId = UnitId | ThematicModuleId;
type CurriculumGateId = UnitId | ThematicModuleId | 'escape' | 'project';
type CompetencyId = 'C1' | 'C2' | 'C3' | 'C4' | 'C5' | 'C6';
type CompetencyLevel = 'non_evalue' | 'en_cours' | 'maitrise' | 'depasse';

interface StoredCadenasDetail {
  cadenasId: number;
  title: string;
  errors: number;
  unlocked: boolean;
}

interface StudentResultRecord {
  id: string;
  studentName: string;
  studentEmail?: string;
  studentClass: string;
  parcoursId: 'A' | 'B' | 'C';
  athleteName: string;
  unlockedCount: number;
  totalCadenas: number;
  errorsCount: number;
  elapsedSec: number;
  penaltySec: number;
  officialSec: number;
  teacherScore20: number;
  cadenasDetails: StoredCadenasDetail[];
  submittedAt: string;
}

interface StoredClassConfig {
  activeCadenasIds: number[];
  parcoursAssignment: 'auto' | 'A' | 'B' | 'C' | 'choice';
  penaltyCooldownSec: number;
  penaltyTimeSec: number;
  showScoreToStudent: boolean;
  classes: string[];
  unlockedGates: CurriculumGateId[];
  allowGuestMode: boolean;
  teacherEmails: string[];
  heroImageUrl?: string;
  showAthleteProfilesToStudents: boolean;
  showAthleteEnergyToStudents: boolean;
}

interface StoredAthleteProfile {
  id: string;
  ficheNumber?: number;
  name: string;
  age: number;
  sex: 'M' | 'F';
  level: 'Amateur' | 'Semi-professionnel' | 'Élite';
  sport: string;
  frequency: string;
  weightKg: number;
  heightCm: number;
  nap: number;
  country?: string;
  residence?: string;
  profession?: string;
  annualIncomeLabel?: string;
  taxRatePct?: number;
  trainingFocus?: string;
  regimeCategory?: 'Choix (Alimentation)' | 'Contrainte biologique (Nutrition)' | 'Équilibre sportif';
  dietaryRegime: string;
  regimeReason: string;
  regimeWatchout: string;
  carbsRange: [number, number];
  proteinRange: [number, number];
  fatRange: [number, number];
  imageUrl: string;
  bio: string;
}

interface ClassroomRoster {
  courseId: string;
  courseName: string;
  section?: string;
  syncedAt: string;
  students: { name: string; email: string }[];
}

interface StudentProgressRecord {
  studentKey: string;
  studentEmail?: string;
  studentName: string;
  studentClass: string;
  assignedAthleteId?: string;
  units: Partial<
    Record<
      ModuleProgressId,
      {
        unitId: ModuleProgressId;
        completedQuestions: number;
        totalQuestions: number;
        correctFirstTry: number;
        scorePct: number;
        completed: boolean;
        completedExerciseIds?: string[];
        updatedAt: string;
      }
    >
  >;
  athleteSheet?: {
    age?: string;
    heightCm?: string;
    weightKg?: string;
    sport: string;
    level: string;
    weeklyHours: string;
    sleepHours: string;
    mainLever: string;
    dietaryNote: string;
    goal?: string;
    submittedAt: string;
  };
  capstoneProject?: {
    athleteId: string;
    athleteName: string;
    perfDiagnosis: string;
    budgetTaxCalc: string;
    regimeAnalysis: string;
    energyMacrosPlan: string;
    competitionMenu: string;
    submittedAt: string;
  };
  competencies: Partial<
    Record<
      CompetencyId,
      {
        level: CompetencyLevel;
        teacherComment: string;
        validatedAt?: string;
        autoSuggested?: CompetencyLevel;
      }
    >
  >;
  updatedAt: string;
}

interface StoredAuthRecord {
  salt: string;
  hash: string;
}

const VALID_GATES: CurriculumGateId[] = [
  'unit1',
  'unit2',
  'unit3',
  'unit4',
  'unit5',
  'mod_sommeil_recup',
  'mod_mental',
  'mod_finance',
  'escape',
  'project'
];
const VALID_MODULES: ModuleProgressId[] = [
  'unit1',
  'unit2',
  'unit3',
  'unit4',
  'unit5',
  'mod_sommeil_recup',
  'mod_mental',
  'mod_finance'
];
const VALID_COMPETENCIES: CompetencyId[] = ['C1', 'C2', 'C3', 'C4', 'C5', 'C6'];
const VALID_COMP_LEVELS: CompetencyLevel[] = ['non_evalue', 'en_cours', 'maitrise', 'depasse'];

const DEFAULT_CLASS_CONFIG: StoredClassConfig = {
  activeCadenasIds: [1, 2, 3, 4, 5],
  parcoursAssignment: 'auto',
  penaltyCooldownSec: 15,
  penaltyTimeSec: 30,
  showScoreToStudent: false,
  classes: ['4e A', '4e B', '4e C', '4e D'],
  unlockedGates: [
    'unit1',
    'unit2',
    'unit3',
    'unit4',
    'unit5',
    'escape'
  ],
  allowGuestMode: true,
  teacherEmails: ['david.bernard@lycee.ca'],
  heroImageUrl: '',
  showAthleteProfilesToStudents: false,
  showAthleteEnergyToStudents: false
};

const DEFAULT_ATHLETES_SEED: StoredAthleteProfile[] = [
  {
    id: 'theo-vidal',
    ficheNumber: 1,
    name: 'Théo Vidal',
    age: 22,
    sex: 'M',
    level: 'Élite',
    sport: 'Natation (4 nages / papillon)',
    frequency: '24 à 28 h/sem. · 9–10 séances (55–65 km)',
    weightKg: 83,
    heightCm: 191,
    nap: 2.1,
    country: 'France',
    residence: 'Clermont-Ferrand / Arizona (États-Unis)',
    annualIncomeLabel: '≈ 960 000 € / an',
    taxRatePct: 45,
    trainingFocus: 'Endurance & volume : capacité aérobie au cœur de la préparation.',
    regimeCategory: 'Équilibre sportif',
    dietaryRegime: 'Standard équilibré (haute densité énergétique)',
    regimeReason: 'Équilibre sportif',
    regimeWatchout: 'Fractionner les apports glucidiques sur 4 à 5 prises pour couvrir les 2 séances quotidiennes.',
    carbsRange: [6.0, 9.0],
    proteinRange: [1.4, 1.8],
    fatRange: [1.0, 1.2],
    imageUrl: '/src/assets/images/athlete_swimmer_pro_1795455074411.jpg',
    bio: 'Spécialiste 4 nages, champion du monde et olympique formé aux États-Unis, résident fiscal français.'
  },
  {
    id: 'maude-tremblay',
    ficheNumber: 2,
    name: 'Maude Tremblay',
    age: 19,
    sex: 'F',
    level: 'Élite',
    sport: 'Natation (demi-fond / fond)',
    frequency: '24 à 28 h/sem. · 9–10 séances (55–65 km)',
    weightKg: 65,
    heightCm: 178,
    nap: 2.1,
    country: 'Canada',
    residence: 'Toronto / Californie (États-Unis)',
    annualIncomeLabel: '≈ 810 000 $ US / an',
    taxRatePct: 48,
    trainingFocus: 'Endurance & volume : même volume que la Fiche 1 pour comparer les revenus.',
    regimeCategory: 'Équilibre sportif',
    dietaryRegime: 'Standard équilibré (vigilance fer)',
    regimeReason: 'Équilibre sportif',
    regimeWatchout: 'Surveiller le fer et l’hydratation entre les deux séances quotidiennes en bassin.',
    carbsRange: [6.0, 9.0],
    proteinRange: [1.4, 1.8],
    fatRange: [1.0, 1.2],
    imageUrl: '/src/assets/images/athlete_maya_1795218267557.jpg',
    bio: 'Nageuse canadienne championne du monde et olympique sur 400m–1500m nage libre.'
  },
  {
    id: 'yannick-osei',
    ficheNumber: 3,
    name: 'Yannick Osei',
    age: 26,
    sex: 'M',
    level: 'Élite',
    sport: 'Football (attaquant)',
    frequency: '12 à 14 h terrain/sem. + matchs',
    weightKg: 73,
    heightCm: 178,
    nap: 1.9,
    country: 'France',
    residence: 'Bondy / Métropole européenne',
    annualIncomeLabel: '≈ 45 500 000 € / an',
    taxRatePct: 45,
    trainingFocus: 'Vitesse & explosivité : accélérations et efforts courts répétés.',
    regimeCategory: 'Équilibre sportif',
    dietaryRegime: 'Standard équilibré (timing match)',
    regimeReason: 'Équilibre sportif',
    regimeWatchout: 'Éviter les repas riches en graisses dans les 3h précédant le coup d’envoi pour préserver la vitesse.',
    carbsRange: [6.0, 8.0],
    proteinRange: [1.4, 1.8],
    fatRange: [1.0, 1.2],
    imageUrl: '/src/assets/images/athlete_leo_1795218267516.jpg',
    bio: 'Attaquant international évoluant dans un grand club européen, forte exposition médiatique.'
  },
  {
    id: 'lea-duchemin',
    ficheNumber: 4,
    name: 'Léa Duchemin',
    age: 25,
    sex: 'F',
    level: 'Élite',
    sport: 'Football (attaquante)',
    frequency: '12 à 14 h terrain/sem. + matchs',
    weightKg: 60,
    heightCm: 168,
    nap: 1.9,
    country: 'Canada',
    residence: 'Montréal / Club européen D1 féminine',
    annualIncomeLabel: '≈ 1 120 000 € / an',
    taxRatePct: 48,
    trainingFocus: 'Vitesse & explosivité : volume identique à la Fiche 3 (écart salarial ~2,5 %).',
    regimeCategory: 'Contrainte biologique (Nutrition)',
    dietaryRegime: 'Intolérance au lactose',
    regimeReason: 'Contrainte biologique (manque de lactase)',
    regimeWatchout: 'Exclure lait, crème et fromages frais ; privilégier fromages affinés, amandes et boissons végétales enrichies en calcium.',
    carbsRange: [6.0, 8.0],
    proteinRange: [1.4, 1.8],
    fatRange: [1.0, 1.2],
    imageUrl: '/src/assets/images/athlete_soccer_pro_1795455073983.jpg',
    bio: 'Attaquante internationale québécoise prétendante au Ballon d’Or féminin.'
  },
  {
    id: 'malick-diarra',
    ficheNumber: 5,
    name: 'Malick Diarra',
    age: 20,
    sex: 'M',
    level: 'Élite',
    sport: 'Basketball (pivot / ailier-fort)',
    frequency: '5–6 séances parquet + 4 muscu/sem.',
    weightKg: 104,
    heightCm: 221,
    nap: 2.0,
    country: 'France / États-Unis',
    residence: 'Le Chesnay / Franchise majeure NBA',
    annualIncomeLabel: '≈ 19 500 000 $ US / an',
    taxRatePct: 45,
    trainingFocus: 'Force & puissance : gabarit hors-norme (2,21 m), masse musculaire et mobilité.',
    regimeCategory: 'Choix (Alimentation)',
    dietaryRegime: 'Halal',
    regimeReason: 'Choix religieux / culturel',
    regimeWatchout: 'Exclure porc, alcool et viande non rituelle ; vérifier la gélatine (souvent porcine) dans les barres de récupération.',
    carbsRange: [5.0, 7.0],
    proteinRange: [1.4, 1.8],
    fatRange: [1.0, 1.2],
    imageUrl: '/src/assets/images/athlete_leo_1795218267516.jpg',
    bio: 'Pivot français au gabarit exceptionnel sélectionné dès sa première saison professionnelle en Amérique du Nord.'
  },
  {
    id: 'ines-kouassi',
    ficheNumber: 6,
    name: 'Inès Kouassi',
    age: 24,
    sex: 'F',
    level: 'Élite',
    sport: 'Basketball (ailière / pivot)',
    frequency: '5–6 séances parquet + 4 muscu + saison été',
    weightKg: 80,
    heightCm: 193,
    nap: 1.95,
    country: 'Canada / États-Unis',
    residence: 'Montréal / Ligue nord-américaine',
    annualIncomeLabel: '≈ 940 000 $ US / an',
    taxRatePct: 45,
    trainingFocus: 'Force, puissance & agilité, avec enchaînement de deux saisons/an.',
    regimeCategory: 'Choix (Alimentation)',
    dietaryRegime: 'Pescétarien',
    regimeReason: 'Choix personnel (sans viande terrestre)',
    regimeWatchout: 'Bon apport en oméga-3 via les poissons ; veiller à couvrir les besoins protéiques élevés avec poisson, œufs et légumineuses.',
    carbsRange: [5.0, 7.0],
    proteinRange: [1.4, 1.8],
    fatRange: [1.0, 1.2],
    imageUrl: '/src/assets/images/athlete_maya_1795218267557.jpg',
    bio: 'All-Star canadienne en ligue féminine nord-américaine, complète sa saison à l’étranger l’été.'
  },
  {
    id: 'mathis-gagnon',
    ficheNumber: 7,
    name: 'Mathis Gagnon',
    age: 27,
    sex: 'M',
    level: 'Élite',
    sport: 'Hockey sur glace (centre)',
    frequency: '5–6 séances glace + 4 muscu + matchs',
    weightKg: 90,
    heightCm: 185,
    nap: 2.0,
    country: 'Canada',
    residence: 'Red Deer / Franchise canadienne NHL',
    annualIncomeLabel: '≈ 18 300 000 $ CA / an',
    taxRatePct: 48,
    trainingFocus: 'Force & puissance associées à des sprints répétés sur glace (shifts 30–90 s).',
    regimeCategory: 'Équilibre sportif',
    dietaryRegime: 'Standard équilibré (haute récupération glycogène)',
    regimeReason: 'Équilibre sportif',
    regimeWatchout: 'Forte dépense liée aux impacts et déplacements fréquents : hydratation + électrolytes et glucides rapides après les matchs.',
    carbsRange: [5.0, 8.0],
    proteinRange: [1.6, 2.0],
    fatRange: [1.0, 1.2],
    imageUrl: '/src/assets/images/athlete_hockey_pro_1795455075102.jpg',
    bio: 'Centre offensif All-Star en ligue majeure nord-américaine, meilleur pointeur de sa franchise.'
  },
  {
    id: 'kiptoo-bett',
    ficheNumber: 8,
    name: 'Kiptoo Bett',
    age: 25,
    sex: 'M',
    level: 'Élite',
    sport: 'Athlétisme (marathon)',
    frequency: '180–210 km/sem. · 11–13 séances',
    weightKg: 56,
    heightCm: 170,
    nap: 2.2,
    country: 'France (franco-kényan)',
    residence: 'Eldoret, vallée du Rift (altitude 2 100 m)',
    annualIncomeLabel: '≈ 660 000 € / an (variable)',
    taxRatePct: 45,
    trainingFocus: 'Endurance & très haut kilométrage en camp d’altitude.',
    regimeCategory: 'Équilibre sportif',
    dietaryRegime: 'Standard équilibré (très riche en glucides)',
    regimeReason: 'Équilibre sportif',
    regimeWatchout: 'En altitude et à 200 km/semaine, la recharge en glycogène et le fer pour le transport d’oxygène sont critiques.',
    carbsRange: [6.0, 9.0],
    proteinRange: [1.4, 1.7],
    fatRange: [1.0, 1.2],
    imageUrl: '/src/assets/images/athlete_runner_pro_1795455075038.jpg',
    bio: 'Marathonien franco-kényan vainqueur de marathons majeurs sous les 2h03.'
  },
  {
    id: 'etienne-roy',
    ficheNumber: 9,
    name: 'Étienne Roy',
    age: 22,
    sex: 'M',
    level: 'Semi-professionnel',
    sport: 'Basketball (G League)',
    frequency: '5–6 séances/sem. + muscu + bus',
    weightKg: 92,
    heightCm: 198,
    nap: 1.85,
    country: 'Canada / États-Unis',
    residence: 'Gatineau / Ville moyenne US (G League)',
    annualIncomeLabel: '≈ 74 000 $ US / an (budget surveillé)',
    taxRatePct: 45,
    trainingFocus: 'Force & explosivité avec longs déplacements en bus entre les matchs.',
    regimeCategory: 'Équilibre sportif',
    dietaryRegime: 'Standard équilibré (budget déplacement)',
    regimeReason: 'Équilibre sportif',
    regimeWatchout: 'Prévoir des collations saines (fruits, noix, sandwichs maison) pour éviter la restauration rapide sur la route.',
    carbsRange: [5.0, 7.0],
    proteinRange: [1.4, 1.8],
    fatRange: [1.0, 1.2],
    imageUrl: '/src/assets/images/athlete_leo_1795218267516.jpg',
    bio: 'Meneur/arrière québécois en ligue de développement NBA, contrat « two-way » occasionnel.'
  },
  {
    id: 'camille-fontaine',
    ficheNumber: 10,
    name: 'Camille Fontaine',
    age: 23,
    sex: 'F',
    level: 'Semi-professionnel',
    sport: 'Basketball (2e division féminine)',
    frequency: '5 séances/sem. en soirée + matchs',
    weightKg: 72,
    heightCm: 185,
    nap: 1.8,
    country: 'France',
    residence: 'Nantes / Ville moyenne française',
    profession: 'Vendeuse en magasin de sport (temps partiel)',
    annualIncomeLabel: '≈ 40 000 € / an (double projet)',
    taxRatePct: 45,
    trainingFocus: 'Force & agilité autour d’un emploi salarié à temps partiel.',
    regimeCategory: 'Choix (Alimentation)',
    dietaryRegime: 'Végétarien',
    regimeReason: 'Choix personnel (éthique / environnement)',
    regimeWatchout: 'Exclure viande et poisson ; combiner céréales + légumineuses (+ œufs/laitages) et surveiller fer & vitamine B12.',
    carbsRange: [5.0, 7.0],
    proteinRange: [1.4, 1.8],
    fatRange: [1.0, 1.2],
    imageUrl: '/src/assets/images/athlete_maya_1795218267557.jpg',
    bio: 'Ailière titulaire en 2e division féminine qui complète ses revenus sportifs par un emploi salarié.'
  },
  {
    id: 'karim-benali',
    ficheNumber: 11,
    name: 'Karim Benali',
    age: 24,
    sex: 'M',
    level: 'Semi-professionnel',
    sport: 'Football (Ligue 2)',
    frequency: '10–12 h terrain/sem. + matchs',
    weightKg: 75,
    heightCm: 180,
    nap: 1.8,
    country: 'France',
    residence: 'Marseille / Club de Ligue 2',
    annualIncomeLabel: '≈ 113 000 € / an',
    taxRatePct: 45,
    trainingFocus: 'Vitesse & explosivité, avec moins d’encadrement médical qu’en D1.',
    regimeCategory: 'Choix (Alimentation)',
    dietaryRegime: 'Flexitarien (sans porc)',
    regimeReason: 'Choix familial et personnel',
    regimeWatchout: 'Maintenir une bonne autonomie alimentaire pour éviter les aliments ultra-transformés hors du centre.',
    carbsRange: [6.0, 8.0],
    proteinRange: [1.4, 1.8],
    fatRange: [1.0, 1.2],
    imageUrl: '/src/assets/images/athlete_leo_1795218267516.jpg',
    bio: 'Milieu de terrain régulier en Ligue 2 visant la montée en première division.'
  },
  {
    id: 'amelie-girard',
    ficheNumber: 12,
    name: 'Amélie Girard',
    age: 24,
    sex: 'F',
    level: 'Semi-professionnel',
    sport: 'Football / Soccer (ligue semi-pro)',
    frequency: '8–10 h terrain/sem. + matchs',
    weightKg: 58,
    heightCm: 166,
    nap: 1.75,
    country: 'Canada',
    residence: 'Québec / Ligue canadienne semi-pro',
    profession: 'Monitrice sportive (temps partiel)',
    annualIncomeLabel: '≈ 50 000 $ CA / an',
    taxRatePct: 48,
    trainingFocus: 'Vitesse & endurance intermittente autour d’un emploi.',
    regimeCategory: 'Contrainte biologique (Nutrition)',
    dietaryRegime: 'Maladie cœliaque (sans gluten)',
    regimeReason: 'Contrainte biologique (maladie auto-immune)',
    regimeWatchout: 'Éliminer blé, orge, seigle et traces cachées ; utiliser riz, maïs, quinoa, sarrasin et vérifier chaque étiquette.',
    carbsRange: [6.0, 8.0],
    proteinRange: [1.4, 1.8],
    fatRange: [1.0, 1.2],
    imageUrl: '/src/assets/images/athlete_soccer_pro_1795455073983.jpg',
    bio: 'Milieu offensive québécoise en ligue semi-professionnelle visant l’équipe nationale.'
  },
  {
    id: 'felix-lambert',
    ficheNumber: 13,
    name: 'Félix Lambert',
    age: 23,
    sex: 'M',
    level: 'Semi-professionnel',
    sport: 'Hockey sur glace (AHL / ECHL)',
    frequency: '5–6 séances glace/sem. + déplacements bus',
    weightKg: 88,
    heightCm: 186,
    nap: 1.85,
    country: 'France (résident Canada)',
    residence: 'Grenoble / Club affilié NHL au Canada',
    annualIncomeLabel: '≈ 98 000 $ CA / an',
    taxRatePct: 48,
    trainingFocus: 'Force & puissance sur glace, nombreux déplacements en bus.',
    regimeCategory: 'Équilibre sportif',
    dietaryRegime: 'Standard équilibré',
    regimeReason: 'Équilibre sportif',
    regimeWatchout: 'Gérer la fatigue des voyages en bus et assurer un apport suffisant en protéines et hydratation.',
    carbsRange: [5.0, 8.0],
    proteinRange: [1.6, 2.0],
    fatRange: [1.0, 1.2],
    imageUrl: '/src/assets/images/athlete_hockey_pro_1795455075102.jpg',
    bio: 'Défenseur français évoluant en ligue mineure nord-américaine avec rappels ponctuels.'
  },
  {
    id: 'ophelie-marchand',
    ficheNumber: 14,
    name: 'Ophélie Marchand',
    age: 25,
    sex: 'F',
    level: 'Semi-professionnel',
    sport: 'Hockey sur glace (ligue pro féminine)',
    frequency: '5 séances glace/sem. + musculation',
    weightKg: 66,
    heightCm: 170,
    nap: 1.8,
    country: 'Canada',
    residence: 'Trois-Rivières / Ville nord-américaine',
    profession: 'Coaching & emploi saisonnier hors-saison',
    annualIncomeLabel: '≈ 75 000 $ CA / an',
    taxRatePct: 48,
    trainingFocus: 'Force & puissance sur glace en ligue féminine en structuration.',
    regimeCategory: 'Choix (Alimentation)',
    dietaryRegime: 'Casher',
    regimeReason: 'Choix religieux / culturel (cacherout)',
    regimeWatchout: 'Exclure porc et fruits de mer ; ne jamais mélanger viande et produit laitier (ex. boisson lactée) dans le même service.',
    carbsRange: [5.0, 8.0],
    proteinRange: [1.6, 2.0],
    fatRange: [1.0, 1.2],
    imageUrl: '/src/assets/images/athlete_hockey_pro_1795455075102.jpg',
    bio: 'Attaquante québécoise titulaire dans une ligue professionnelle féminine en plein essor.'
  },
  {
    id: 'alix-devaux',
    ficheNumber: 15,
    name: 'Alix Devaux',
    age: 27,
    sex: 'F',
    level: 'Semi-professionnel',
    sport: 'Trail running / Ultra-trail',
    frequency: '90–110 km/sem. · 4000–5000 m D+',
    weightKg: 52,
    heightCm: 165,
    nap: 2.0,
    country: 'France',
    residence: 'Annecy / Chamonix (Alpes)',
    profession: 'Accompagnatrice en montagne (temps partiel)',
    annualIncomeLabel: '≈ 45 000 € / an (emploi + primes)',
    taxRatePct: 45,
    trainingFocus: 'Endurance, dénivelé massif et casse musculaire excentrique en descente.',
    regimeCategory: 'Choix (Alimentation)',
    dietaryRegime: 'Végétalien (vegan)',
    regimeReason: 'Choix éthique personnel',
    regimeWatchout: 'Exclure tout produit animal (y compris œufs, laitages, miel) ; tofu, tempeh, légumineuses et supplémentation en B12.',
    carbsRange: [7.0, 10.0],
    proteinRange: [1.6, 2.0],
    fatRange: [1.2, 1.5],
    imageUrl: '/src/assets/images/athlete_trail_female_1795455074304.jpg',
    bio: 'Traileuse basée à Chamonix avec plusieurs top 10 internationaux tout en travaillant à temps partiel.'
  },
  {
    id: 'sofia-bergeron',
    ficheNumber: 16,
    name: 'Sofia Bergeron',
    age: 27,
    sex: 'F',
    level: 'Amateur',
    sport: 'Basketball (ligue amateure Calgary)',
    frequency: '4–5 h/sem. autour des gardes',
    weightKg: 65,
    heightCm: 174,
    nap: 1.6,
    country: 'Canada',
    residence: 'Calgary, Alberta',
    profession: 'Infirmière à temps plein (horaires variables)',
    annualIncomeLabel: '78 000 $ CA / an (0 $ sportif · coût ~900 $)',
    taxRatePct: 48,
    trainingFocus: 'Agilité & endurance intermittente autour de gardes hospitalières.',
    regimeCategory: 'Choix (Alimentation)',
    dietaryRegime: 'Flexitarien',
    regimeReason: 'Choix personnel (santé & praticité)',
    regimeWatchout: 'Anticiper des repas transportables avec bloc réfrigérant pour gérer les horaires de garde et les matchs en soirée.',
    carbsRange: [5.0, 7.0],
    proteinRange: [1.4, 1.8],
    fatRange: [1.0, 1.2],
    imageUrl: '/src/assets/images/athlete_maya_1795218267557.jpg',
    bio: 'Infirmière à Calgary qui finance entièrement sa passion du basketball par son métier.'
  },
  {
    id: 'lucas-ferreira',
    ficheNumber: 17,
    name: 'Lucas Ferreira',
    age: 29,
    sex: 'M',
    level: 'Amateur',
    sport: 'Football / Soccer (amateur Calgary)',
    frequency: '4 h/sem. + match week-end',
    weightKg: 72,
    heightCm: 176,
    nap: 1.6,
    country: 'Canada',
    residence: 'Calgary, Alberta',
    profession: 'Électricien indépendant',
    annualIncomeLabel: '65 000 $ CA / an (0 $ sportif · coût ~700 $)',
    taxRatePct: 48,
    trainingFocus: 'Vitesse & endurance intermittente après des journées physiques sur chantier.',
    regimeCategory: 'Équilibre sportif',
    dietaryRegime: 'Standard équilibré',
    regimeReason: 'Équilibre sportif',
    regimeWatchout: 'Métier déjà physique sur chantier : bien s’hydrater toute la journée avant l’entraînement du soir.',
    carbsRange: [6.0, 8.0],
    proteinRange: [1.4, 1.8],
    fatRange: [1.0, 1.2],
    imageUrl: '/src/assets/images/athlete_leo_1795218267516.jpg',
    bio: 'Électricien autonome à Calgary jouant en ligue régionale le week-end.'
  },
  {
    id: 'ethan-whitmore',
    ficheNumber: 18,
    name: 'Ethan Whitmore',
    age: 25,
    sex: 'M',
    level: 'Amateur',
    sport: 'Football américain (running back)',
    frequency: '5 h/sem. après le bureau',
    weightKg: 88,
    heightCm: 179,
    nap: 1.65,
    country: 'Canada',
    residence: 'Calgary, Alberta',
    profession: 'Technicien support informatique',
    annualIncomeLabel: '58 000 $ CA / an (0 $ sportif · coût ~800 $)',
    taxRatePct: 48,
    trainingFocus: 'Force & explosivité sur courtes distances après une journée assise.',
    regimeCategory: 'Équilibre sportif',
    dietaryRegime: 'Standard équilibré (anti-sédentarité bureau)',
    regimeReason: 'Équilibre sportif',
    regimeWatchout: 'Journée assise au bureau : ajuster les glucides aux jours de musculation/match et limiter le grignotage au poste de travail.',
    carbsRange: [5.0, 7.0],
    proteinRange: [1.4, 1.8],
    fatRange: [1.0, 1.2],
    imageUrl: '/src/assets/images/athlete_hockey_pro_1795455075102.jpg',
    bio: 'Technicien informatique à Calgary évoluant comme running back en ligue amateure.'
  },
  {
    id: 'leonie-caron',
    ficheNumber: 19,
    name: 'Léonie Caron',
    age: 31,
    sex: 'F',
    level: 'Amateur',
    sport: 'Trail running (Rocheuses, Calgary)',
    frequency: '5–6 h/sem. concentrées le week-end',
    weightKg: 58,
    heightCm: 168,
    nap: 1.7,
    country: 'France (résidente Canada)',
    residence: 'Toulouse / Calgary (Rocheuses)',
    profession: 'Traductrice freelance',
    annualIncomeLabel: '50 000 $ CA / an (0 $ sportif · coût ~1 200 $)',
    taxRatePct: 48,
    trainingFocus: 'Endurance & sorties longues en montagne le week-end.',
    regimeCategory: 'Équilibre sportif',
    dietaryRegime: 'Standard équilibré (sorties montagne)',
    regimeReason: 'Équilibre sportif',
    regimeWatchout: 'Prévoir ravitaillement glucidique (fruits secs, barres simples) et 500 mL/h d’eau lors des longues sorties.',
    carbsRange: [7.0, 10.0],
    proteinRange: [1.6, 2.0],
    fatRange: [1.2, 1.5],
    imageUrl: '/src/assets/images/athlete_sam_1795218267387.jpg',
    bio: 'Traductrice française installée à Calgary qui court des trails régionaux dans les Rocheuses.'
  },
  {
    id: 'roxane-belanger',
    ficheNumber: 20,
    name: 'Roxane Bélanger',
    age: 34,
    sex: 'F',
    level: 'Amateur',
    sport: 'Hockey sur glace (récréatif Calgary)',
    frequency: '1 entraînement + 1 match / sem.',
    weightKg: 68,
    heightCm: 171,
    nap: 1.55,
    country: 'Canada',
    residence: 'Sherbrooke / Calgary, Alberta',
    profession: 'Enseignante au secondaire',
    annualIncomeLabel: '68 000 $ CA / an (0 $ sportif · coût ~600 $)',
    taxRatePct: 48,
    trainingFocus: 'Force & agilité en ligue récréative féminine le soir.',
    regimeCategory: 'Contrainte biologique (Nutrition)',
    dietaryRegime: 'Allergie aux arachides',
    regimeReason: 'Contrainte biologique (allergie sévère)',
    regimeWatchout: 'Exclure arachides et traces éventuelles ; vérifier systématiquement les barres énergétiques et collations de vestiaire.',
    carbsRange: [5.0, 7.0],
    proteinRange: [1.4, 1.7],
    fatRange: [1.0, 1.2],
    imageUrl: '/src/assets/images/athlete_trail_female_1795455074304.jpg',
    bio: 'Enseignante au secondaire pratiquant le hockey récréatif féminin à Calgary.'
  }
];

const activeTokens = new Map<string, number>();
const TOKEN_TTL_MS = 1000 * 60 * 60 * 12;

interface VerifiedGoogleUser {
  uid: string;
  email: string;
  displayName: string;
  expiresAt: number;
}
const verifiedIdTokenCache = new Map<string, VerifiedGoogleUser>();

function readJsonFile<T>(filePath: string, fallback: T): T {
  try {
    if (!fs.existsSync(filePath)) return fallback;
    const raw = fs.readFileSync(filePath, 'utf-8');
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJsonFile(filePath: string, data: unknown): void {
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf-8');
}

function getFirebaseWebApiKey(): string | null {
  try {
    const cfgPath = path.resolve(process.cwd(), 'firebase-applet-config.json');
    if (!fs.existsSync(cfgPath)) return null;
    const raw = JSON.parse(fs.readFileSync(cfgPath, 'utf-8'));
    return typeof raw?.apiKey === 'string' && raw.apiKey.trim() ? raw.apiKey.trim() : null;
  } catch {
    return null;
  }
}

async function verifyFirebaseIdToken(idToken: string): Promise<VerifiedGoogleUser | null> {
  if (!idToken || idToken.length < 40) return null;
  const cached = verifiedIdTokenCache.get(idToken);
  if (cached && cached.expiresAt > Date.now()) {
    return cached;
  }
  const apiKey = getFirebaseWebApiKey();
  if (!apiKey) return null;
  try {
    const res = await fetch(
      `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${encodeURIComponent(apiKey)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ idToken })
      }
    );
    if (!res.ok) return null;
    const data = await res.json();
    const user = Array.isArray(data?.users) ? data.users[0] : null;
    if (!user || !user.email) return null;
    const verified: VerifiedGoogleUser = {
      uid: String(user.localId ?? ''),
      email: String(user.email).toLowerCase(),
      displayName: String(user.displayName ?? user.email),
      expiresAt: Date.now() + 10 * 60 * 1000
    };
    verifiedIdTokenCache.set(idToken, verified);
    return verified;
  } catch {
    return null;
  }
}

function getNormalizedConfig(): StoredClassConfig {
  const cfg = readJsonFile<Partial<StoredClassConfig>>(CONFIG_FILE, DEFAULT_CLASS_CONFIG);
  const classes =
    Array.isArray(cfg.classes) && cfg.classes.length > 0 ? cfg.classes : DEFAULT_CLASS_CONFIG.classes;
  const rawGates = Array.isArray(cfg.unlockedGates)
    ? cfg.unlockedGates.map((g) =>
        (g as string) === 'mod_sommeil' || (g as string) === 'mod_recup'
          ? 'mod_sommeil_recup'
          : g
      )
    : DEFAULT_CLASS_CONFIG.unlockedGates;
  const unlockedGates = Array.from(
    new Set(rawGates.filter((g): g is CurriculumGateId => VALID_GATES.includes(g as CurriculumGateId)))
  );
  const teacherEmails =
    Array.isArray(cfg.teacherEmails) && cfg.teacherEmails.length > 0
      ? cfg.teacherEmails.map((e) => String(e).toLowerCase().trim()).filter(Boolean)
      : DEFAULT_CLASS_CONFIG.teacherEmails;

  return {
    activeCadenasIds:
      Array.isArray(cfg.activeCadenasIds) && cfg.activeCadenasIds.length > 0
        ? cfg.activeCadenasIds
        : DEFAULT_CLASS_CONFIG.activeCadenasIds,
    parcoursAssignment: cfg.parcoursAssignment ?? DEFAULT_CLASS_CONFIG.parcoursAssignment,
    penaltyCooldownSec: Number(cfg.penaltyCooldownSec ?? DEFAULT_CLASS_CONFIG.penaltyCooldownSec),
    penaltyTimeSec: Number(cfg.penaltyTimeSec ?? DEFAULT_CLASS_CONFIG.penaltyTimeSec),
    showScoreToStudent: Boolean(cfg.showScoreToStudent),
    classes,
    unlockedGates: unlockedGates.length > 0 ? unlockedGates : ['unit1'],
    allowGuestMode: cfg.allowGuestMode !== undefined ? Boolean(cfg.allowGuestMode) : true,
    teacherEmails,
    heroImageUrl: sanitizeImageUrl(cfg.heroImageUrl),
    showAthleteProfilesToStudents: Boolean(cfg.showAthleteProfilesToStudents),
    showAthleteEnergyToStudents: Boolean(cfg.showAthleteEnergyToStudents)
  };
}

function hashPasscode(passcode: string, saltHex?: string): StoredAuthRecord {
  const salt = saltHex ?? crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(passcode, salt, 64).toString('hex');
  return { salt, hash: derived };
}

function verifyPasscodeMatch(
  input: string,
  envPasscode: string | undefined,
  stored: StoredAuthRecord | null
): boolean {
  if (envPasscode && envPasscode.trim().length > 0) {
    const a = Buffer.from(input, 'utf-8');
    const b = Buffer.from(envPasscode.trim(), 'utf-8');
    if (a.length !== b.length) return false;
    return crypto.timingSafeEqual(a, b);
  }
  if (!stored) return false;
  const candidate = hashPasscode(input, stored.salt);
  const a = Buffer.from(candidate.hash, 'hex');
  const b = Buffer.from(stored.hash, 'hex');
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

function issueToken(): string {
  const token = crypto.randomBytes(32).toString('hex');
  activeTokens.set(token, Date.now() + TOKEN_TTL_MS);
  return token;
}

async function requireTeacherAuth(req: Request, res: Response, next: NextFunction): Promise<void> {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Authentification enseignant requise.' });
    return;
  }
  const token = authHeader.slice(7).trim();
  const expiresAt = activeTokens.get(token);
  if (expiresAt && expiresAt >= Date.now()) {
    next();
    return;
  }
  activeTokens.delete(token);

  // Also allow verified teacher Google account ID token
  const googleUser = await verifyFirebaseIdToken(token);
  if (googleUser) {
    const cfg = getNormalizedConfig();
    if (cfg.teacherEmails.includes(googleUser.email)) {
      next();
      return;
    }
  }

  res.status(401).json({ error: 'Session expirée ou non autorisée. Veuillez vous reconnecter.' });
}

function sanitizeCsvCell(val: string | number): string {
  let str = String(val ?? '');
  if (/^[=+\-@\t\r]/.test(str)) {
    str = `'${str}`;
  }
  return `"${str.replace(/"/g, '""')}"`;
}

function sanitizeImageUrl(raw: unknown): string {
  if (typeof raw !== 'string') return '';
  const trimmed = raw.trim().slice(0, 300);
  if (!trimmed) return '';
  if (
    trimmed.startsWith('/src/assets/') ||
    trimmed.startsWith('/assets/') ||
    trimmed.startsWith('/athlete-photos/')
  ) {
    return trimmed;
  }
  return '';
}

function makeStudentKey(email?: string, studentName?: string, studentClass?: string): string {
  if (email && email.trim()) {
    return `email::${email.trim().toLowerCase()}`;
  }
  const cleanName = (studentName ?? '').trim().toLowerCase();
  const cleanClass = (studentClass ?? '').trim().toLowerCase();
  return `guest::${cleanClass}::${cleanName}`;
}

async function resolveStudentIdentity(
  req: Request
): Promise<{ studentKey: string; studentName: string; studentClass: string; studentEmail?: string } | null> {
  const authHeader = req.headers.authorization;
  const body = req.body && typeof req.body === 'object' ? req.body : {};
  const queryClass = typeof req.query?.studentClass === 'string' ? req.query.studentClass : '';
  const queryName = typeof req.query?.studentName === 'string' ? req.query.studentName : '';

  const rawClass =
    (typeof body.studentClass === 'string' ? body.studentClass : queryClass).trim().slice(0, 40) ||
    'Non précisée';

  if (authHeader && authHeader.startsWith('Bearer ')) {
    const idToken = authHeader.slice(7).trim();
    const verified = await verifyFirebaseIdToken(idToken);
    if (verified) {
      const displayName =
        (typeof body.studentName === 'string' && body.studentName.trim()) ||
        verified.displayName ||
        verified.email;
      return {
        studentKey: makeStudentKey(verified.email),
        studentEmail: verified.email,
        studentName: displayName.slice(0, 80),
        studentClass: rawClass
      };
    }
  }

  const cfg = getNormalizedConfig();
  if (!cfg.allowGuestMode) {
    return null;
  }

  const rawName = (typeof body.studentName === 'string' ? body.studentName : queryName)
    .trim()
    .slice(0, 80);
  if (rawName.length < 2) return null;

  return {
    studentKey: makeStudentKey(undefined, rawName, rawClass),
    studentName: rawName,
    studentClass: rawClass
  };
}

function computeCompetencyAutoLevel(scorePct: number, completed: boolean): CompetencyLevel {
  if (!completed && scorePct < 50) return 'en_cours';
  if (completed && scorePct >= 90) return 'depasse';
  if (completed && scorePct >= 70) return 'maitrise';
  return 'en_cours';
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '4mb' }));

  // Serve teacher-uploaded athlete portraits safely
  app.use('/athlete-photos', express.static(PHOTOS_DIR, { maxAge: '1d' }));

  // Public: Non-sensitive configuration for students & hub
  app.get('/api/config', (_req, res) => {
    const cfg = getNormalizedConfig();
    res.json({
      activeCadenasIds: cfg.activeCadenasIds,
      parcoursAssignment: cfg.parcoursAssignment,
      penaltyCooldownSec: cfg.penaltyCooldownSec,
      penaltyTimeSec: cfg.penaltyTimeSec,
      showScoreToStudent: cfg.showScoreToStudent,
      classes: cfg.classes,
      unlockedGates: cfg.unlockedGates,
      allowGuestMode: cfg.allowGuestMode,
      heroImageUrl: cfg.heroImageUrl || '',
      showAthleteProfilesToStudents: cfg.showAthleteProfilesToStudents,
      showAthleteEnergyToStudents: cfg.showAthleteEnergyToStudents
    });
  });

  // Protected: Full config including teacherEmails
  app.get('/api/teacher/config', requireTeacherAuth, (_req, res) => {
    res.json(getNormalizedConfig());
  });

  // Public: Active athlete profiles bank (20 authentic profiles by default)
  app.get('/api/athletes', (_req, res) => {
    const list = readJsonFile<StoredAthleteProfile[]>(ATHLETES_FILE, DEFAULT_ATHLETES_SEED);
    res.json(Array.isArray(list) && list.length > 0 ? list : DEFAULT_ATHLETES_SEED);
  });

  // Public: Teacher auth status
  app.get('/api/teacher/status', (_req, res) => {
    const envPass = process.env.TEACHER_PASSCODE?.trim();
    const stored = readJsonFile<StoredAuthRecord | null>(AUTH_FILE, null);
    res.json({
      hasPasscode: Boolean(envPass || stored),
      usesEnv: Boolean(envPass)
    });
  });

  // Public: First-run teacher passcode claim
  app.post('/api/teacher/claim', (req, res) => {
    const envPass = process.env.TEACHER_PASSCODE?.trim();
    if (envPass) {
      res.status(403).json({ error: 'Un code enseignant est déjà défini via TEACHER_PASSCODE.' });
      return;
    }
    const existing = readJsonFile<StoredAuthRecord | null>(AUTH_FILE, null);
    if (existing) {
      res.status(409).json({ error: 'Un code enseignant est déjà configuré.' });
      return;
    }
    const passcode = typeof req.body?.passcode === 'string' ? req.body.passcode.trim() : '';
    if (passcode.length < 4 || passcode.length > 40) {
      res.status(400).json({ error: 'Le code doit contenir entre 4 et 40 caractères.' });
      return;
    }
    const record = hashPasscode(passcode);
    writeJsonFile(AUTH_FILE, record);
    const token = issueToken();
    res.status(201).json({ token });
  });

  // Public: Teacher passcode login
  app.post('/api/teacher/login', (req, res) => {
    const passcode = typeof req.body?.passcode === 'string' ? req.body.passcode.trim() : '';
    if (!passcode) {
      res.status(400).json({ error: 'Veuillez saisir le code enseignant.' });
      return;
    }
    const envPass = process.env.TEACHER_PASSCODE?.trim();
    const stored = readJsonFile<StoredAuthRecord | null>(AUTH_FILE, null);
    if (!envPass && !stored) {
      res.status(400).json({ error: 'Aucun code configuré. Créez d’abord votre code.' });
      return;
    }
    if (!verifyPasscodeMatch(passcode, envPass, stored)) {
      res.status(401).json({ error: 'Code enseignant incorrect.' });
      return;
    }
    const token = issueToken();
    res.json({ token });
  });

  // Public: Teacher Google Sign-In verification against teacherEmails allowlist
  app.post('/api/teacher/google-login', async (req, res) => {
    const idToken = typeof req.body?.idToken === 'string' ? req.body.idToken.trim() : '';
    const verified = await verifyFirebaseIdToken(idToken);
    if (!verified) {
      res.status(401).json({ error: 'Compte Google non vérifié.' });
      return;
    }
    const cfg = getNormalizedConfig();
    if (!cfg.teacherEmails.includes(verified.email)) {
      res.status(403).json({
        error: `L’adresse ${verified.email} n’est pas autorisée comme enseignant.`
      });
      return;
    }
    const token = issueToken();
    res.json({ token, email: verified.email });
  });

  app.post('/api/teacher/logout', (req, res) => {
    const authHeader = req.headers.authorization;
    if (authHeader?.startsWith('Bearer ')) {
      activeTokens.delete(authHeader.slice(7).trim());
    }
    res.json({ ok: true });
  });

  // Protected: Save class & module configuration
  app.put('/api/config', requireTeacherAuth, (req, res) => {
    const body = req.body;
    if (!body || !Array.isArray(body.activeCadenasIds)) {
      res.status(400).json({ error: 'Configuration invalide.' });
      return;
    }
    const current = getNormalizedConfig();
    const cleanIds = body.activeCadenasIds
      .map((n: unknown) => Number(n))
      .filter((n: number) => Number.isInteger(n) && n >= 1 && n <= 5);
    if (cleanIds.length === 0) {
      res.status(400).json({ error: 'Au moins un cadenas doit rester actif.' });
      return;
    }
    const validAssign = ['auto', 'A', 'B', 'C', 'choice'].includes(body.parcoursAssignment)
      ? body.parcoursAssignment
      : 'auto';
    const cooldown = Math.min(60, Math.max(0, Number(body.penaltyCooldownSec ?? 15)));
    const penaltyTime = Math.min(120, Math.max(0, Number(body.penaltyTimeSec ?? 30)));

    const rawClasses = Array.isArray(body.classes) ? body.classes : current.classes;
    const cleanClasses = Array.from(
      new Set<string>(
        rawClasses
          .map((c: unknown) => (typeof c === 'string' ? c.trim().slice(0, 40) : ''))
          .filter((c: string) => c.length > 0)
      )
    ).slice(0, 40);

    if (cleanClasses.length === 0) {
      res.status(400).json({ error: 'Ajoutez au moins une classe.' });
      return;
    }

    const rawGates = Array.isArray(body.unlockedGates) ? body.unlockedGates : current.unlockedGates;
    const cleanGates = Array.from(
      new Set<CurriculumGateId>(
        rawGates.filter((g: unknown): g is CurriculumGateId =>
          VALID_GATES.includes(g as CurriculumGateId)
        )
      )
    );

    const rawEmails = Array.isArray(body.teacherEmails)
      ? body.teacherEmails
      : current.teacherEmails;
    const cleanEmails = Array.from(
      new Set<string>(
        rawEmails
          .map((e: unknown) => (typeof e === 'string' ? e.toLowerCase().trim() : ''))
          .filter((e: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e))
      )
    ).slice(0, 10);

    const nextCfg: StoredClassConfig = {
      activeCadenasIds: Array.from(new Set<number>(cleanIds)).sort((a, b) => a - b),
      parcoursAssignment: validAssign,
      penaltyCooldownSec: Number.isFinite(cooldown) ? cooldown : 15,
      penaltyTimeSec: Number.isFinite(penaltyTime) ? penaltyTime : 30,
      showScoreToStudent: Boolean(body.showScoreToStudent),
      classes: cleanClasses,
      unlockedGates: cleanGates.length > 0 ? cleanGates : ['unit1'],
      allowGuestMode: body.allowGuestMode !== undefined ? Boolean(body.allowGuestMode) : true,
      teacherEmails: cleanEmails.length > 0 ? cleanEmails : current.teacherEmails,
      heroImageUrl:
        body.heroImageUrl !== undefined
          ? sanitizeImageUrl(body.heroImageUrl)
          : current.heroImageUrl || '',
      showAthleteProfilesToStudents:
        body.showAthleteProfilesToStudents !== undefined
          ? Boolean(body.showAthleteProfilesToStudents)
          : current.showAthleteProfilesToStudents,
      showAthleteEnergyToStudents:
        body.showAthleteEnergyToStudents !== undefined
          ? Boolean(body.showAthleteEnergyToStudents)
          : current.showAthleteEnergyToStudents
    };
    writeJsonFile(CONFIG_FILE, nextCfg);
    res.json(nextCfg);
  });

  // Protected: Upload custom hero banner image for the home page
  app.post('/api/config/hero-image', requireTeacherAuth, (req, res) => {
    const dataUrl = typeof req.body?.dataUrl === 'string' ? req.body.dataUrl : '';
    const match = /^data:(image\/(?:png|jpeg|jpg|webp));base64,([A-Za-z0-9+/=]+)$/.exec(dataUrl);
    if (!match) {
      res.status(400).json({ error: 'Format image invalide (PNG, JPG ou WebP attendu).' });
      return;
    }
    const mime = match[1];
    const buffer = Buffer.from(match[2], 'base64');
    if (buffer.length === 0 || buffer.length > 2 * 1024 * 1024) {
      res.status(400).json({ error: 'La taille de l’image doit être inférieure à 2 Mo.' });
      return;
    }
    const ext = mime === 'image/png' ? 'png' : mime === 'image/webp' ? 'webp' : 'jpg';
    const fileName = `hero-banner-${Date.now()}.${ext}`;
    const resolvedTarget = path.resolve(PHOTOS_DIR, fileName);
    if (!resolvedTarget.startsWith(PHOTOS_DIR + path.sep)) {
      res.status(400).json({ error: 'Chemin de fichier refusé.' });
      return;
    }
    fs.writeFileSync(resolvedTarget, buffer);

    const heroImageUrl = `/athlete-photos/${fileName}`;
    const cfg = getNormalizedConfig();
    const nextCfg: StoredClassConfig = { ...cfg, heroImageUrl };
    writeJsonFile(CONFIG_FILE, nextCfg);

    res.json({ heroImageUrl });
  });

  // Protected: Reset hero banner image to default
  app.delete('/api/config/hero-image', requireTeacherAuth, (_req, res) => {
    const cfg = getNormalizedConfig();
    const nextCfg: StoredClassConfig = { ...cfg, heroImageUrl: '' };
    writeJsonFile(CONFIG_FILE, nextCfg);
    res.json({ heroImageUrl: '' });
  });

  // Protected: Google Classroom synced rosters
  app.get('/api/rosters', requireTeacherAuth, (_req, res) => {
    const rosters = readJsonFile<ClassroomRoster[]>(ROSTERS_FILE, []);
    res.json(Array.isArray(rosters) ? rosters : []);
  });

  app.put('/api/rosters', requireTeacherAuth, (req, res) => {
    const rawRosters = req.body?.rosters;
    if (!Array.isArray(rawRosters)) {
      res.status(400).json({ error: 'Format de listes Classroom invalide.' });
      return;
    }
    const sanitized: ClassroomRoster[] = rawRosters
      .slice(0, 30)
      .map((r: Record<string, unknown>) => ({
        courseId: String(r?.courseId ?? '').slice(0, 60),
        courseName: String(r?.courseName ?? 'Classe').trim().slice(0, 80),
        section: typeof r?.section === 'string' ? r.section.trim().slice(0, 40) : undefined,
        syncedAt: new Date().toISOString(),
        students: Array.isArray(r?.students)
          ? (r.students as Record<string, unknown>[])
              .slice(0, 150)
              .map((s) => ({
                name: String(s?.name ?? '').trim().slice(0, 80),
                email: String(s?.email ?? '').trim().toLowerCase().slice(0, 120)
              }))
              .filter((s) => s.name || s.email)
          : []
      }))
      .filter((r) => r.courseName);

    writeJsonFile(ROSTERS_FILE, sanitized);

    // Automatically merge Classroom course names into config.classes
    const cfg = getNormalizedConfig();
    const mergedClasses = Array.from(
      new Set<string>([...sanitized.map((r) => r.courseName), ...cfg.classes])
    ).slice(0, 40);
    if (mergedClasses.length > 0) {
      writeJsonFile(CONFIG_FILE, { ...cfg, classes: mergedClasses });
    }

    res.json({ rosters: sanitized, classes: mergedClasses });
  });

  // Protected: Delete a single imported Google Classroom roster (and clean config.classes)
  app.delete('/api/rosters/:courseId', requireTeacherAuth, (req, res) => {
    const courseId = decodeURIComponent(String(req.params.courseId ?? '')).trim();
    const rosters = readJsonFile<ClassroomRoster[]>(ROSTERS_FILE, []);
    const target = rosters.find((r) => r.courseId === courseId || r.courseName === courseId);
    const nextRosters = rosters.filter(
      (r) => r.courseId !== courseId && r.courseName !== courseId
    );
    writeJsonFile(ROSTERS_FILE, nextRosters);

    const cfg = getNormalizedConfig();
    const remainingRostersNames = new Set(nextRosters.map((r) => r.courseName));
    let nextClasses = cfg.classes;
    if (target && !remainingRostersNames.has(target.courseName)) {
      const filtered = cfg.classes.filter((c) => c !== target.courseName);
      nextClasses = filtered.length > 0 ? filtered : DEFAULT_CLASS_CONFIG.classes;
      writeJsonFile(CONFIG_FILE, { ...cfg, classes: nextClasses });
    }

    res.json({ rosters: nextRosters, classes: nextClasses });
  });

  // Protected: Delete all imported Google Classroom rosters
  app.delete('/api/rosters', requireTeacherAuth, (_req, res) => {
    const existing = readJsonFile<ClassroomRoster[]>(ROSTERS_FILE, []);
    const importedNames = new Set(existing.map((r) => r.courseName));
    writeJsonFile(ROSTERS_FILE, []);

    const cfg = getNormalizedConfig();
    const filtered = cfg.classes.filter((c) => !importedNames.has(c));
    const nextClasses = filtered.length > 0 ? filtered : DEFAULT_CLASS_CONFIG.classes;
    writeJsonFile(CONFIG_FILE, { ...cfg, classes: nextClasses });

    res.json({ rosters: [], classes: nextClasses });
  });

  // Student lookup for their Classroom class by Google ID token
  app.get('/api/rosters/detect', async (req, res) => {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      res.json({ matchedClass: null });
      return;
    }
    const verified = await verifyFirebaseIdToken(authHeader.slice(7).trim());
    if (!verified) {
      res.json({ matchedClass: null });
      return;
    }
    const rosters = readJsonFile<ClassroomRoster[]>(ROSTERS_FILE, []);
    const found = rosters.find((r) =>
      r.students.some((s) => s.email && s.email.toLowerCase() === verified.email)
    );
    res.json({ matchedClass: found ? found.courseName : null });
  });

  // Protected: Upload a custom portrait image for an athlete
  app.post('/api/athletes/:id/photo', requireTeacherAuth, (req, res) => {
    const rawId = req.params.id;
    if (!/^[a-zA-Z0-9_-]{2,50}$/.test(rawId)) {
      res.status(400).json({ error: 'Identifiant athlète invalide.' });
      return;
    }
    const dataUrl = typeof req.body?.dataUrl === 'string' ? req.body.dataUrl : '';
    const match = /^data:(image\/(?:png|jpeg|jpg|webp));base64,([A-Za-z0-9+/=]+)$/.exec(dataUrl);
    if (!match) {
      res.status(400).json({ error: 'Format image invalide (PNG, JPG ou WebP attendu).' });
      return;
    }
    const mime = match[1];
    const buffer = Buffer.from(match[2], 'base64');
    if (buffer.length === 0 || buffer.length > 2 * 1024 * 1024) {
      res.status(400).json({ error: 'La taille de l’image doit être inférieure à 2 Mo.' });
      return;
    }
    const ext = mime === 'image/png' ? 'png' : mime === 'image/webp' ? 'webp' : 'jpg';
    const fileName = `${rawId}-${Date.now()}.${ext}`;
    const resolvedTarget = path.resolve(PHOTOS_DIR, fileName);
    if (!resolvedTarget.startsWith(PHOTOS_DIR + path.sep)) {
      res.status(400).json({ error: 'Chemin de fichier refusé.' });
      return;
    }
    fs.writeFileSync(resolvedTarget, buffer);

    const imageUrl = `/athlete-photos/${fileName}`;
    const list = readJsonFile<StoredAthleteProfile[]>(ATHLETES_FILE, DEFAULT_ATHLETES_SEED);
    const updated = list.map((a) => (a.id === rawId ? { ...a, imageUrl } : a));
    writeJsonFile(ATHLETES_FILE, updated);

    res.json({ imageUrl });
  });

  // Protected: Save full athlete profiles bank
  app.put('/api/athletes', requireTeacherAuth, (req, res) => {
    const rawList = req.body?.athletes;
    if (!Array.isArray(rawList) || rawList.length === 0 || rawList.length > 100) {
      res.status(400).json({ error: 'La liste doit contenir entre 1 et 100 profils d’athlètes.' });
      return;
    }

    const sanitized: StoredAthleteProfile[] = [];
    for (let i = 0; i < rawList.length; i++) {
      const item = rawList[i];
      if (!item || typeof item !== 'object') continue;
      const name = typeof item.name === 'string' ? item.name.trim().slice(0, 80) : '';
      if (!name) continue;
      const age = Math.min(99, Math.max(8, Math.round(Number(item.age) || 14)));
      const sex: 'M' | 'F' = item.sex === 'F' ? 'F' : 'M';
      const level: 'Amateur' | 'Semi-professionnel' | 'Élite' =
        item.level === 'Élite' || item.level === 'Semi-professionnel' ? item.level : 'Amateur';
      const sport =
        typeof item.sport === 'string' && item.sport.trim()
          ? item.sport.trim().slice(0, 80)
          : 'Sport collectif';
      const frequency =
        typeof item.frequency === 'string' && item.frequency.trim()
          ? item.frequency.trim().slice(0, 100)
          : '3 séances / sem.';
      const weightKg = Math.min(200, Math.max(25, Number(item.weightKg) || 60));
      const heightCm = Math.min(230, Math.max(110, Math.round(Number(item.heightCm) || 170)));
      const nap = Math.min(3.0, Math.max(1.1, Number((Number(item.nap) || 1.6).toFixed(2))));
      const dietaryRegime =
        typeof item.dietaryRegime === 'string' && item.dietaryRegime.trim()
          ? item.dietaryRegime.trim().slice(0, 100)
          : 'Standard équilibré';
      const regimeCategory: StoredAthleteProfile['regimeCategory'] =
        item.regimeCategory === 'Choix (Alimentation)' ||
        item.regimeCategory === 'Contrainte biologique (Nutrition)'
          ? item.regimeCategory
          : 'Équilibre sportif';
      const regimeReason =
        typeof item.regimeReason === 'string' ? item.regimeReason.trim().slice(0, 100) : 'Équilibre sportif';
      const regimeWatchout =
        typeof item.regimeWatchout === 'string'
          ? item.regimeWatchout.trim().slice(0, 240)
          : 'Hydratation et variété des apports.';
      const bio =
        typeof item.bio === 'string' && item.bio.trim()
          ? item.bio.trim().slice(0, 320)
          : `Profil de ${name} (${age} ans, ${sport}).`;

      const carbsRange: [number, number] =
        Array.isArray(item.carbsRange) && item.carbsRange.length === 2
          ? [Number(item.carbsRange[0]) || 5, Number(item.carbsRange[1]) || 7]
          : [5.0, 7.0];
      const proteinRange: [number, number] =
        Array.isArray(item.proteinRange) && item.proteinRange.length === 2
          ? [Number(item.proteinRange[0]) || 1.2, Number(item.proteinRange[1]) || 1.6]
          : [1.2, 1.6];
      const fatRange: [number, number] =
        Array.isArray(item.fatRange) && item.fatRange.length === 2
          ? [Number(item.fatRange[0]) || 1.0, Number(item.fatRange[1]) || 1.2]
          : [1.0, 1.2];

      const id =
        typeof item.id === 'string' && /^[a-zA-Z0-9_-]{2,50}$/.test(item.id)
          ? item.id
          : `ath-${crypto.randomUUID().slice(0, 8)}`;

      sanitized.push({
        id,
        ficheNumber: typeof item.ficheNumber === 'number' ? item.ficheNumber : undefined,
        name,
        age,
        sex,
        level,
        sport,
        frequency,
        weightKg,
        heightCm,
        nap,
        country: typeof item.country === 'string' ? item.country.trim().slice(0, 60) : undefined,
        residence: typeof item.residence === 'string' ? item.residence.trim().slice(0, 100) : undefined,
        profession: typeof item.profession === 'string' ? item.profession.trim().slice(0, 80) : undefined,
        annualIncomeLabel:
          typeof item.annualIncomeLabel === 'string'
            ? item.annualIncomeLabel.trim().slice(0, 80)
            : undefined,
        taxRatePct: typeof item.taxRatePct === 'number' ? item.taxRatePct : undefined,
        trainingFocus:
          typeof item.trainingFocus === 'string' ? item.trainingFocus.trim().slice(0, 160) : undefined,
        regimeCategory,
        dietaryRegime,
        regimeReason,
        regimeWatchout,
        carbsRange,
        proteinRange,
        fatRange,
        imageUrl: sanitizeImageUrl(item.imageUrl),
        bio
      });
    }

    if (sanitized.length === 0) {
      res.status(400).json({ error: 'Aucun profil valide détecté.' });
      return;
    }

    writeJsonFile(ATHLETES_FILE, sanitized);
    res.json(sanitized);
  });

  // Student progress: fetch own record
  app.get('/api/progress/me', async (req, res) => {
    const identity = await resolveStudentIdentity(req);
    if (!identity) {
      res.status(401).json({ error: 'Identifiez-vous pour consulter votre progression.' });
      return;
    }
    const records = readJsonFile<StudentProgressRecord[]>(PROGRESS_FILE, []);
    const found = records.find((r) => r.studentKey === identity.studentKey);
    res.json(
      found ?? {
        studentKey: identity.studentKey,
        studentEmail: identity.studentEmail,
        studentName: identity.studentName,
        studentClass: identity.studentClass,
        units: {},
        competencies: {},
        updatedAt: new Date().toISOString()
      }
    );
  });

  // Student progress: update module / unit exercise & competency validation
  app.post('/api/progress/unit', async (req, res) => {
    const identity = await resolveStudentIdentity(req);
    if (!identity) {
      res.status(401).json({ error: 'Connexion élève requise.' });
      return;
    }
    const unitId = req.body?.unitId as ModuleProgressId;
    if (!VALID_MODULES.includes(unitId)) {
      res.status(400).json({ error: 'Module invalide.' });
      return;
    }
    const totalQuestions = Math.max(1, Math.min(50, Number(req.body?.totalQuestions ?? 5)));
    const completedQuestions = Math.max(0, Math.min(totalQuestions, Number(req.body?.completedQuestions ?? 0)));
    const correctFirstTry = Math.max(0, Math.min(totalQuestions, Number(req.body?.correctFirstTry ?? 0)));
    const scorePct = Math.round((correctFirstTry / totalQuestions) * 100);
    const completed = Boolean(req.body?.completed);
    const completedExerciseIds = Array.isArray(req.body?.completedExerciseIds)
      ? req.body.completedExerciseIds.map((id: unknown) => String(id).slice(0, 60)).slice(0, 20)
      : undefined;
    const touchedCompetencyIds: CompetencyId[] | undefined = Array.isArray(
      req.body?.touchedCompetencyIds
    )
      ? req.body.touchedCompetencyIds.filter((c: unknown): c is CompetencyId =>
          VALID_COMPETENCIES.includes(c as CompetencyId)
        )
      : undefined;

    const records = readJsonFile<StudentProgressRecord[]>(PROGRESS_FILE, []);
    const idx = records.findIndex((r) => r.studentKey === identity.studentKey);
    const base: StudentProgressRecord =
      idx >= 0
        ? records[idx]
        : {
            studentKey: identity.studentKey,
            studentEmail: identity.studentEmail,
            studentName: identity.studentName,
            studentClass: identity.studentClass,
            units: {},
            competencies: {},
            updatedAt: new Date().toISOString()
          };

    base.studentName = identity.studentName;
    if (identity.studentClass && identity.studentClass !== 'Non précisée') {
      base.studentClass = identity.studentClass;
    }
    if (identity.studentEmail) base.studentEmail = identity.studentEmail;

    base.units[unitId] = {
      unitId,
      completedQuestions,
      totalQuestions,
      correctFirstTry,
      scorePct,
      completed,
      completedExerciseIds,
      updatedAt: new Date().toISOString()
    };

    const unitToComps: Record<ModuleProgressId, CompetencyId[]> = {
      unit1: ['C1'],
      unit2: ['C2', 'C3'],
      unit3: ['C4'],
      unit4: ['C5'],
      unit5: ['C6'],
      mod_sommeil_recup: ['C1'],
      mod_mental: ['C1'],
      mod_finance: ['C1', 'C6']
    };
    const compList =
      touchedCompetencyIds && touchedCompetencyIds.length > 0
        ? touchedCompetencyIds
        : unitToComps[unitId];
    const autoLevel = computeCompetencyAutoLevel(scorePct, completed);

    for (const cId of compList) {
      const existing = base.competencies[cId];
      if (!existing) {
        base.competencies[cId] = {
          level: autoLevel,
          teacherComment: '',
          autoSuggested: autoLevel
        };
      } else {
        existing.autoSuggested = autoLevel;
        if (!existing.validatedAt) {
          existing.level = autoLevel;
        }
      }
    }

    base.updatedAt = new Date().toISOString();
    if (idx >= 0) records[idx] = base;
    else records.unshift(base);

    writeJsonFile(PROGRESS_FILE, records.slice(0, 1500));
    res.json(base);
  });

  // Student progress: save Unit 1 #6 "Ma fiche de sportif"
  app.post('/api/progress/athlete-sheet', async (req, res) => {
    const identity = await resolveStudentIdentity(req);
    if (!identity) {
      res.status(401).json({ error: 'Connexion élève requise.' });
      return;
    }
    const sheet = req.body?.athleteSheet;
    if (!sheet || typeof sheet !== 'object') {
      res.status(400).json({ error: 'Fiche invalide.' });
      return;
    }

    const records = readJsonFile<StudentProgressRecord[]>(PROGRESS_FILE, []);
    const idx = records.findIndex((r) => r.studentKey === identity.studentKey);
    const base: StudentProgressRecord =
      idx >= 0
        ? records[idx]
        : {
            studentKey: identity.studentKey,
            studentEmail: identity.studentEmail,
            studentName: identity.studentName,
            studentClass: identity.studentClass,
            units: {},
            competencies: {},
            updatedAt: new Date().toISOString()
          };

    base.studentName = identity.studentName;
    if (identity.studentClass && identity.studentClass !== 'Non précisée') {
      base.studentClass = identity.studentClass;
    }
    base.athleteSheet = {
      age: String(sheet.age ?? '').trim().slice(0, 12),
      heightCm: String(sheet.heightCm ?? '').trim().slice(0, 12),
      weightKg: String(sheet.weightKg ?? '').trim().slice(0, 12),
      sport: String(sheet.sport ?? '').trim().slice(0, 80),
      level: String(sheet.level ?? 'EPS uniquement').trim().slice(0, 40),
      weeklyHours: String(sheet.weeklyHours ?? '').trim().slice(0, 40),
      sleepHours: String(sheet.sleepHours ?? '').trim().slice(0, 40),
      mainLever: String(sheet.mainLever ?? '').trim().slice(0, 100),
      dietaryNote: String(sheet.dietaryNote ?? '').trim().slice(0, 140),
      goal: String(sheet.goal ?? '').trim().slice(0, 240),
      submittedAt: new Date().toISOString()
    };
    base.updatedAt = new Date().toISOString();
    if (idx >= 0) records[idx] = base;
    else records.unshift(base);

    writeJsonFile(PROGRESS_FILE, records.slice(0, 1500));
    res.json(base);
  });

  // Student progress: submit Final Capstone Project ("Dossier Coach 360°")
  app.post('/api/progress/project', async (req, res) => {
    const identity = await resolveStudentIdentity(req);
    if (!identity) {
      res.status(401).json({ error: 'Connexion élève requise.' });
      return;
    }
    const proj = req.body?.capstoneProject;
    if (!proj || typeof proj !== 'object' || !proj.athleteId) {
      res.status(400).json({ error: 'Dossier projet incomplet.' });
      return;
    }

    const records = readJsonFile<StudentProgressRecord[]>(PROGRESS_FILE, []);
    const idx = records.findIndex((r) => r.studentKey === identity.studentKey);
    const base: StudentProgressRecord =
      idx >= 0
        ? records[idx]
        : {
            studentKey: identity.studentKey,
            studentEmail: identity.studentEmail,
            studentName: identity.studentName,
            studentClass: identity.studentClass,
            units: {},
            competencies: {},
            updatedAt: new Date().toISOString()
          };

    base.studentName = identity.studentName;
    if (identity.studentClass && identity.studentClass !== 'Non précisée') {
      base.studentClass = identity.studentClass;
    }
    base.assignedAthleteId = String(proj.athleteId).slice(0, 50);
    base.capstoneProject = {
      athleteId: String(proj.athleteId).slice(0, 50),
      athleteName: String(proj.athleteName ?? '').trim().slice(0, 80),
      perfDiagnosis: String(proj.perfDiagnosis ?? '').trim().slice(0, 800),
      budgetTaxCalc: String(proj.budgetTaxCalc ?? '').trim().slice(0, 500),
      regimeAnalysis: String(proj.regimeAnalysis ?? '').trim().slice(0, 600),
      energyMacrosPlan: String(proj.energyMacrosPlan ?? '').trim().slice(0, 600),
      competitionMenu: String(proj.competitionMenu ?? '').trim().slice(0, 800),
      submittedAt: new Date().toISOString()
    };
    base.updatedAt = new Date().toISOString();
    if (idx >= 0) records[idx] = base;
    else records.unshift(base);

    writeJsonFile(PROGRESS_FILE, records.slice(0, 1500));
    res.json(base);
  });

  // Protected: Teacher reads all students' progression + Classroom rosters merged
  app.get('/api/progress/all', requireTeacherAuth, (_req, res) => {
    const records = readJsonFile<StudentProgressRecord[]>(PROGRESS_FILE, []);
    res.json(records);
  });

  // Protected: Teacher validates or adjusts a student's competency
  app.put('/api/progress/competency', requireTeacherAuth, (req, res) => {
    const studentKey = typeof req.body?.studentKey === 'string' ? req.body.studentKey.trim() : '';
    const competencyId = req.body?.competencyId as CompetencyId;
    const level = req.body?.level as CompetencyLevel;
    const teacherComment =
      typeof req.body?.teacherComment === 'string' ? req.body.teacherComment.trim().slice(0, 300) : '';

    if (
      !studentKey ||
      !VALID_COMPETENCIES.includes(competencyId) ||
      !VALID_COMP_LEVELS.includes(level)
    ) {
      res.status(400).json({ error: 'Paramètres de validation invalides.' });
      return;
    }

    const records = readJsonFile<StudentProgressRecord[]>(PROGRESS_FILE, []);
    let idx = records.findIndex((r) => r.studentKey === studentKey);
    if (idx < 0 && typeof req.body?.studentName === 'string') {
      records.unshift({
        studentKey,
        studentEmail: typeof req.body?.studentEmail === 'string' ? req.body.studentEmail : undefined,
        studentName: req.body.studentName.trim().slice(0, 80),
        studentClass: String(req.body?.studentClass ?? '4e A').trim().slice(0, 40),
        units: {},
        competencies: {},
        updatedAt: new Date().toISOString()
      });
      idx = 0;
    }
    if (idx < 0) {
      res.status(404).json({ error: 'Élève introuvable.' });
      return;
    }

    const rec = records[idx];
    rec.competencies[competencyId] = {
      level,
      teacherComment,
      validatedAt: new Date().toISOString(),
      autoSuggested: rec.competencies[competencyId]?.autoSuggested
    };
    rec.updatedAt = new Date().toISOString();
    writeJsonFile(PROGRESS_FILE, records);
    res.json(rec);
  });

  // Protected: Export full progression & competency matrix CSV
  app.get('/api/progress/csv', requireTeacherAuth, (_req, res) => {
    const records = readJsonFile<StudentProgressRecord[]>(PROGRESS_FILE, []);
    const header = [
      'Élève',
      'Email Google',
      'Classe',
      'Unit 1 Intro (%)',
      '1. Nutrition U2 (%)',
      '1. Nutrition U3 (%)',
      '1. Nutrition U4 (%)',
      '1. Nutrition U5 (%)',
      '2. Sommeil & Récup (%)',
      '3. Santé Mentale (%)',
      '4. Finance & Social (%)',
      'Fiche Sportif U1',
      'Projet Final Coach',
      'C1 Perf',
      'C2 Alim/Nut',
      'C3 Régimes',
      'C4 Énergie/IMC',
      'C5 Nutriments',
      'C6 Critique/Projet'
    ].join(';');

    const rows = records.map((r) =>
      [
        sanitizeCsvCell(r.studentName),
        sanitizeCsvCell(r.studentEmail ?? ''),
        sanitizeCsvCell(r.studentClass),
        sanitizeCsvCell(r.units.unit1 ? `${r.units.unit1.scorePct}%` : '—'),
        sanitizeCsvCell(r.units.unit2 ? `${r.units.unit2.scorePct}%` : '—'),
        sanitizeCsvCell(r.units.unit3 ? `${r.units.unit3.scorePct}%` : '—'),
        sanitizeCsvCell(r.units.unit4 ? `${r.units.unit4.scorePct}%` : '—'),
        sanitizeCsvCell(r.units.unit5 ? `${r.units.unit5.scorePct}%` : '—'),
        sanitizeCsvCell(r.units.mod_sommeil_recup ? `${r.units.mod_sommeil_recup.scorePct}%` : '—'),
        sanitizeCsvCell(r.units.mod_mental ? `${r.units.mod_mental.scorePct}%` : '—'),
        sanitizeCsvCell(r.units.mod_finance ? `${r.units.mod_finance.scorePct}%` : '—'),
        sanitizeCsvCell(r.athleteSheet ? 'Remise' : 'Non'),
        sanitizeCsvCell(r.capstoneProject ? `Remis (${r.capstoneProject.athleteName})` : 'Non'),
        sanitizeCsvCell(r.competencies.C1?.level ?? 'non_evalue'),
        sanitizeCsvCell(r.competencies.C2?.level ?? 'non_evalue'),
        sanitizeCsvCell(r.competencies.C3?.level ?? 'non_evalue'),
        sanitizeCsvCell(r.competencies.C4?.level ?? 'non_evalue'),
        sanitizeCsvCell(r.competencies.C5?.level ?? 'non_evalue'),
        sanitizeCsvCell(r.competencies.C6?.level ?? 'non_evalue')
      ].join(';')
    );

    const csv = '\uFEFF' + [header, ...rows].join('\n');
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="progression_competences_4e.csv"');
    res.send(csv);
  });

  // Public: Submit student escape game completion
  app.post('/api/results', (req, res) => {
    const body = req.body;
    if (!body || typeof body !== 'object') {
      res.status(400).json({ error: 'Données invalides.' });
      return;
    }
    const studentName = typeof body.studentName === 'string' ? body.studentName.trim().slice(0, 80) : '';
    const studentEmail =
      typeof body.studentEmail === 'string' && body.studentEmail.includes('@')
        ? body.studentEmail.trim().toLowerCase().slice(0, 120)
        : undefined;
    const studentClass = typeof body.studentClass === 'string' ? body.studentClass.trim().slice(0, 40) : '';
    const parcoursId = body.parcoursId === 'A' || body.parcoursId === 'B' || body.parcoursId === 'C' ? body.parcoursId : null;
    const athleteName = typeof body.athleteName === 'string' ? body.athleteName.trim().slice(0, 80) : 'Non précisé';

    if (studentName.length < 2 || studentClass.length < 1 || !parcoursId) {
      res.status(400).json({ error: 'Nom, classe ou parcours manquant.' });
      return;
    }

    const unlockedCount = Math.min(5, Math.max(0, Number(body.unlockedCount ?? 0)));
    const totalCadenas = Math.min(5, Math.max(1, Number(body.totalCadenas ?? 5)));
    const errorsCount = Math.min(200, Math.max(0, Number(body.errorsCount ?? 0)));
    const elapsedSec = Math.min(14400, Math.max(1, Number(body.elapsedSec ?? 1)));
    const penaltySec = Math.min(14400, Math.max(0, Number(body.penaltySec ?? 0)));
    const officialSec = elapsedSec + penaltySec;
    const teacherScore20 = Math.min(20, Math.max(0, Number(Number(body.teacherScore20 ?? 0).toFixed(1))));

    const rawDetails = Array.isArray(body.cadenasDetails) ? body.cadenasDetails.slice(0, 5) : [];
    const cadenasDetails: StoredCadenasDetail[] = rawDetails.map((d: Record<string, unknown>) => ({
      cadenasId: Number(d?.cadenasId ?? 0),
      title: String(d?.title ?? '').slice(0, 100),
      errors: Math.min(50, Math.max(0, Number(d?.errors ?? 0))),
      unlocked: Boolean(d?.unlocked)
    }));

    const record: StudentResultRecord = {
      id: crypto.randomUUID(),
      studentName,
      studentEmail,
      studentClass,
      parcoursId,
      athleteName,
      unlockedCount,
      totalCadenas,
      errorsCount,
      elapsedSec,
      penaltySec,
      officialSec,
      teacherScore20,
      cadenasDetails,
      submittedAt: new Date().toISOString()
    };

    const existing = readJsonFile<StudentResultRecord[]>(RESULTS_FILE, []);
    const updated = [record, ...existing].slice(0, 1000);
    writeJsonFile(RESULTS_FILE, updated);

    res.status(201).json({ ok: true, id: record.id });
  });

  // Protected: List student escape results
  app.get('/api/results', requireTeacherAuth, (_req, res) => {
    const records = readJsonFile<StudentResultRecord[]>(RESULTS_FILE, []);
    res.json(records);
  });

  // Protected: Export Escape Game CSV
  app.get('/api/results/csv', requireTeacherAuth, (_req, res) => {
    const records = readJsonFile<StudentResultRecord[]>(RESULTS_FILE, []);
    const header = [
      'Date',
      'Élève',
      'Email',
      'Classe',
      'Parcours',
      'Athlète attribué',
      'Cadenas débloqués',
      'Erreurs',
      'Temps réel (s)',
      'Pénalités (s)',
      'Chrono officiel (s)',
      'Note indicative /20'
    ].join(';');

    const rows = records.map((r) =>
      [
        sanitizeCsvCell(new Date(r.submittedAt).toLocaleString('fr-CA')),
        sanitizeCsvCell(r.studentName),
        sanitizeCsvCell(r.studentEmail ?? ''),
        sanitizeCsvCell(r.studentClass),
        sanitizeCsvCell(`Parcours ${r.parcoursId}`),
        sanitizeCsvCell(r.athleteName ?? ''),
        sanitizeCsvCell(`${r.unlockedCount}/${r.totalCadenas}`),
        sanitizeCsvCell(r.errorsCount),
        sanitizeCsvCell(r.elapsedSec),
        sanitizeCsvCell(r.penaltySec),
        sanitizeCsvCell(r.officialSec),
        sanitizeCsvCell(r.teacherScore20)
      ].join(';')
    );

    const csv = '\uFEFF' + [header, ...rows].join('\n');
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="resultats_escape_4e.csv"');
    res.send(csv);
  });

  app.delete('/api/results', requireTeacherAuth, (_req, res) => {
    writeJsonFile(RESULTS_FILE, []);
    res.json({ ok: true });
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa'
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('/{*splat}', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
