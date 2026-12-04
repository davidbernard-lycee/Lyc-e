import { CompetencyDefinition, UnitId } from '../types/game';

export const COMPETENCIES: CompetencyDefinition[] = [
  {
    id: 'C1',
    code: 'C1',
    title: 'Performance, Récupération & Écosystème',
    unitLabel: 'Unit 1',
    description: 'Expliquer l’équation Potentiel × (Charge / Fatigue), gérer sommeil, stress et budget sportif.'
  },
  {
    id: 'C2',
    code: 'C2',
    title: 'Alimentation vs Nutrition & Étiquettes',
    unitLabel: 'Unit 2',
    description: 'Distinguer choix extérieur et transformation biologique, ordonner les 6 étapes et décrypter les emballages.'
  },
  {
    id: 'C3',
    code: 'C3',
    title: 'Régimes alimentaires (Choix vs Contrainte)',
    unitLabel: 'Unit 2',
    description: 'Identifier les 22 régimes (culturel, éthique ou médical) et sécuriser un menu sans aliment exclu.'
  },
  {
    id: 'C4',
    code: 'C4',
    title: 'Énergie, Calculs MB/DEJ & Limites IMC',
    unitLabel: 'Unit 3',
    description: 'Calculer MB (Schofield / Mifflin-St Jeor) et DEJ, analyser le bilan calorique et critiquer l’IMC.'
  },
  {
    id: 'C5',
    code: 'C5',
    title: 'Nutriments essentiels & Hydratation',
    unitLabel: 'Unit 4',
    description: 'Calculer les macronutriments (g/kg/j), distinguer vitamines/minéraux et ajuster l’hydratation en EPS.'
  },
  {
    id: 'C6',
    code: 'C6',
    title: 'Esprit critique, Salubrité, Budget & Projet',
    unitLabel: 'Unit 5 & Projet',
    description: 'Démystifier les infox, appliquer la chaîne du froid, optimiser le budget et livrer le Dossier Coach 360°.'
  }
];

export interface UnitQuestion {
  id: string;
  prompt: string;
  options: { id: string; label: string }[];
  correctId: string;
  explanation: string;
}

export interface UnitLessonCard {
  title: string;
  summary: string;
  highlights: string[];
}

export interface CurriculumUnit {
  id: UnitId;
  number: number;
  shortTitle: string;
  title: string;
  subtitle: string;
  competencyIds: ('C1' | 'C2' | 'C3' | 'C4' | 'C5' | 'C6')[];
  estimatedMinutes: number;
  hasSimulation: 'performance-equation' | 'digestion-sort' | 'energy-lab' | 'macro-sport-lab' | 'myth-budget-lab';
  hasAthleteSheetBuilder?: boolean;
  lessons: UnitLessonCard[];
  questions: UnitQuestion[];
}

