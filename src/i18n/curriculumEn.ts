import {
  CompetencyDefinition,
  InteractiveExercise,
  ModuleProgressId
} from '../types/game';
import { COMPETENCIES, CURRICULUM_UNITS, CurriculumUnit } from '../data/units';
import { THEMATIC_MODULES, ThematicModuleDefinition } from '../data/thematicModules';
import { MODULE_EXERCISES } from '../data/exercises';
import { Lang } from './LanguageContext';

const COMPETENCIES_EN: Record<string, Partial<CompetencyDefinition>> = {
  C1: {
    title: 'Performance, Recovery & Ecosystem',
    unitLabel: 'Unit 1',
    description:
      'Explain the Performance = Potential × (Load ÷ Fatigue) equation, manage sleep, stress and sports budget.'
  },
  C2: {
    title: 'Eating vs Nutrition & Food Labels',
    unitLabel: 'Unit 2',
    description:
      'Distinguish external food choices from internal biological transformation, order the 6 stages and read labels.'
  },
  C3: {
    title: 'Dietary Regimes (Choice vs Constraint)',
    unitLabel: 'Unit 2',
    description:
      'Identify the 22 dietary regimes (cultural, ethical or medical) and build a safe meal free of excluded foods.'
  },
  C4: {
    title: 'Energy, BMR/TDEE Calculations & BMI Limits',
    unitLabel: 'Unit 3',
    description:
      'Calculate BMR (Schofield / Mifflin-St Jeor) and TDEE, analyze caloric balance and critique BMI limits.'
  },
  C5: {
    title: 'Essential Nutrients & Hydration',
    unitLabel: 'Unit 4',
    description:
      'Calculate macronutrients (g/kg/day), distinguish vitamins/minerals and adjust hydration during PE.'
  },
  C6: {
    title: 'Critical Thinking, Food Safety, Budget & Project',
    unitLabel: 'Unit 5 & Project',
    description:
      'Debunk misinformation, apply the cold chain, optimize food budget and deliver the 360° Coach Dossier.'
  }
};

export function getCompetencies(lang: Lang): CompetencyDefinition[] {
  if (lang === 'fr') return COMPETENCIES;
  return COMPETENCIES.map((c) => ({ ...c, ...(COMPETENCIES_EN[c.id] ?? {}) }));
}

const UNITS_EN: Record<string, Partial<CurriculumUnit>> = {
  unit1: {
    shortTitle: 'Unit 1',
    title: 'Sports Performance',
    subtitle:
      'Performance equation (Potential, Load, Fatigue), training phases, and building your own athlete profile.',
    lessons: [
      {
        title: 'The Performance Equation',
        summary: 'Performance = Potential × (Training Load ÷ Accumulated Fatigue)',
        highlights: [
          'Potential: genetic background and long-term skills (slow evolution).',
          'Training Load: volume + intensity in the numerator (slow evolution).',
          'Accumulated Fatigue: sleep debt, stress, physical wear in the denominator (changes rapidly).'
        ]
      },
      {
        title: 'Undertraining, Tapering & Overtraining',
        summary: 'How the three variables interact before competition',
        highlights: [
          'Undertraining: load is too low; potential stagnates or drops.',
          'Tapering (Peak Form): volume decreases 1–2 weeks before race day → fatigue drops fast, Load/Fatigue ratio peaks.',
          'Overload / Overtraining: fatigue rises faster than fitness gains → drop in performance and injury risk.'
        ]
      }
    ]
  },
  unit2: {
    shortTitle: 'Unit 2 · Eating vs Nutrition',
    title: 'Eating, Nutrition & Diets',
    subtitle:
      'Distinguish food choice from internal transformation, order biological steps, decode labels, and analyze diets.',
    lessons: [
      {
        title: 'Eating vs Nutrition',
        summary: 'External voluntary choice vs internal transformation',
        highlights: []
      },
      {
        title: 'Food Labels & Servings',
        summary: 'Compare serving size, package volume, and ingredient lists',
        highlights: []
      },
      {
        title: 'Dietary Regimes',
        summary: 'Cultural or personal choice vs biological constraint',
        highlights: []
      }
    ]
  },
  unit3: {
    shortTitle: 'Unit 3 · Body Energy',
    title: 'Calories, Metabolism & Regulation',
    subtitle:
      'Calculate BMR and TDEE (Schofield / Mifflin-St Jeor), analyze energy balance and understand why BMI alone is limited.',
    lessons: [
      {
        title: 'Calories & Daily Energy Needs',
        summary: 'Energy breakdown, basal metabolic rate (BMR), and TDEE',
        highlights: []
      },
      {
        title: 'Body Composition & BMI Limits',
        summary: 'Influencing factors, body composition, and critical analysis',
        highlights: []
      }
    ]
  },
  unit4: {
    shortTitle: 'Unit 4 · Essential Nutrients',
    title: 'Macros, Micronutrients & Hydration',
    subtitle:
      'g/kg/day calculations by sport, water/fat-soluble vitamins, minerals vs trace elements, and PE hydration strategy.',
    lessons: []
  },
  unit5: {
    shortTitle: 'Unit 5 · Critical Thinking & Budget',
    title: 'Fact or TikTok, Food Safety & Real Meals',
    subtitle:
      'Check sources, apply the cold chain, and balance cost, time and health in real teen life.',
    lessons: [
      {
        title: 'Source Detective & Social Media Myths',
        summary: 'Tell public health sources (Health Canada, dietitians) apart from sponsored content',
        highlights: [
          'Beware “miracle” claims, “no added sugar” marketed as 0 kcal, and vitamin megadoses.'
        ]
      },
      {
        title: 'Food Safety, Sustainability & Cost/Time Balance',
        summary: 'Adapt choices to real life without food anxiety',
        highlights: [
          'Keep the cold chain in lunchboxes (ice pack), wash hands, use reusable bottles and containers.',
          'Positive mindset: add fruit, water and affordable protein even on a $7–$10 budget.'
        ]
      }
    ]
  }
};

export function getCurriculumUnits(lang: Lang): CurriculumUnit[] {
  if (lang === 'fr') return CURRICULUM_UNITS;
  return CURRICULUM_UNITS.map((u) => ({ ...u, ...(UNITS_EN[u.id] ?? {}) }));
}

