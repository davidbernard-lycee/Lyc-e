export type AthleteSex = 'M' | 'F';
export type ParcoursId = 'A' | 'B' | 'C';

export type UnitId = 'unit1' | 'unit2' | 'unit3' | 'unit4' | 'unit5';
export type ThematicModuleId = 'mod_sommeil_recup' | 'mod_mental' | 'mod_finance';
export type ModuleProgressId = UnitId | ThematicModuleId;
export type CurriculumGateId = UnitId | ThematicModuleId | 'escape' | 'project';

export type CompetencyId = 'C1' | 'C2' | 'C3' | 'C4' | 'C5' | 'C6';
export type CompetencyLevel = 'non_evalue' | 'en_cours' | 'maitrise' | 'depasse';

export interface CompetencyDefinition {
  id: CompetencyId;
  code: string;
  title: string;
  unitLabel: string;
  description: string;
}

export interface DietaryRegimeInfo {
  id: string;
  name: string;
  englishName: string;
  category: 'choix' | 'biologique';
  athletesConcerned: string[];
  origin: string;
  excluded: string;
  allowed: string;
  keyPoint: string;
}

export interface AthleteProfile {
  id: string;
  ficheNumber?: number;
  name: string;
  age: number;
  sex: AthleteSex;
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

export interface TeacherConfig {
  activeCadenasIds: number[];
  parcoursAssignment: 'auto' | ParcoursId | 'choice';
  penaltyCooldownSec: number;
  penaltyTimeSec: number;
  showScoreToStudent: boolean;
  classes: string[];
  unlockedGates: CurriculumGateId[];
  allowGuestMode: boolean;
  teacherEmails: string[];
  heroImageUrl?: string;
  showAthleteProfilesToStudents?: boolean;
  showAthleteEnergyToStudents?: boolean;
}

export interface ClassroomStudentEntry {
  name: string;
  email: string;
}

export interface ClassroomRoster {
  courseId: string;
  courseName: string;
  section?: string;
  syncedAt: string;
  students: ClassroomStudentEntry[];
}

export interface StudentAthleteSheet {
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
}

export interface CapstoneProjectSubmission {
  athleteId: string;
  athleteName: string;
  perfDiagnosis: string;
  budgetTaxCalc: string;
  regimeAnalysis: string;
  energyMacrosPlan: string;
  competitionMenu: string;
  submittedAt: string;
}

export interface UnitProgressEntry {
  unitId: ModuleProgressId;
  completedQuestions: number;
  totalQuestions: number;
  correctFirstTry: number;
  scorePct: number;
  completed: boolean;
  completedExerciseIds?: string[];
  updatedAt: string;
}

export interface CompetencyValidation {
  level: CompetencyLevel;
  teacherComment: string;
  validatedAt?: string;
  autoSuggested?: CompetencyLevel;
}

export interface StudentProgressRecord {
  studentKey: string;
  studentEmail?: string;
  studentName: string;
  studentClass: string;
  assignedAthleteId?: string;
  units: Partial<Record<ModuleProgressId, UnitProgressEntry>>;
  athleteSheet?: StudentAthleteSheet;
  capstoneProject?: CapstoneProjectSubmission;
  competencies: Partial<Record<CompetencyId, CompetencyValidation>>;
  updatedAt: string;
}

export type ChallengeType =
  | 'binary-sort'
  | 'sequence-order'
  | 'label-detective'
  | 'energy-calculator'
  | 'mcq'
  | 'macro-match'
  | 'meal-builder'
  | 'myth-buster'
  | 'menu-compromise';

export type InteractiveExerciseType =
  | 'binary-sort'
  | 'sequence-order'
  | 'label-detective'
  | 'athlete-regime-audit'
  | 'energy-calculator'
  | 'macro-match'
  | 'number-input'
  | 'slider-challenge'
  | 'perf-two-phases'
  | 'mcq';

export type PerformancePhaseId =
  | 'sous-entrainement'
  | 'equilibre'
  | 'affutage'
  | 'surentrainement';

export interface InteractiveExercise {
  id: string;
  type: InteractiveExerciseType;
  competencyId: CompetencyId;
  title: string;
  prompt: string;
  explanation: string;
  // binary-sort
  leftBucketLabel?: string;
  rightBucketLabel?: string;
  sortCards?: { id: string; label: string; correctBucket: 'left' | 'right' }[];
  // sequence-order
  sequenceSteps?: { id: string; label: string; correctIndex: number }[];
  // label-detective
  labelDuel?: {
    productA: {
      name: string;
      servingSize?: string;
      marketing?: string;
      volumeOrWeight: string;
      portions: number;
      sugarPerPortionG: number;
      proteinPerPortionG?: number;
      priceCad?: number;
    };
    productB: {
      name: string;
      servingSize?: string;
      marketing?: string;
      volumeOrWeight: string;
      portions: number;
      sugarPerPortionG: number;
      proteinPerPortionG?: number;
      priceCad?: number;
    };
    expectedTotalSugarA: number;
    expectedTotalSugarB?: number;
    expectedCubesA?: number;
    verdictOptions: { id: string; label: string }[];
    correctVerdictId: string;
  };
  // athlete-regime-audit
  regimeAuditCases?: {
    id: string;
    athleteName: string;
    sport: string;
    regimeName: string;
    categoryExpected: 'choix' | 'biologique';
    options: { id: string; label: string }[];
    correctOptionId: string;
  }[];
  // energy-calculator
  energyProblem?: {
    athleteName: string;
    formulaText: string;
    expectedMb: number;
    mbTolerance: number;
    expectedDej: number;
    dejTolerance: number;
    intakeKcal: number;
    expectedBalance: 'excedentaire' | 'equilibre' | 'deficitaire';
  };
  // macro-match
  matchPairs?: {
    id: string;
    label: string;
    options: string[];
    correctOption: string;
  }[];
  // number-input
  numberProblem?: {
    unitLabel: string;
    hint: string;
    expectedValue: number;
    tolerance: number;
  };
  // slider-challenge
  sliderProblem?: {
    mode: 'perf-tapering' | 'sleep-recup' | 'mental-zone';
    targetDescription: string;
  };
  // perf-two-phases
  twoPhasesProblem?: {
    cases: {
      id: string;
      title: string;
      scenario: string;
      expectedValue: number;
      tolerance: number;
      expectedPhase: PerformancePhaseId;
    }[];
  };
  // mcq
  mcqOptions?: { id: string; label: string }[];
  correctMcqId?: string;
}

export interface SortItem {
  id: string;
  label: string;
  correctBucket: 'alimentation' | 'nutrition';
}

export interface SequenceStep {
  id: string;
  label: string;
  correctIndex: number;
}

export interface McqOption {
  id: string;
  label: string;
}

export interface MacroMatchRow {
  id: string;
  nutrient: string;
  role: string;
  options: string[];
  correctOption: string;
}

export interface MealFoodItem {
  id: string;
  name: string;
  role: 'Énergie (Glucides)' | 'Réparation (Protéines)' | 'Hydratation' | 'Piège à éliminer';
  note: string;
  isValid: boolean;
}

export interface MythClaim {
  id: string;
  source: string;
  claim: string;
  isTrue: boolean;
}

export interface CompromiseOption {
  id: string;
  title: string;
  cost: string;
  time: string;
  items: string[];
  isOptimal: boolean;
}

export interface ChallengeItem {
  id: string;
  type: ChallengeType;
  title: string;
  prompt: string;
  nudgeOnError: string;
  explanation: string;
  sortItems?: SortItem[];
  sequenceItems?: SequenceStep[];
  labelData?: {
    productA: {
      name: string;
      marketingClaim: string;
      totalWeightLabel: string;
      portionsCount: number;
      sugarPerPortionG: number;
      proteinPerPortionG: number;
      priceCad: number;
    };
    productB: {
      name: string;
      marketingClaim: string;
      totalWeightLabel: string;
      portionsCount: number;
      sugarPerPortionG: number;
      proteinPerPortionG: number;
      priceCad: number;
    };
    expectedTotalSugarA: number;
    expectedSugarCubesA: number;
    questionText: string;
    mcqOptions: McqOption[];
    correctMcqId: string;
  };
  energyCalcData?: {
    formulaHint: string;
    expectedMb: number;
    mbTolerance: number;
    expectedDej: number;
    dejTolerance: number;
    intakeKcal: number;
    expectedBalance: 'excedentaire' | 'equilibre' | 'deficitaire';
  };
  mcqOptions?: McqOption[];
  correctMcqId?: string;
  macroRows?: MacroMatchRow[];
  mealData?: {
    regimeName: string;
    items: MealFoodItem[];
    requiredCount: number;
  };
  mythClaims?: MythClaim[];
  compromiseData?: {
    scenario: string;
    options: CompromiseOption[];
  };
}

export interface CadenasModule {
  id: number;
  title: string;
  subtitle: string;
  competency: string;
  curriculumTag: string;
  athleteId: string;
  unlockDigit: string;
  introBrief: string;
  challenges: ChallengeItem[];
}

export interface ParcoursDefinition {
  id: ParcoursId;
  label: string;
  athleteId: string;
  tagline: string;
  cadenas: CadenasModule[];
}

export interface ChallengeRecord {
  challengeId: string;
  cadenasId: number;
  errorsCount: number;
  solvedOnFirstTry: boolean;
  unlocked: boolean;
}

export interface StudentSession {
  studentName: string;
  studentEmail?: string;
  studentClass: string;
  parcoursId: ParcoursId;
  assignedAthleteId: string;
  startedAt: number;
  finishedAt?: number;
  records: Record<string, ChallengeRecord>;
  unlockedCadenasIds: number[];
  totalErrors: number;
  penaltySec: number;
  vaultOpened: boolean;
}

export interface StoredStudentResult {
  id: string;
  studentName: string;
  studentEmail?: string;
  studentClass: string;
  parcoursId: ParcoursId;
  athleteName: string;
  unlockedCount: number;
  totalCadenas: number;
  errorsCount: number;
  elapsedSec: number;
  penaltySec: number;
  officialSec: number;
  teacherScore20: number;
  cadenasDetails: {
    cadenasId: number;
    title: string;
    errors: number;
    unlocked: boolean;
  }[];
  submittedAt: string;
}

export interface AuthUserState {
  uid: string;
  email: string;
  displayName: string;
  photoURL?: string;
  accessToken: string | null;
  idToken: string | null;
}