export const CURRICULUM_UNITS: CurriculumUnit[] = [
  {
    id: 'unit1',
    number: 1,
    shortTitle: 'Unité 1',
    title: 'La performance sportive',
    subtitle: 'Équation de la performance (Potentiel, Charge, Fatigue), phases d’entraînement et création de ta fiche de sportif.',
    competencyIds: ['C1'],
    estimatedMinutes: 20,
    hasSimulation: 'performance-equation',
    hasAthleteSheetBuilder: true,
    lessons: [
      {
        title: 'L’équation de la performance',
        summary: 'Performance = Potentiel × (Charge d’entraînement ÷ Fatigue cumulée)',
        highlights: [
          'Potentiel : bagage génétique et acquis à long terme (évolution lente).',
          'Charge d’entraînement : volume + intensité au numérateur (évolution lente).',
          'Fatigue cumulée : manque de sommeil, stress, usure physique au dénominateur (varie rapidement).'
        ]
      },
      {
        title: 'Sous-entraînement, Affûtage & Surcharge',
        summary: 'Comment les trois variables interagissent avant une compétition',
        highlights: [
          'Sous-entraînement : charge trop faible, le potentiel stagne ou régresse.',
          'Affûtage (Pic de forme) : on réduit le volume 1 à 2 semaines avant le jour J → la fatigue chute vite, le rapport Charge/Fatigue grimpe au maximum.',
          'Surcharge / Surentraînement : la fatigue augmente plus vite que les acquis → contre-performance et risque de blessure.'
        ]
      }
    ],
    questions: [
      {
        id: 'u1-qA',
        prompt: '#A · Selon toi, un(e) athlète de haut niveau mange…',
        options: [
          { id: 'a1', label: 'Beaucoup plus qu’un ado sédentaire, mais pas n’importe quoi' },
          { id: 'a2', label: 'Exactement pareil qu’un ado sédentaire' },
          { id: 'a3', label: 'Beaucoup moins pour rester léger(e)' }
        ],
        correctId: 'a1',
        explanation: 'Ses besoins énergétiques sont bien plus élevés, mais la qualité des nutriments reste essentielle.'
      },
      {
        id: 'u1-qB',
        prompt: '#B · Une boisson énergisante avant l’effort est…',
        options: [
          { id: 'b1', label: 'Un bon carburant, riche en énergie utile' },
          { id: 'b2', label: 'Surtout du sucre et de la caféine, pas un vrai carburant sportif' },
          { id: 'b3', label: 'Interdite dans tous les sports' }
        ],
        correctId: 'b2',
        explanation: 'Elle masque la fatigue à court terme grâce à la caféine et au sucre sans apporter une hydratation adaptée.'
      },
      {
        id: 'u1-qC',
        prompt: '#C · Les glucides, lipides et protéines sont…',
        options: [
          { id: 'c1', label: 'Trois types de nutriments qu’on trouve dans l’alimentation' },
          { id: 'c2', label: 'Trois vitamines différentes' },
          { id: 'c3', label: 'Trois marques de compléments alimentaires' }
        ],
        correctId: 'c1',
        explanation: 'Ce sont les trois macronutriments qui apportent l’énergie et construisent le corps.'
      },
      {
        id: 'u1-qD',
        prompt: '#D · Un ado de 13–14 ans devrait dormir environ…',
        options: [
          { id: 'd1', label: '6 heures par nuit' },
          { id: 'd2', label: '8 à 10 heures par nuit' },
          { id: 'd3', label: '12 heures par nuit' }
        ],
        correctId: 'd2',
        explanation: 'Entre 8 et 10 heures par nuit permettent la récupération musculaire, hormonale et cognitive.'
      },
      {
        id: 'u1-qE',
        prompt: '#E · Les écrans juste avant de dormir…',
        options: [
          { id: 'e1', label: 'N’ont aucun effet sur le sommeil' },
          { id: 'e2', label: 'Peuvent retarder l’endormissement' },
          { id: 'e3', label: 'Aident à s’endormir plus vite' }
        ],
        correctId: 'e2',
        explanation: 'La lumière bleue et la stimulation mentale freinent la sécrétion de mélatonine et retardent l’endormissement.'
      },
      {
        id: 'u1-qF',
        prompt: '#F · Le sommeil chez un(e) athlète sert surtout à…',
        options: [
          { id: 'f1', label: 'Ne rien faire, c’est juste une pause obligatoire' },
          { id: 'f2', label: 'Récupérer physiquement ET mentalement, consolider les apprentissages moteurs' },
          { id: 'f3', label: 'Uniquement à se reposer les yeux' }
        ],
        correctId: 'f2',
        explanation: 'Le sommeil répare les tissus, recharge le cerveau et fixe les gestes techniques travaillés à l’entraînement.'
      },
      {
        id: 'u1-qG',
        prompt: '#G · Après un effort intense, la récupération active consiste à…',
        options: [
          { id: 'g1', label: 'Rester complètement immobile toute la journée' },
          { id: 'g2', label: 'Faire une activité légère (marche, vélo doux) pour aider le corps à récupérer' },
          { id: 'g3', label: 'Recommencer un entraînement intense immédiatement' }
        ],
        correctId: 'g2',
        explanation: 'Un mouvement doux favorise le retour veineux et l’élimination des déchets métaboliques.'
      },
      {
        id: 'u1-qH',
        prompt: '#H · Les étirements après l’effort servent surtout à…',
        options: [
          { id: 'h1', label: 'Prendre du muscle rapidement' },
          { id: 'h2', label: 'Favoriser la détente musculaire et la récupération' },
          { id: 'h3', label: 'Remplacer complètement l’échauffement' }
        ],
        correctId: 'h2',
        explanation: 'Ils aident à relâcher les tensions accumulées et à préserver l’amplitude articulaire.'
      },
      {
        id: 'u1-qI',
        prompt: '#I · Un jour de repos dans la semaine d’un(e) athlète est…',
        options: [
          { id: 'i1', label: 'Une perte de temps à éviter à tout prix' },
          { id: 'i2', label: 'Un moment essentiel où le corps se répare et progresse' },
          { id: 'i3', label: 'Utile seulement en cas de blessure' }
        ],
        correctId: 'i2',
        explanation: 'C’est pendant le repos que les adaptations biologiques positives (surcompensation) s’installent.'
      },
      {
        id: 'u1-qJ',
        prompt: '#J · Le stress avant une compétition…',
        options: [
          { id: 'j1', label: 'Est toujours à éliminer complètement' },
          { id: 'j2', label: 'Peut, bien géré, aider à se concentrer et à performer' },
          { id: 'j3', label: 'N’a aucun effet sur la performance' }
        ],
        correctId: 'j2',
        explanation: 'Un stress modéré mobilise l’attention et l’énergie ; l’enjeu est d’apprendre à le réguler.'
      },
      {
        id: 'u1-qK',
        prompt: '#K · Les réseaux sociaux, pour un(e) athlète de haut niveau…',
        options: [
          { id: 'k1', label: 'L’aident uniquement à se faire connaître, sans aucun effet négatif' },
          { id: 'k2', label: 'Peuvent l’aider à se faire connaître, mais ajoutent aussi une pression supplémentaire (commentaires, comparaison, exposition permanente)' },
          { id: 'k3', label: 'N’ont aucun lien avec sa santé mentale' }
        ],
        correctId: 'k2',
        explanation: 'La visibilité offre des opportunités de sponsors mais expose à une pression psychologique constante.'
      },
      {
        id: 'u1-qL',
        prompt: '#L · Les sportifs professionnels…',
        options: [
          { id: 'l1', label: 'Gagnent tous des millions d’euros/dollars' },
          { id: 'l2', label: 'Ont des revenus très différents selon leur sport, leur niveau et leur genre' },
          { id: 'l3', label: 'Ne gagnent jamais d’argent grâce au sport' }
        ],
        correctId: 'l2',
        explanation: 'La majorité des sportifs semi-pros ou de disciplines moins médiatisées cumulent parfois un emploi.'
      },
      {
        id: 'u1-qM',
        prompt: '#M · Un budget personnel, c’est…',
        options: [
          { id: 'm1', label: 'La liste de tout ce qu’on possède' },
          { id: 'm2', label: 'La gestion de ce qu’on gagne et de ce qu’on dépense' },
          { id: 'm3', label: 'Un compte bancaire réservé aux adultes' }
        ],
        correctId: 'm2',
        explanation: 'Gérer son budget permet d’équilibrer revenus, dépenses (dont l’alimentation et l’équipement) et épargne.'
      },
      {
        id: 'u1-qN',
        prompt: '#N · Pendant sa carrière, un(e) athlète devrait…',
        options: [
          { id: 'n1', label: 'Dépenser tout de suite, la carrière dure toujours longtemps' },
          { id: 'n2', label: 'Penser à épargner et à préparer l’après-carrière' },
          { id: 'n3', label: 'Ne jamais dépenser un centime' }
        ],
        correctId: 'n2',
        explanation: 'Une carrière sportive est courte : anticiper la reconversion et l’épargne est indispensable.'
      }
    ]
  },
  {
    id: 'unit2',
    number: 2,
    shortTitle: 'Unit 2 · Alimentation vs Nutrition',
    title: 'Alimentation, Nutrition & Régimes',
    subtitle: 'Distinguer choix alimentaire et transformation interne, ordonner les étapes, décrypter les étiquettes et analyser les régimes.',
    competencyIds: ['C2', 'C3'],
    estimatedMinutes: 25,
    hasSimulation: 'digestion-sort',
    lessons: [
      {
        title: 'Alimentation vs Nutrition',
        summary: 'Choix volontaire extérieur vs transformation interne',
        highlights: []
      },
      {
        title: 'Étiquettes alimentaires & Portions',
        summary: 'Comparer les portions, le volume du paquet et la liste d’ingrédients',
        highlights: []
      },
      {
        title: 'Régimes alimentaires',
        summary: 'Choix culturel ou personnel vs contrainte biologique',
        highlights: []
      }
    ],
    questions: [
      {
        id: 'u2-q1',
        prompt: '1 · Choisir de manger une banane plutôt qu’une barre chocolatée au goûter relève de :',
        options: [
          { id: '1a', label: 'La nutrition' },
          { id: '1b', label: 'L’alimentation' },
          { id: '1c', label: 'La digestion' }
        ],
        correctId: '1b',
        explanation: 'C’est une décision volontaire et consciente : c’est donc de l’alimentation.'
      },
      {
        id: 'u2-q2',
        prompt: '2 · Dans l’analogie de la Formule 1, à quoi correspond la NUTRITION ?',
        options: [
          { id: '2a', label: 'Au pilote qui choisit la stratégie de course' },
          { id: '2b', label: 'À l’arrêt au stand pour faire le plein de carburant' },
          { id: '2c', label: 'Au moteur qui transforme le carburant en énergie pour faire avancer la voiture' }
        ],
        correctId: '2c',
        explanation: 'Le moteur représente les mécanismes internes de transformation.'
      },
      {
        id: 'u2-q3',
        prompt: '3 · Une molécule de glucose qui passe de l’intestin vers le sang pour alimenter les muscles est :',
        options: [
          { id: '3a', label: 'Un aliment (Alimentation)' },
          { id: '3b', label: 'Un ingrédient marketing' },
          { id: '3c', label: 'Un nutriment (Nutrition)' }
        ],
        correctId: '3c',
        explanation: 'Une fois digérée et absorbée, la molécule devient un nutriment utilisable par les cellules.'
      },
      {
        id: 'u2-q4',
        prompt: '4 · Un élève achète une boisson « Sport & Performance » parce que l’emballage est vert fluo avec un logo d’athlète. C’est guidé par :',
        options: [
          { id: '4a', label: 'Un besoin biologique de ses cellules' },
          { id: '4b', label: 'Le marketing et le comportement d’achat (Alimentation)' },
          { id: '4c', label: 'La quantité exacte de sodium requise par ses muscles' }
        ],
        correctId: '4b',
        explanation: 'Le packaging et la publicité influencent nos choix alimentaires.'
      },
      {
        id: 'u2-q5',
        prompt: '5 · Pourquoi évite-t-on de manger un repas lourd juste 30 minutes avant de courir le 3 200 m ?',
        options: [
          { id: '5a', label: 'Parce que le corps ne peut pas gérer efficacement la digestion (Nutrition) en même temps que l’effort musculaire intense' },
          { id: '5b', label: 'Parce que le règlement du challenge l’interdit' },
          { id: '5c', label: 'Parce que la nourriture s’évapore pendant la course' }
        ],
        correctId: '5a',
        explanation: 'Le flux sanguin est prioritairement redirigé vers les muscles actifs.'
      },
      {
        id: 'u2-q6',
        prompt: '6 · Un gâteau marqué « BIO » contient 25 g de sucre. Que fait le corps au niveau NUTRITIONNEL par rapport à un gâteau classique très sucré ?',
        options: [
          { id: '6a', label: 'Il élimine le sucre bio sans le stocker' },
          { id: '6b', label: 'Il transforme le sucre bio exactement de la même façon' },
          { id: '6c', label: 'Il le transforme immédiatement en muscles' }
        ],
        correctId: '6b',
        explanation: 'Bio concerne le mode de production (alimentation), pas une transformation biologique magique du sucre !'
      },
      {
        id: 'u2-q7',
        prompt: '7 · Scanner le Nutri-Score ou lire l’étiquette d’un paquet de céréales au supermarché appartient à :',
        options: [
          { id: '7a', label: 'La nutrition interne' },
          { id: '7b', label: 'L’alimentation (s’informer pour mieux choisir)' },
          { id: '7c', label: 'La métabolisation des lipides' }
        ],
        correctId: '7b',
        explanation: 'Lire l’étiquette sert à prendre une décision d’achat éclairée.'
      },
      {
        id: 'u2-q8',
        prompt: '8 · Après le Terry Fox, les micro-fissures des muscles se reconstruisent grâce aux acides aminés des protéines. C’est du domaine de :',
        options: [
          { id: '8a', label: 'L’alimentation' },
          { id: '8b', label: 'La nutrition' },
          { id: '8c', label: 'La préparation mentale' }
        ],
        correctId: '8b',
        explanation: 'La réparation cellulaire par les acides aminés est un processus biologique interne.'
      },
      {
        id: 'u2-q9',
        prompt: '9 · Grignoter des chips en jouant aux jeux vidéo sans avoir faim est un exemple de :',
        options: [
          { id: '9a', label: 'Comportement alimentaire lié aux habitudes / émotions (Alimentation)' },
          { id: '9b', label: 'Réponse à un besoin biologique urgent en sel (Nutrition)' },
          { id: '9c', label: 'Calcul précis des besoins énergétiques' }
        ],
        correctId: '9a',
        explanation: 'C’est un acte comportemental extérieur non dicté par un besoin physiologique.'
      },
      {
        id: 'u2-q10',
        prompt: '10 · La sensation de « coup de pompe » (hypoglycémie) en plein milieu d’un effort sportif est le signe que :',
        options: [
          { id: '10a', label: 'Vos réserves cellulaires de glycogène sont épuisées (Nutrition)' },
          { id: '10b', label: 'Vous avez oublié d’acheter la bonne marque de baskets (Alimentation)' },
          { id: '10c', label: 'Votre estomac est trop lourd' }
        ],
        correctId: '10a',
        explanation: 'Les réserves internes de carburant glucidique (glycogène) sont à sec.'
      }
    ]
  },
  {
    id: 'unit3',
    number: 3,
    shortTitle: 'Unit 3 · L’Énergie du Corps',
    title: 'Calories, Métabolisme & Régulation',
    subtitle: 'Calculer MB et DEJ (Schofield / Mifflin-St Jeor), analyser le bilan calorique et comprendre pourquoi l’IMC seul est un outil limité.',
    competencyIds: ['C4'],
    estimatedMinutes: 25,
    hasSimulation: 'energy-lab',
    lessons: [
      {
        title: 'La calorie & les besoins énergétiques',
        summary: 'Répartition de l’énergie, métabolisme de base (MB) et DEJ',
        highlights: []
      },
      {
        title: 'Corpulence & Limites de l’IMC',
        summary: 'Facteurs d’évolution, composition corporelle et analyse critique',
        highlights: []
      }
    ],
    questions: [
      {
        id: 'u3-q1',
        prompt: '1 · Comment se répartit en moyenne la dépense énergétique journalière (DEJ) ?',
        options: [
          { id: 'u3-1a', label: '~70 % Métabolisme de base · ~20 % Activité physique · ~10 % Digestion & thermorégulation' },
          { id: 'u3-1b', label: '~70 % Activité physique · ~20 % Digestion · ~10 % Métabolisme de base' },
          { id: 'u3-1c', label: '~50 % Sommeil · ~50 % Sport' }
        ],
        correctId: 'u3-1a',
        explanation: 'Assurer les fonctions vitales au repos représente environ 70 % de l’énergie quotidienne.'
      },
      {
        id: 'u3-q2',
        prompt: '2 · Quelle formule applique-t-on pour calculer le Métabolisme de Base d’un élève de 4e (13–14 ans) ?',
        options: [
          { id: 'u3-2a', label: 'La formule de Schofield (10–18 ans)' },
          { id: 'u3-2b', label: 'La formule de Mifflin-St Jeor (réservée aux adultes)' },
          { id: 'u3-2c', label: 'Poids divisé par taille au carré' }
        ],
        correctId: 'u3-2a',
        explanation: 'Schofield est calibrée pour les adolescents de 10 à 18 ans (Fille : 12,2×P + 746 ; Garçon : 17,5×P + 651).'
      },
      {
        id: 'u3-q3',
        prompt: '3 · Si les calories mangées sont inférieures à la DEJ sur la durée, quel est le bilan ?',
        options: [
          { id: 'u3-3a', label: 'Excédentaire (stockage et prise de masse)' },
          { id: 'u3-3b', label: 'Équilibré (poids stable)' },
          { id: 'u3-3c', label: 'Déficitaire (perte de poids / fatigue si trop prononcé chez le sportif)' }
        ],
        correctId: 'u3-3c',
        explanation: 'Un apport inférieur à la dépense crée un déficit énergétique.'
      },
      {
        id: 'u3-q4',
        prompt: '4 · Pourquoi l’IMC est-il particulièrement peu fiable chez les athlètes très musclés et les adolescents ?',
        options: [
          { id: 'u3-4a', label: 'Il ne distingue pas le muscle (+18 % plus dense) de la graisse et ignore l’asynchronie de croissance à la puberté' },
          { id: 'u3-4b', label: 'Il mesure uniquement la masse osseuse' },
          { id: 'u3-4c', label: 'Il donne toujours un chiffre trop bas aux sportifs' }
        ],
        correctId: 'u3-4a',
        explanation: 'C’est un indicateur statistique global qui ignore la composition corporelle et le stade biologique pubertaire.'
      },
      {
        id: 'u3-q5',
        prompt: '5 · Parmi les facteurs influençant la corpulence, lesquels sont MODIFIABLES ?',
        options: [
          { id: 'u3-5a', label: 'La génétique, l’hérédité et la taille des parents' },
          { id: 'u3-5b', label: 'L’activité physique, le sommeil et les habitudes alimentaires' },
          { id: 'u3-5c', label: 'L’âge chronologique et le sexe biologique' }
        ],
        correctId: 'u3-5b',
        explanation: 'On agit sur ses habitudes de vie (sommeil, activité, alimentation), pas sur sa génétique.'
      }
    ]
  },
  {
    id: 'unit4',
    number: 4,
    shortTitle: 'Unit 4 · Nutriments Essentiels',
    title: 'Macro, Micro-nutriments & Hydratation',
    subtitle: 'Calculs g/kg/jour par discipline sportive, vitamines hydro/liposolubles, sels minéraux, oligo-éléments et stratégie d’hydratation en EPS.',
    competencyIds: ['C5'],
    estimatedMinutes: 25,
    hasSimulation: 'macro-sport-lab',
    lessons: [],
    questions: [
      {
        id: 'u4-q1',
        prompt: '1 · Quelles valeurs énergétiques correspondent aux Glucides, Protéines et Lipides ?',
        options: [
          { id: 'u4-1a', label: 'Glucides 4 kcal/g · Protéines 4 kcal/g · Lipides 9 kcal/g' },
          { id: 'u4-1b', label: 'Glucides 9 kcal/g · Protéines 4 kcal/g · Lipides 4 kcal/g' },
          { id: 'u4-1c', label: 'Glucides 2 kcal/g · Protéines 9 kcal/g · Lipides 7 kcal/g' }
        ],
        correctId: 'u4-1a',
        explanation: 'Les lipides fournissent plus du double d’énergie par gramme (9 kcal/g) que les glucides et protéines (4 kcal/g).'
      },
      {
        id: 'u4-q2',
        prompt: '2 · Quelle catégorie de vitamines n’est pas stockée durablement et doit être apportée chaque jour ?',
        options: [
          { id: 'u4-2a', label: 'Les vitamines liposolubles (A, D, E, K)' },
          { id: 'u4-2b', label: 'Les vitamines hydrosolubles (C et complexe B)' },
          { id: 'u4-2c', label: 'Uniquement la vitamine D' }
        ],
        correctId: 'u4-2b',
        explanation: 'Solubles dans l’eau du plasma sanguin, les vitamines B et C en excès sont filtrées par les reins.'
      },
      {
        id: 'u4-q3',
        prompt: '3 · Quelle carence en vitamine provoque le scorbut (saignements des gencives, défaut de collagène) ?',
        options: [
          { id: 'u4-3a', label: 'Une carence sévère en Vitamine D' },
          { id: 'u4-3b', label: 'Une carence sévère en Vitamine C' },
          { id: 'u4-3c', label: 'Une carence en Sodium' }
        ],
        correctId: 'u4-3b',
        explanation: 'La vitamine C est indispensable à la synthèse du collagène (et la vitamine D au calcium contre le rachitisme).'
      },
      {
        id: 'u4-q4',
        prompt: '4 · Quelle est la différence entre un sel minéral (Calcium, Sodium) et un oligo-élément (Fer, Iode, Zinc) ?',
        options: [
          { id: 'u4-4a', label: 'La quantité nécessaire par jour : grammes/centaines de mg pour les sels minéraux, traces (mg/µg) pour les oligo-éléments' },
          { id: 'u4-4b', label: 'Seuls les sels minéraux sont vitaux' },
          { id: 'u4-4c', label: 'Les oligo-éléments ne se trouvent que dans les pilules' }
        ],
        correctId: 'u4-4a',
        explanation: 'Tous sont vitaux ; seul le besoin quantitatif quotidien change (du grec oligos = peu).'
      },
      {
        id: 'u4-q5',
        prompt: '5 · Lors d’une séance d’EPS modérée à intense, quel repère d’hydratation faut-il retenir ?',
        options: [
          { id: 'u4-5a', label: 'Attendre la fin du match pour boire 2 litres d’un coup' },
          { id: 'u4-5b', label: 'Ajouter environ 500 mL/heure par petites gorgées (120–250 mL toutes les 15–20 min) et viser une urine jaune très pâle' },
          { id: 'u4-5c', label: 'Ne pas boire pendant l’effort pour éviter les points de côté' }
        ],
        correctId: 'u4-5b',
        explanation: 'Boire régulièrement évite à la fois la déshydratation et l’hyponatrémie (hyperhydratation brutale).'
      }
    ]
  },
  {
    id: 'unit5',
    number: 5,
    shortTitle: 'Unit 5 · Esprit Critique & Budget',
    title: 'Vérité ou TikTok, Salubrité & Menu Réel',
    subtitle: 'Module proposé pour clore le programme : vérifier les sources, appliquer la chaîne du froid et réussir les compromis coût/temps/santé.',
    competencyIds: ['C6'],
    estimatedMinutes: 20,
    hasSimulation: 'myth-budget-lab',
    lessons: [
      {
        title: 'Détective des sources & Infox des réseaux sociaux',
        summary: 'Distinguer une source de santé publique (Santé Canada, diététiste) d’un contenu sponsorisé',
        highlights: [
          'Méfiance face aux promesses « miracle », aux produits sans sucre ajouté présentés comme 0 kcal, et aux mégadoses de vitamines.'
        ]
      },
      {
        title: 'Salubrité, Durabilité & Compromis Budget/Temps',
        summary: 'Adapter ses choix à la vraie vie sans anxiété alimentaire',
        highlights: [
          'Chaîne du froid dans la boîte à lunch (bloc réfrigérant), lavage des mains, contenants réutilisables contre le gaspillage.',
          'Logique positive : ajouter un fruit, de l’eau et une protéine accessible même avec un petit budget (7–10 $).'
        ]
      }
    ],
    questions: [
      {
        id: 'u5-q1',
        prompt: '1 · Un créateur TikTok affirme : « Manger des glucides après 19h fait automatiquement prendre du gras ». Quel verdict ?',
        options: [
          { id: 'u5-1a', label: 'Vrai : le corps arrête de digérer les glucides le soir' },
          { id: 'u5-1b', label: 'Mythe : c’est le bilan énergétique total sur la journée (et l’activité) qui compte, pas l’heure sur l’horloge' }
        ],
        correctId: 'u5-1b',
        explanation: 'Un entraînement en soirée nécessite même de recharger le glycogène après la séance.'
      },
      {
        id: 'u5-q2',
        prompt: '2 · Pour transporter un sandwich au poulet ou des œufs durs pour le dîner au collège, quelle règle de salubrité est indispensable ?',
        options: [
          { id: 'u5-2a', label: 'Conserver au frais dans un sac isotherme avec bloc réfrigérant pour respecter la chaîne du froid' },
          { id: 'u5-2b', label: 'Le laisser 5 heures dans un sac à dos près du radiateur' }
        ],
        correctId: 'u5-2a',
        explanation: 'Le froid freine la multiplication bactérienne sur les aliments riches en protéines.'
      },
      {
        id: 'u5-q3',
        prompt: '3 · Avec 7,00 $ et 15 minutes avant un entraînement, quel est le meilleur compromis ?',
        options: [
          { id: 'u5-3a', label: 'Une boisson énergisante + un paquet de chips au dépanneur' },
          { id: 'u5-3b', label: 'Un sandwich pain complet poulet/œuf + une banane + une gourde d’eau du robinet' }
        ],
        correctId: 'u5-3b',
        explanation: 'On combine glucides digestes, protéines et hydratation tout en maîtrisant le budget.'
      },
      {
        id: 'u5-q4',
        prompt: '4 · Quelle stratégie nutritionnelle est la plus saine à 13–14 ans ?',
        options: [
          { id: 'u5-4a', label: 'Ajouter progressivement des aliments nutritifs adaptés à son quotidien sans obsession ni pesée quotidienne' },
          { id: 'u5-4b', label: 'S’interdire tout aliment plaisir et calculer chaque gramme sur une application' }
        ],
        correctId: 'u5-4a',
        explanation: 'L’objectif est l’autonomie sereine et le plaisir de performer, jamais la culpabilité.'
      }
    ]
  }
];