const THEMATIC_EN: Record<string, Partial<ThematicModuleDefinition>> = {
  mod_sommeil_recup: {
    title: 'Sleep & Active Recovery',
    shortSubtitle: '8–10h sleep, screen cutoff, light post-effort movement, rest days and tapering.',
    statusNote: '5 sequential interactive exercises · Validates C1',
    competencyTag: 'C1 · Sleep & Recovery',
    lessons: [
      {
        title: 'Sleep (8–10h) & Screen Cutoff',
        summary: 'Muscle repair, hormone balance and motor skill consolidation',
        highlights: [
          'At age 13–14, 8 to 10 hours of sleep per night support growth, muscle repair and motor learning.',
          'Blue light and late notifications delay sleep onset and increase Accumulated Fatigue.'
        ]
      },
      {
        title: 'Active Recovery, Rest Days & Tapering',
        summary: 'Boost blood flow without creating extra muscle damage',
        highlights: [
          'After an intense game, light movement (walking, easy cycling, stretching) speeds up recovery.',
          'Scheduled rest days and tapering before race day cut fatigue while preserving training gains.'
        ]
      }
    ]
  },
  mod_mental: {
    title: 'Mental Health',
    shortSubtitle: 'Pre-competition stress regulation, focus routines and social media pressure.',
    statusNote: '5 sequential interactive exercises · Validates C1',
    competencyTag: 'C1 · Mental Health & Pressure',
    lessons: [
      {
        title: 'Managing Pre-Competition Stress',
        summary: 'Neither under-activated nor tense: the optimal arousal zone',
        highlights: [
          'Moderate activation sharpens reaction speed and focus; excessive pressure causes tension and errors.',
          'Controlled breathing and focusing on execution bring stress back into the optimal zone.'
        ]
      },
      {
        title: 'Social Media & Mental Load',
        summary: 'Visibility vs constant comparisons and public comments',
        highlights: [
          'Social media helps sponsors and fans connect, yet amplifies comparison and mental fatigue.',
          'Setting offline periods at night protects self-esteem and sleep quality.'
        ]
      }
    ]
  },
  mod_finance: {
    title: 'Financial & Social Ecosystem',
    shortSubtitle: 'Income pyramid (sport, level, gender), simplified S31 tax, sports budget and dual career.',
    statusNote: '5 sequential interactive exercises · Validates C1 & C6',
    competencyTag: 'C1 & C6 · Sports Ecosystem',
    lessons: [
      {
        title: 'Income Pyramid & Reality Across 20 Profiles',
        summary: 'Same training hours, huge income gaps by sport and gender',
        highlights: [
          'Only a small media-backed elite earns millions; most semi-pros (Profiles 9–15) hold a day job.',
          'Comparing Profiles 1–2, 3–4 and 5–6 shows wide gender pay gaps for equal training hours.'
        ]
      },
      {
        title: 'S31 Tax, Sports Budget & Career Transition',
        summary: 'Calculate real net income and fund your sport sustainably',
        highlights: [
          'Gross salary is taxed (~45% France, ~48% Canada): real budgets always start from net income.',
          'Saving and building a dual career (school/job) protect athletes after injury or retirement.'
        ]
      }
    ]
  }
};

export function getThematicModules(lang: Lang): ThematicModuleDefinition[] {
  if (lang === 'fr') return THEMATIC_MODULES;
  return THEMATIC_MODULES.map((m) => ({ ...m, ...(THEMATIC_EN[m.id] ?? {}) }));
}

const EXERCISES_EN: Record<string, Partial<InteractiveExercise>> = {
  'u1-ex1': {
    title: 'Workshop 1 · Dialing in Tapering Before a Final',
    prompt:
      'A swimmer has a fixed Potential of 85/100. Adjust her Training Load and Accumulated Fatigue to reach a Performance Index of at least 150 while avoiding undertraining and overtraining.',
    explanation:
      'Well done! Before a major race, keeping solid training load while driving fatigue down maximizes the Load/Fatigue ratio on competition day.',
    sliderProblem: {
      mode: 'perf-tapering',
      targetDescription: 'Goal: Performance Index ≥ 150 in the tapering zone.'
    }
  },
  'u1-ex2': {
    title: 'Workshop 2 · Slow Evolution vs Changes Rapidly',
    prompt:
      'In Performance = Potential × (Load ÷ Fatigue), sort each variable or event by how quickly it changes.',
    explanation:
      'Potential and training load adaptations evolve slowly (months/years), whereas Fatigue changes rapidly with sleep or stress.',
    leftBucketLabel: 'Slow evolution',
    rightBucketLabel: 'Changes rapidly',
    sortCards: [
      { id: 'u1-s1', label: 'Genetic potential and technique built over 5 years', correctBucket: 'left' },
      { id: 'u1-s2', label: 'Two consecutive nights with only 5.5 hours of sleep', correctBucket: 'right' },
      { id: 'u1-s3', label: 'Spike in stress and tension the night before a final', correctBucket: 'right' },
      { id: 'u1-s4', label: 'Gradual endurance gains across a full season', correctBucket: 'left' },
      { id: 'u1-s5', label: 'Rapid fatigue drop after 48 hours of targeted rest', correctBucket: 'right' },
      { id: 'u1-s6', label: 'Long-term bone and muscular adaptation in an athlete', correctBucket: 'left' }
    ]
  },
  'u1-ex3': {
    title: 'Workshop 3 · Timeline of a Successful Season Build',
    prompt:
      'Put the 5 seasonal phases leading up to Peak Form on competition day in chronological order.',
    explanation:
      'Start gradually, build Training Load, adjust when Fatigue rises, taper 1–2 weeks out, and peak on Race Day.',
    sequenceSteps: [
      { id: 'u1-seq-1', label: 'Gradual return at low load to re-adapt tendons', correctIndex: 0 },
      { id: 'u1-seq-2', label: 'Intensive development block to raise useful Load', correctIndex: 1 },
      { id: 'u1-seq-3', label: 'Spotting early overload and adding a recovery day', correctIndex: 2 },
      { id: 'u1-seq-4', label: 'Tapering: lowering volume to clear Accumulated Fatigue', correctIndex: 3 },
      { id: 'u1-seq-5', label: 'Race Day: Load stays high & Fatigue low → Peak Form', correctIndex: 4 }
    ]
  },
  'u1-ex4': {
    title: 'Workshop 4 · Calculate the Index & Identify Both Phases',
    prompt:
      'A runner has a Potential of 90. For each situation below, calculate his Performance Index using Potential × (Load ÷ Fatigue), then identify which training phase he is in.',
    explanation:
      'Case 1: 90 × (60 ÷ 75) = 72 — fatigue exceeds load significantly (Overtraining). Case 2: 90 × (60 ÷ 50) = 108 — fatigue is controlled relative to load (Balanced phase).',
    twoPhasesProblem: {
      cases: [
        {
          id: 'u1-p1',
          title: 'Calculation 1 · Heavy week with no recovery',
          scenario: 'Potential = 90 · Training Load = 60 · Accumulated Fatigue = 75',
          expectedValue: 72,
          tolerance: 1,
          expectedPhase: 'surentrainement'
        },
        {
          id: 'u1-p2',
          title: 'Calculation 2 · After sleep & recovery adjustments',
          scenario: 'Potential = 90 · Training Load = 60 · Accumulated Fatigue = 50',
          expectedValue: 108,
          tolerance: 1,
          expectedPhase: 'equilibre'
        }
      ]
    }
  },
  'u1-ex5': {
    title: 'Workshop 5 · Coach Diagnosis',
    prompt:
      'An athlete suddenly doubles training volume while still sleeping only 6.5 hours a night. After 3 weeks, race times get slower. Which explanation matches the equation?',
    explanation:
      'The denominator (Accumulated Fatigue) rose faster than fitness gains: the Load/Fatigue ratio drops — that is overtraining.',
    mcqOptions: [
      {
        id: 'u1-q5-a',
        label: 'Accumulated Fatigue rose faster than fitness gains: overtraining causes the Load / Fatigue ratio to drop'
      },
      { id: 'u1-q5-b', label: 'Their genetic Potential shrank by half in three weeks' },
      { id: 'u1-q5-c', label: 'They are currently in pre-competition tapering' },
      { id: 'u1-q5-d', label: 'Their training load is still too low (undertraining)' }
    ]
  },
  'u2-ex1': {
    title: 'Game 1 · Eating vs Nutrition',
    prompt:
      'Sort these 6 situations into the right column: Eating or Nutrition.',
    explanation:
      'Choices driven by price, taste, culture or ads belong to Eating; chemical and cellular processing belongs to Nutrition.',
    leftBucketLabel: 'Eating',
    rightBucketLabel: 'Nutrition',
    sortCards: [
      { id: 'u2-s1', label: 'Comparing the price per kg of two oat boxes', correctBucket: 'left' },
      { id: 'u2-s2', label: 'Enzymes breaking starch molecules down into glucose', correctBucket: 'right' },
      { id: 'u2-s3', label: 'Choosing a pork-free meal for family or religious reasons', correctBucket: 'left' },
      { id: 'u2-s4', label: 'Amino acids crossing the small intestine wall', correctBucket: 'right' },
      { id: 'u2-s5', label: 'Being tempted by a fast-food billboard outside school', correctBucket: 'left' },
      { id: 'u2-s6', label: 'Rebuilding glycogen stores inside muscle fibers', correctBucket: 'right' }
    ]
  },
  'u2-ex2': {
    title: 'Game 2 · The Engine Relay on a Chicken & Rice Bowl',
    prompt:
      'Order the exact 6 biological steps that turn this post-game meal into usable muscle energy.',
    explanation:
      'The sequence is always: Ingestion → Digestion → Absorption → Transport → Assimilation → Excretion.',
    sequenceSteps: [
      { id: 'u2-seq-1', label: 'Ingestion: chewing a bite of rice and chicken', correctIndex: 0 },
      { id: 'u2-seq-2', label: 'Digestion: mechanical & chemical breakdown in stomach and duodenum', correctIndex: 1 },
      { id: 'u2-seq-3', label: 'Absorption: crossing intestinal villi into capillaries', correctIndex: 2 },
      { id: 'u2-seq-4', label: 'Transport: carrying nutrients through the bloodstream', correctIndex: 3 },
      { id: 'u2-seq-5', label: 'Assimilation: using glucose and amino acids inside muscle cells', correctIndex: 4 },
      { id: 'u2-seq-6', label: 'Excretion: eliminating undigested residues and metabolic waste', correctIndex: 5 }
    ]
  },
  'u2-ex3': {
    title: 'Activity 3 · Food Label Comparison',
    prompt:
      'Compare the total weight of sugar in Package A (“Turbo-Volt Pro”) and Package B (“Low-Sugar Cocoa Milk”) using the serving size and package volume.',
    explanation:
      'Watch the number of servings per package: Product A = 2 servings × 18 g = 36 g total sugar in the 500 mL bottle, vs 1 serving × 11 g = 11 g in the 250 mL Product B.',
    labelDuel: {
      productA: {
        name: '“Turbo-Volt Pro” Drink',
        servingSize: '250 mL',
        volumeOrWeight: '500 mL (2 servings)',
        portions: 2,
        sugarPerPortionG: 18
      },
      productB: {
        name: 'Low-Sugar Cocoa Milk (or Fortified Soy)',
        servingSize: '250 mL',
        volumeOrWeight: '250 mL (1 serving)',
        portions: 1,
        sugarPerPortionG: 11
      },
      expectedTotalSugarA: 36,
      expectedTotalSugarB: 11,
      verdictOptions: [
        { id: 'vd-a', label: 'Product A contains less sugar per package than Product B' },
        {
          id: 'vd-b',
          label: 'Product B contains less sugar per package than Product A'
        },
        { id: 'vd-c', label: 'Both packages contain the exact same weight of sugar' }
      ],
      correctVerdictId: 'vd-b'
    }
  },
  'u2-ex4': {
    title: 'Activity 4 · Athlete Diet Audit',
    prompt:
      'Using the profiles of Malick Diarra, Amélie Girard and Ophélie Marchand, distinguish cultural choice vs biological constraint and pick the safe meal tray for each.',
    explanation:
      'Halal and Kosher are religious/cultural choices with strict rules (no pork gelatin, no meat+dairy mix in kosher); celiac disease is an autoimmune biological constraint against gluten.',
    regimeAuditCases: [
      {
        id: 'reg-malick',
        athleteName: 'Malick Diarra (Basketball)',
        sport: 'Basketball · 2.21 m · 104 kg',
        regimeName: 'Halal',
        categoryExpected: 'choix',
        options: [
          { id: 'm-opt-1', label: 'Serve energy gummies containing pork gelatin' },
          { id: 'm-opt-2', label: 'Serve brown rice, certified halal chicken, grilled vegetables & dates' },
          { id: 'm-opt-3', label: 'Eliminate all dairy and bread for medical reasons' }
        ],
        correctOptionId: 'm-opt-2'
      },
      {
        id: 'reg-amelie',
        athleteName: 'Amélie Girard (Soccer)',
        sport: 'Soccer · Semi-pro Québec',
        regimeName: 'Celiac disease (gluten-free)',
        categoryExpected: 'biologique',
        options: [
          { id: 'a-opt-1', label: 'Serve a large bowl of whole-wheat pasta with barley sauce' },
          {
            id: 'a-opt-2',
            label: 'Swap for basmati rice or quinoa + fish + vegetables (zero wheat/barley/rye trace)'
          },
          { id: 'a-opt-3', label: 'Peel off the bread crust from a wheat sandwich right before eating' }
        ],
        correctOptionId: 'a-opt-2'
      },
      {
        id: 'reg-ophelie',
        athleteName: 'Ophélie Marchand (Ice Hockey)',
        sport: 'Ice Hockey · Women’s Pro',
        regimeName: 'Kosher',
        categoryExpected: 'choix',
        options: [
          { id: 'o-opt-1', label: 'Serve a kosher beef cutlet with a large glass of milk at the same meal' },
          { id: 'o-opt-2', label: 'Serve a cheeseburger with sautéed shrimp' },
          {
            id: 'o-opt-3',
            label: 'Keep dairy and meat separate: certified salmon + rice + salad, no pork or shellfish'
          }
        ],
        correctOptionId: 'o-opt-3'
      }
    ]
  },
  'u2-ex5': {
    title: 'Quiz 5 · Labels & Ultra-Processed Foods',
    prompt:
      'Based on the Canadian study cited in class (Moubarac, 2025), which supermarket habit best protects health and performance?',
    explanation:
      'Ultra-processed foods pack hidden sugars, additives and salt; reading the ingredient list and choosing minimally processed whole foods makes the difference.',
    mcqOptions: [
      { id: 'u2-q5-a', label: 'Rely only on front-of-pack “ORGANIC” or “High Protein” slogans' },
      {
        id: 'u2-q5-b',
        label: 'Read the ingredient list (length, additives) and favor whole or minimally processed foods'
      },
      { id: 'u2-q5-c', label: 'Always buy the most expensive item since price guarantees zero added sugar' },
      { id: 'u2-q5-d', label: 'Never check the number of servings per package' }
    ]
  },
  'u3-ex1': {
    title: 'Workshop 1 · Where Does Your Daily Energy Go?',
    prompt: 'Match each share of Total Daily Energy Expenditure (TDEE) to its biological function.',
    explanation:
      'Around 70% keeps vital organs running at rest (BMR), 20% fuels physical movement, and 10% covers digestion and body heat.',
    matchPairs: [
      {
        id: 'u3-m1',
        label: 'Pumping blood, breathing and powering the brain at rest',
        options: ['~10% Digestion & thermoregulation', '~70% Basal Metabolic Rate (BMR)', '~20% Physical activity'],
        correctOption: '~70% Basal Metabolic Rate (BMR)'
      },
      {
        id: 'u3-m2',
        label: 'Running in PE, climbing stairs and club training',
        options: ['~70% Basal Metabolic Rate (BMR)', '~20% Physical activity', '~10% Digestion & thermoregulation'],
        correctOption: '~20% Physical activity'
      },
      {
        id: 'u3-m3',
        label: 'Digesting food and regulating body temperature at 37 °C',
        options: ['~20% Physical activity', '~10% Digestion & thermoregulation', '~70% Basal Metabolic Rate (BMR)'],
        correctOption: '~10% Digestion & thermoregulation'
      }
    ]
  },
  'u3-ex2': {
    title: 'Workshop 2 · Calculate BMR & TDEE for Maude Tremblay (Profile 2)',
    prompt:
      'Maude Tremblay (19 yrs, Female, 65 kg, 178 cm, PAL 2.1) eats 2,700 kcal today. Calculate her adult BMR (Mifflin-St Jeor), TDEE, and energy balance.',
    explanation:
      'BMR = 10×65 + 6.25×178 − 5×19 − 161 ≈ 1507 kcal. TDEE = 1507 × 2.1 ≈ 3164 kcal. At 2,700 kcal, she is in deficit (−464 kcal)!',
    energyProblem: {
      athleteName: 'Maude Tremblay (19 yrs · F · 65 kg · 178 cm · PAL 2.1)',
      formulaText: 'Female BMR (Mifflin-St Jeor) = (10 × Weight) + (6.25 × Height cm) − (5 × Age) − 161 ; TDEE = BMR × PAL',
      expectedMb: 1507,
      mbTolerance: 25,
      expectedDej: 3164,
      dejTolerance: 50,
      intakeKcal: 2700,
      expectedBalance: 'deficitaire'
    }
  },
  'u3-ex3': {
    title: 'Workshop 3 · Modifiable vs Non-Modifiable Factors',
    prompt: 'Sort the 6 factors that shape body size and composition.',
    explanation:
      'We can influence physical activity, sleep, food quality and stress; genetics, age and puberty timing cannot be changed.',
    leftBucketLabel: 'Modifiable through habits',
    rightBucketLabel: 'Non-modifiable (biology)',
    sortCards: [
      { id: 'u3-f1', label: 'Genetic traits inherited from parents', correctBucket: 'right' },
      { id: 'u3-f2', label: 'Weekly physical activity and PE hours', correctBucket: 'left' },
      { id: 'u3-f3', label: 'Biological stage of puberty at ages 13–14', correctBucket: 'right' },
      { id: 'u3-f4', label: 'Consistent sleep schedule each week', correctBucket: 'left' },
      { id: 'u3-f5', label: 'Chronological age and biological sex', correctBucket: 'right' },
      { id: 'u3-f6', label: 'Daily food choices (whole vs ultra-processed)', correctBucket: 'left' }
    ]
  },
  'u3-ex4': {
    title: 'Workshop 4 · The 3 Scientific Flaws of BMI',
    prompt: 'Match each real-world athlete or teen case to the exact BMI limitation explaining it.',
    explanation:
      'BMI = Weight / Height² misses muscle density (+18% denser than fat), hidden visceral fat, and teen growth spurts.',
    matchPairs: [
      {
        id: 'u3-imc1',
        label: 'Malick Diarra (2.21 m, 104 kg very lean & muscular) or a rugby player has BMI > 25',
        options: [
          'Pubertal growth asynchrony',
          'Muscle is ~18% denser than fat',
          '“Skinny fat” (visceral fat)',
          'Daily shift caused only by hydration'
        ],
        correctOption: 'Muscle is ~18% denser than fat'
      },
      {
        id: 'u3-imc2',
        label: 'A sedentary person has a “normal” BMI of 21 but low muscle and organ fat',
        options: [
          'Muscle is ~18% denser than fat',
          '“Skinny fat” (visceral fat)',
          'Pubertal growth asynchrony',
          'Daily shift caused only by hydration'
        ],
        correctOption: '“Skinny fat” (visceral fat)'
      },
      {
        id: 'u3-imc3',
        label: 'In Grade 8, a student grows 9 cm in 6 months before muscle mass catches up',
        options: [
          '“Skinny fat” (visceral fat)',
          'Pubertal growth asynchrony',
          'Muscle is ~18% denser than fat',
          'Daily shift caused only by hydration'
        ],
        correctOption: 'Pubertal growth asynchrony'
      }
    ]
  },
  'u3-ex5': {
    title: 'Quiz 5 · Why 100 kcal ≠ 100 kcal?',
    prompt:
      'A student compares 100 kcal of almonds & raw veggies to 100 kcal of candy. Why is net absorbed energy not identical?',
    explanation:
      'Fiber and whole-food structure require digestive work and feed gut bacteria, while refined sugars absorb rapidly with minimal effort.',
    mcqOptions: [
      { id: 'u3-q5-a', label: 'Because sunlight destroys calories inside almonds' },
      { id: 'u3-q5-b', label: 'Because fiber requires energy to digest and part feeds the gut microbiota instead of being stored' },
      { id: 'u3-q5-c', label: 'Because candy contains zero carbohydrates' },
      { id: 'u3-q5-d', label: 'Because scales only measure water weight' }
    ]
  },
  'u4-ex1': {
    title: 'Workshop 1 · Roles of Nutrient Families',
    prompt: 'Match each macronutrient to its primary role in the body.',
    explanation:
      'Carbohydrates are the main fast and steady fuel for muscles and the brain; fats support energy reserves, hormones, and cell membranes; proteins build and repair muscle fibers.',
    matchPairs: [
      {
        id: 'u4-m1',
        label: 'Carbohydrates (pasta, rice, fruit)',
        options: [
          'Enzyme and mineral regulation',
          'Fast and steady fuel for muscles and brain',
          'Energy reserve and cell membranes',
          'Muscle fiber building and repair'
        ],
        correctOption: 'Fast and steady fuel for muscles and brain'
      },
      {
        id: 'u4-m2',
        label: 'Fats / Lipids (olive oil, nuts, avocado)',
        options: [
          'Energy reserve, hormones, and cell membranes',
          'Muscle fiber building and repair',
          'Blood transport and sweating only',
          'Fast and steady fuel for muscles and brain'
        ],
        correctOption: 'Energy reserve, hormones, and cell membranes'
      },
      {
        id: 'u4-m3',
        label: 'Proteins (eggs, fish, lentils)',
        options: [
          'Immediate explosive fuel only',
          'Muscle building and repair',
          'Direct bone hardness and hydration',
          'Energy reserve and hormones'
        ],
        correctOption: 'Muscle building and repair'
      }
    ]
  },
  'u4-ex2': {
    title: 'Workshop 2 · Calculate Carbs for Kiptoo Bett (Marathoner)',
    prompt:
      'Kiptoo Bett (marathoner, 56 kg) runs 200 km/week. His carb target is 6 to 9 g/kg/day. Calculate the MINIMUM daily grams of carbs he needs.',
    explanation: '56 kg × 6 g/kg = 336 g of carbs per day minimum (up to 504 g/day on peak volume days).',
    numberProblem: { unitLabel: 'g carbs / day (min)', hint: '56 × 6 = ?', expectedValue: 336, tolerance: 0 }
  },
  'u4-ex3': {
    title: 'Workshop 3 · Major Minerals vs Trace Elements',
    prompt: 'Sort each mineral by daily required amount: grams/hundreds of mg (Major mineral) or tiny amounts (Trace element).',
    explanation: 'Calcium, Sodium, Potassium and Magnesium are major minerals; Iron, Iodine and Zinc are trace elements.',
    leftBucketLabel: 'Major mineral (macro-mineral)',
    rightBucketLabel: 'Trace element (tiny amounts)',
    sortCards: [
      { id: 'u4-min1', label: 'Calcium (bone strength & muscle contraction)', correctBucket: 'left' },
      { id: 'u4-min2', label: 'Iron (oxygen transport via hemoglobin)', correctBucket: 'right' },
      { id: 'u4-min3', label: 'Sodium (fluid balance & sweat losses)', correctBucket: 'left' },
      { id: 'u4-min4', label: 'Iodine (thyroid function)', correctBucket: 'right' },
      { id: 'u4-min5', label: 'Potassium (nerve & muscle impulses)', correctBucket: 'left' },
      { id: 'u4-min6', label: 'Zinc (immune defense & healing)', correctBucket: 'right' }
    ]
  },
  'u4-ex4': {
    title: 'Workshop 4 · Common Deficiencies: Iron & Vitamins A, C, D',
    prompt: 'Match each concrete sign to the corresponding deficiency (Iron, Vitamin A, Vitamin C, or Vitamin D).',
    explanation:
      'Iron carries oxygen via hemoglobin; Vitamin A supports night vision; Vitamin C supports tissue healing and immunity; Vitamin D (linked to sunlight) helps bones absorb calcium.',
    matchPairs: [
      {
        id: 'u4-c1',
        label: 'Unusual fatigue during exercise and rapid shortness of breath: blood carries less oxygen to muscles',
        options: ['Iron deficiency', 'Vitamin A deficiency', 'Vitamin C deficiency', 'Vitamin D deficiency'],
        correctOption: 'Iron deficiency'
      },
      {
        id: 'u4-c2',
        label: 'Difficulty seeing well in dim light (night vision) and drier skin or eyes',
        options: ['Iron deficiency', 'Vitamin A deficiency', 'Vitamin C deficiency', 'Vitamin D deficiency'],
        correctOption: 'Vitamin A deficiency'
      },
      {
        id: 'u4-c3',
        label: 'Sensitive gums, fatigue, and slower healing (low intake of citrus fruit, kiwi, or bell peppers)',
        options: ['Iron deficiency', 'Vitamin A deficiency', 'Vitamin C deficiency', 'Vitamin D deficiency'],
        correctOption: 'Vitamin C deficiency'
      },
      {
        id: 'u4-c4',
        label: 'More fragile bones and lower muscle tone, especially in winter with little sunlight',
        options: ['Iron deficiency', 'Vitamin A deficiency', 'Vitamin C deficiency', 'Vitamin D deficiency'],
        correctOption: 'Vitamin D deficiency'
      }
    ]
  },
  'u4-ex5': {
    title: 'Quiz 5 · Pre-Game Fast-Food Combo Breakdown',
    prompt:
      'In the ~1,008 kcal fast-food combo analyzed in class (burger + fries + soda), what imbalance hurts an athlete needing muscle fuel?',
    explanation:
      'It consumes 43% of daily fat allowance for only ~22% of usable carbs, slowing stomach emptying before exercise.',
    mcqOptions: [
      { id: 'u4-q5-a', label: 'Too little total energy and zero fat' },
      { id: 'u4-q5-b', label: 'It uses 43% of daily fat needs while delivering only 22% of muscle-fuel carbs' },
      { id: 'u4-q5-c', label: 'Too much fiber and water-soluble vitamins' },
      { id: 'u4-q5-d', label: 'It replaces water effectively during PE class' }
    ]
  },
  'u4-ex6': {
    title: 'Workshop 6 · Smart Hydration Strategy in PE',
    prompt: 'Sort these 6 hydration habits around sports into smart habits or common mistakes.',
    explanation:
      'Good hydration means drinking plain water in small regular sips before thirst sets in, aiming for pale straw-colored urine, and avoiding sugary drinks or chugging huge amounts at once.',
    leftBucketLabel: 'Smart hydration habit',
    rightBucketLabel: 'Common mistake',
    sortCards: [
      {
        id: 'u4-hyd1',
        label: 'Drinking water before feeling very thirsty (thirst already signals mild dehydration)',
        correctBucket: 'left'
      },
      {
        id: 'u4-hyd2',
        label: 'Waiting until the end of the match and chugging 1.5 L all at once',
        correctBucket: 'right'
      },
      {
        id: 'u4-hyd3',
        label: 'Taking small regular sips every 15–20 minutes during exercise',
        correctBucket: 'left'
      },
      {
        id: 'u4-hyd4',
        label: 'Replacing plain water during PE class with soda or an energy drink',
        correctBucket: 'right'
      },
      {
        id: 'u4-hyd5',
        label: 'Using very pale straw-colored urine as a simple hydration check',
        correctBucket: 'left'
      },
      {
        id: 'u4-hyd6',
        label: 'Drinking nothing during practice to try to sweat less',
        correctBucket: 'right'
      }
    ]
  },
  'u5-ex1': {
    title: 'Workshop 1 · Reliable Science vs TikTok Myth',
    prompt: 'Sort these 6 online claims into science-backed facts or marketing myths.',
    explanation: 'Detox teas, “no added sugar = 0 kcal”, and blaming the 7 PM clock are classic nutrition myths.',
    leftBucketLabel: 'Science-backed',
    rightBucketLabel: 'Myth / Misleading marketing',
    sortCards: [
      { id: 'u5-m1', label: '“This fat-burner tea detoxes your liver in 48h without moving”', correctBucket: 'right' },
      { id: 'u5-m2', label: '“Eating carbs after an evening workout helps refill glycogen”', correctBucket: 'left' },
      { id: 'u5-m3', label: '“No added sugar means zero natural sugar and zero calories”', correctBucket: 'right' },
      { id: 'u5-m4', label: '“Very pale straw-colored urine is a simple sign of good hydration”', correctBucket: 'left' },
      { id: 'u5-m5', label: '“Doubling vitamin capsules doubles muscular strength”', correctBucket: 'right' },
      { id: 'u5-m6', label: '“Overall weekly variety matters more than one single perfect food”', correctBucket: 'left' }
    ]
  },
  'u5-ex2': {
    title: 'Workshop 2 · Lunchbox Food Safety Protocol',
    prompt: 'Order the 5 steps to pack and carry a cold home lunch (chicken, rice, raw veggies) safely until noon.',
    explanation: 'Wash hands → Chill cooked food → Seal airtight box → Add ice pack in insulated bag → Keep away from heat.',
    sequenceSteps: [
      { id: 'u5-seq1', label: 'Wash hands with soap for 20 seconds and clean the cutting board', correctIndex: 0 },
      { id: 'u5-seq2', label: 'Chill cooked chicken and rice in the fridge before packing', correctIndex: 1 },
      { id: 'u5-seq3', label: 'Pack into a sealed reusable airtight container', correctIndex: 2 },
      { id: 'u5-seq4', label: 'Place an ice pack right against the container in an insulated bag', correctIndex: 3 },
      { id: 'u5-seq5', label: 'Store bag away from heaters until lunchtime', correctIndex: 4 }
    ]
  },
  'u5-ex3': {
    title: 'Workshop 3 · Smart Pre-Tournament Budget Challenge',
    prompt:
      'You have $10 for lunch and pre-game snack. You buy oats/whole bread ($2.40), 2 boiled eggs & cheese ($2.60), and 2 bananas ($1.50), plus tap water ($0). How much money ($) do you save?',
    explanation: '2.40 + 2.60 + 1.50 = $6.50 spent. $10.00 − $6.50 = $3.50 saved while eating healthier than fast food!',
    numberProblem: { unitLabel: '$ saved', hint: '10 − (2.40 + 2.60 + 1.50)', expectedValue: 3.5, tolerance: 0.05 }
  },
  'u5-ex4': {
    title: 'Workshop 4 · Real-Life Trade-Off Referee',
    prompt: 'Match each daily constraint (time, tight budget, team bus travel like Étienne Roy) to the best realistic solution.',
    explanation: 'Simple, portable, affordable upgrades beat unrealistic perfection.',
    matchPairs: [
      {
        id: 'u5-c1',
        label: 'Only 10 minutes in the morning before the school bus',
        options: [
          'Skip breakfast and eat 3 candies at recess',
          'Prep an egg/chicken sandwich + 1 banana + water bottle the night before',
          'Cook a 45-minute hot meal'
        ],
        correctOption: 'Prep an egg/chicken sandwich + 1 banana + water bottle the night before'
      },
      {
        id: 'u5-c2',
        label: 'Tight grocery budget for protein and carbs',
        options: [
          'Buy $4.50 branded protein bars',
          'Combine eggs, chickpeas/lentils, oats and seasonal fruit',
          'Cut out all carbs to save money'
        ],
        correctOption: 'Combine eggs, chickpeas/lentils, oats and seasonal fruit'
      },
      {
        id: 'u5-c3',
        label: 'Cut plastic waste during PE trips and tournaments',
        options: [
          'Bring a reusable water bottle and washable lunchbox',
          'Buy 3 disposable bottles every practice',
          'Skip snacks altogether'
        ],
        correctOption: 'Bring a reusable water bottle and washable lunchbox'
      }
    ]
  },
  'u5-ex5': {
    title: 'Quiz 5 · Healthy Relationship with Food',
    prompt:
      'At an end-of-tournament team pizza party, which attitude reflects balanced food autonomy at age 13–14?',
    explanation:
      'Balance happens across the week: enjoy social meals guilt-free and include water, fruit and veggies at surrounding meals.',
    mcqOptions: [
      { id: 'u5-q5-a', label: 'Fast all next day to “punish” your body' },
      { id: 'u5-q5-b', label: 'Refuse every team meal all year long' },
      { id: 'u5-q5-c', label: 'Enjoy the meal calmly and balance with water, veggies and fruit across the week' },
      { id: 'u5-q5-d', label: 'Weigh every slice to the gram in front of teammates' }
    ]
  },
  'm2-ex1': {
    title: 'Workshop 1 · Calibrate a Recovery Week',
    prompt:
      'Set a Grade 8 athlete’s recovery profile: reach at least 8.5 hours of effective sleep WITHOUT evening screens AND keep at least 1 full rest day per week.',
    explanation: '8.5h+ screen-free sleep + at least 1 full rest day repair muscle tissue and drive down Accumulated Fatigue.',
    sliderProblem: {
      mode: 'sleep-recup',
      targetDescription: 'Effective sleep ≥ 8.5 h, screens off at night, and ≥ 1 full rest day.'
    }
  },
  'm2-ex2': {
    title: 'Workshop 2 · Speeds Recovery vs Increases Fatigue',
    prompt: 'Sort these 6 post-tournament habits by their effect on Accumulated Fatigue.',
    explanation: 'Light active recovery, hydration and dark quiet sleep reduce fatigue; late screens and non-stop max intensity worsen it.',
    leftBucketLabel: 'Helps the body recover',
    rightBucketLabel: 'Adds Accumulated Fatigue',
    sortCards: [
      { id: 'm2-s1', label: '20 min easy spin + calm stretching next day', correctBucket: 'left' },
      { id: 'm2-s2', label: 'Scrolling on phone in bed until 12:30 AM', correctBucket: 'right' },
      { id: 'm2-s3', label: 'Drinking water & sleeping 9 hours in a cool dark room', correctBucket: 'left' },
      { id: 'm2-s4', label: 'Training at max intensity 7 days a week with zero break', correctBucket: 'right' },
      { id: 'm2-s5', label: 'Scheduling a true rest day with no games or sprints', correctBucket: 'left' },
      { id: 'm2-s6', label: 'Drinking caffeinated soda at 9 PM right before bed', correctBucket: 'right' }
    ]
  },
  'm2-ex3': {
    title: 'Workshop 3 · Structure a Competition Week',
    prompt: 'Order the 5 days leading up to Saturday’s championship and Sunday’s cool-down.',
    explanation: 'Hard technical work early week → light active recovery → full rest before competition → Race Day → gentle cool-down.',
    sequenceSteps: [
      { id: 'm2-seq1', label: 'Tuesday: final high-intensity technical session of the week', correctIndex: 0 },
      { id: 'm2-seq2', label: 'Wednesday: light active recovery (25 min walk/mobility)', correctIndex: 1 },
      { id: 'm2-seq3', label: 'Friday: full rest + early bedtime (9h screen-free sleep)', correctIndex: 2 },
      { id: 'm2-seq4', label: 'Saturday: Race Day — compete with fresh nervous system', correctIndex: 3 },
      { id: 'm2-seq5', label: 'Sunday: rest or light walk and steady rehydration', correctIndex: 4 }
    ]
  },
  'm2-ex4': {
    title: 'Workshop 4 · Calculate Weekly Sleep Debt',
    prompt:
      'A teen athlete needs 9 hours of sleep per night (63 h/week). Monday to Friday (5 nights), they sleep only 7 hours due to late phone use. How many hours of sleep debt accumulate?',
    explanation: '(9 − 7) × 5 nights = 2 × 5 = 10 hours of sleep debt before the weekend even starts!',
    numberProblem: { unitLabel: 'hours of debt', hint: '(9 − 7) × 5 nights', expectedValue: 10, tolerance: 0 }
  },
  'm2-ex5': {
    title: 'Quiz 5 · Why Does Rest Boost Performance?',
    prompt:
      'Two swimmers train equally, but Swimmer B cuts volume 10 days before finals (tapering) while sleeping 9h. Why does Swimmer B break a personal record?',
    explanation: 'Fatigue drops rapidly while fitness gains stay high, raising the Load/Fatigue ratio.',
    mcqOptions: [
      { id: 'm2-q5-a', label: 'Because muscular fitness stays high while Fatigue drops rapidly' },
      { id: 'm2-q5-b', label: 'Because doing nothing for 10 days instantly increases bone density' },
      { id: 'm2-q5-c', label: 'Because sleep replaces the need for carbs on race morning' },
      { id: 'm2-q5-d', label: 'Because light training erases motor memory' }
    ]
  },
  'm3-ex1': {
    title: 'Workshop 1 · Find the Optimal Stress Zone',
    prompt:
      'An athlete enters finals under excessive pressure (80/100). Activate a regulation routine (breathing + social media cutoff) to bring regulated stress between 30 and 55/100.',
    explanation: 'Too low (<25) means sluggish focus; too high (>60) means tension. Between 30 and 55 keeps athletes sharp and calm.',
    sliderProblem: {
      mode: 'mental-zone',
      targetDescription: 'Regulated stress between 30 and 55 / 100 with routine active.'
    }
  },
  'm3-ex2': {
    title: 'Workshop 2 · Mental Resource vs Toxic Pressure',
    prompt: 'Sort these 6 situations into mental health supports or pressure overload factors.',
    explanation: 'Controllable process goals and offline time build confidence; nonstop comment reading and comparisons drain mental energy.',
    leftBucketLabel: 'Mental health resource',
    rightBucketLabel: 'Pressure / overload factor',
    sortCards: [
      { id: 'm3-s1', label: 'Reading critical comments on your post 15 min before a semifinal', correctBucket: 'right' },
      { id: 'm3-s2', label: 'Focusing on slow 4s / 6s breathing before the whistle', correctBucket: 'left' },
      { id: 'm3-s3', label: 'Constantly comparing yourself to “perfect” training clips online', correctBucket: 'right' },
      { id: 'm3-s4', label: 'Keeping close family and friends outside the sport', correctBucket: 'left' },
      { id: 'm3-s5', label: 'Setting a technical process goal rather than obsessing over opponents', correctBucket: 'left' },
      { id: 'm3-s6', label: 'Hiding mental exhaustion out of fear of losing your roster spot', correctBucket: 'right' }
    ]
  },
  'm3-ex3': {
    title: 'Workshop 3 · Build a Pre-Competition Routine',
    prompt: 'Order the 5 steps of a calming mental routine from the night before to kickoff.',
    explanation: 'Screen cutoff → Morning visualization → Familiar music → Focused warm-up → Anchor breaths.',
    sequenceSteps: [
      { id: 'm3-seq1', label: '9 PM night before: switch phone to airplane mode off social media', correctIndex: 0 },
      { id: 'm3-seq2', label: 'Morning: visualize 2 key skills already mastered in practice', correctIndex: 1 },
      { id: 'm3-seq3', label: 'Locker room: listen to familiar music to set a steady rhythm', correctIndex: 2 },
      { id: 'm3-seq4', label: 'Warm-up: check footwork without watching opponents', correctIndex: 3 },
      { id: 'm3-seq5', label: 'Start line: 3 slow exhale cycles to enter the optimal zone', correctIndex: 4 }
    ]
  },
  'm3-ex4': {
    title: 'Workshop 4 · Case Studies on Athlete Profiles',
    prompt: 'Match each psychological challenge from Profiles 2, 3 and 10 to the right coping strategy.',
    explanation: 'Handling fame (Yannick), Olympic race pressure (Maude), and work-sport fatigue (Camille) require tailored mental tools.',
    matchPairs: [
      {
        id: 'm3-c1',
        label: 'Yannick Osei (Profile 3) is scrutinized by millions of fans every game',
        options: [
          'Delegate or limit social media use during competition phases',
          'Read every negative comment at halftime',
          'Skip rest days to train alone at night'
        ],
        correctOption: 'Delegate or limit social media use during competition phases'
      },
      {
        id: 'm3-c2',
        label: 'Maude Tremblay (Profile 2) feels her heart racing before the 1,500m final',
        options: [
          'Channel the signal as mobilizing energy using her breathing routine',
          'Pull out before the start whenever nerves appear',
          'Drink two energy drinks right before the call room'
        ],
        correctOption: 'Channel the signal as mobilizing energy using her breathing routine'
      },
      {
        id: 'm3-c3',
        label: 'Camille Fontaine (Profile 10) balances a retail job with evening games',
        options: [
          'Plan weekly priorities and protect 1 full quiet recovery evening',
          'Double training volume on days she already feels exhausted',
          'Ignore signs of nervous burnout'
        ],
        correctOption: 'Plan weekly priorities and protect 1 full quiet recovery evening'
      }
    ]
  },
  'm3-ex5': {
    title: 'Quiz 5 · Mental Health ↔ Physical Performance',
    prompt: 'Why does unmanaged chronic stress over weeks end up hurting physical performance itself?',
    explanation: 'Chronic stress fragments sleep, keeps muscles tense and directly increases Accumulated Fatigue.',
    mcqOptions: [
      { id: 'm3-q5-a', label: 'It enlarges genetic Potential' },
      { id: 'm3-q5-b', label: 'It disrupts sleep quality, raises tension and drives up Accumulated Fatigue' },
      { id: 'm3-q5-c', label: 'It turns carbohydrates into pure water' },
      { id: 'm3-q5-d', label: 'It has zero biological impact — it is purely in the mind' }
    ]
  },
  'm4-ex1': {
    title: 'Workshop 1 · Calculate Net Income After Tax (S31)',
    prompt:
      'Léonie Caron (Profile 19, translator & amateur trail runner in Calgary) earns $50,000 CAD gross/year, with a simplified S31 tax rate of 48%. What is her net annual income ($ CAD) before $1,200 in gear/race fees?',
    explanation: '50,000 × (1 − 0.48) = $26,000 CAD net. Always budget using net income!',
    numberProblem: { unitLabel: '$ CAD net / year', hint: '50,000 − (50,000 × 48%)', expectedValue: 26000, tolerance: 50 }
  },
  'm4-ex2': {
    title: 'Workshop 2 · Media Elite vs Semi-Pro / Amateur Reality',
    prompt: 'Using the 20 athlete profiles, sort each financial and social reality into the right tier.',
    explanation: 'Elite stars (Profiles 1–8) have dedicated staffs and sponsors, while Semi-Pros/Amateurs (9–20) juggle day jobs and pay gear costs.',
    leftBucketLabel: 'Media-backed Elite (Profiles 1–8)',
    rightBucketLabel: 'Semi-pro / Amateur (Profiles 9–20)',
    sortCards: [
      { id: 'm4-s1', label: 'Pay $600–$1,200/year out of pocket for gear and registration', correctBucket: 'right' },
      { id: 'm4-s2', label: 'Supported by dedicated medical, nutrition and coaching staff', correctBucket: 'left' },
      { id: 'm4-s3', label: 'Hold a day job (nurse, teacher, electrician) alongside sport', correctBucket: 'right' },
      { id: 'm4-s4', label: 'Earn image rights and international sponsorship contracts', correctBucket: 'left' },
      { id: 'm4-s5', label: 'Travel by bus on tight food & snack budgets', correctBucket: 'right' },
      { id: 'm4-s6', label: 'Annual income in the hundreds of thousands to millions', correctBucket: 'left' }
    ]
  },
  'm4-ex3': {
    title: 'Workshop 3 · Build a Responsible Athlete Budget',
    prompt: 'Order the 5 logical steps for managing finances during a sports career.',
    explanation: 'Start with real net income → cover essentials → sports costs → emergency/career-transition savings → discretionary spending.',
    sequenceSteps: [
      { id: 'm4-seq1', label: 'Estimate real monthly net income (after S31 taxes)', correctIndex: 0 },
      { id: 'm4-seq2', label: 'Cover essential living costs (housing, balanced food, healthcare)', correctIndex: 1 },
      { id: 'm4-seq3', label: 'Budget gear and essential competition travel', correctIndex: 2 },
      { id: 'm4-seq4', label: 'Save regularly for injuries and post-sport transition', correctIndex: 3 },
      { id: 'm4-seq5', label: 'Allocate remaining funds to leisure without going into debt', correctIndex: 4 }
    ]
  },
  'm4-ex4': {
    title: 'Workshop 4 · Compare Male/Female Pairs (Profiles 1–6)',
    prompt: 'Profiles 1–2 (Swimming), 3–4 (Soccer) and 5–6 (Basketball) compare women and men with equal training loads. Match each pair to its finding.',
    explanation: 'Despite identical training hours, TV rights and sponsor gaps create steep salary differences, especially in major team sports.',
    matchPairs: [
      {
        id: 'm4-p1',
        label: 'Profiles 3 & 4 · Yannick Osei (€45.5M) vs Léa Duchemin (€1.12M) in Soccer',
        options: [
          'Same field volume (~13h/wk), women’s pay at ~2.5% of men’s salary',
          '4× less training volume for Léa Duchemin',
          'Identical pay across all leagues'
        ],
        correctOption: 'Same field volume (~13h/wk), women’s pay at ~2.5% of men’s salary'
      },
      {
        id: 'm4-p2',
        label: 'Profiles 5 & 6 · Inès Kouassi (WNBA) vs Malick Diarra (NBA)',
        options: [
          'Inès earns more because she plays fewer games',
          'Inès often plays two back-to-back seasons (summer + overseas) to supplement lower league pay',
          'Neither pays income tax'
        ],
        correctOption: 'Inès often plays two back-to-back seasons (summer + overseas) to supplement lower league pay'
      },
      {
        id: 'm4-p3',
        label: 'Profiles 1 & 2 · Théo Vidal (€960k) vs Maude Tremblay ($810k USD) in Swimming',
        options: [
          'Olympic sport driven by prizes/sponsors: narrower gap (~85%) at equal 24–28 h/wk load',
          'Swimming pays more than the NBA',
          'Théo swims 2 extra hours every day'
        ],
        correctOption: 'Olympic sport driven by prizes/sponsors: narrower gap (~85%) at equal 24–28 h/wk load'
      }
    ]
  },
  'm4-ex5': {
    title: 'Quiz 5 · Why Build a “Dual Career”?',
    prompt: 'Camille Fontaine, Amélie Girard and Alix Devaux all pursue a dual career (sport + job/study). What decisive advantage does it provide?',
    explanation: 'Athletic careers are brief and injury-prone: keeping education or a trade guarantees financial independence and transition security.',
    mcqOptions: [
      { id: 'm4-q5-a', label: 'It exempts them from paying income taxes' },
      { id: 'm4-q5-b', label: 'It lets them work 80 hours a week without sleep' },
      { id: 'm4-q5-c', label: 'It provides steady income today and protects life after injury or retirement' },
      { id: 'm4-q5-d', label: 'It only provides free stadium tickets' }
    ]
  }
};

export function getModuleExercises(lang: Lang): Record<ModuleProgressId, InteractiveExercise[]> {
  if (lang === 'fr') return MODULE_EXERCISES;
  const out = {} as Record<ModuleProgressId, InteractiveExercise[]>;
  (Object.keys(MODULE_EXERCISES) as ModuleProgressId[]).forEach((modKey) => {
    out[modKey] = MODULE_EXERCISES[modKey].map((ex) => {
      const ov = EXERCISES_EN[ex.id];
      return ov ? ({ ...ex, ...ov } as InteractiveExercise) : ex;
    });
  });
  return out;
}
