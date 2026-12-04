import { AthleteProfile, CadenasModule, ChallengeItem, ParcoursDefinition, ParcoursId } from '../types/game';
import { calculateDEJ, calculateMB } from './athletes';

const PARCOURS_A_CADENAS: CadenasModule[] = [
  {
    id: 1,
    title: 'Cadenas 1 · Station-Service vs Moteur',
    subtitle: 'Alimentation vs Nutrition & Détective des étiquettes',
    competency: 'Distinguer choix alimentaire et transformation biologique ; décrypter une étiquette',
    curriculumTag: 'Module 1 · Déjà étudié',
    athleteId: 'leo',
    unlockDigit: '4',
    introBrief:
      'Léo s’arrête acheter un en-cas avant son entraînement de basketball. Ouvre le premier verrou en séparant les choix extérieurs du travail interne du corps et en démasquant le piège sur l’emballage.',
    challenges: [
      {
        id: 'a-c1-sort',
        type: 'binary-sort',
        title: '1.1 Le tri Station-Service vs Moteur',
        prompt:
          'Classe chaque action dans la bonne catégorie : Alimentation (choix extérieur et volontaire) ou Nutrition (transformation biologique interne).',
        nudgeOnError: 'Demande-toi si l’action se passe avant de manger (choix) ou à l’intérieur du corps (transformation).',
        explanation:
          'L’alimentation est le choix conscient (ce que je mets dans mon assiette). La nutrition désigne les transformations biologiques internes.',
        sortItems: [
          { id: 's1', label: 'Choisir une pomme plutôt qu’un biscuit au distributeur', correctBucket: 'alimentation' },
          { id: 's2', label: 'Transformer les glucides des pâtes en énergie musculaire', correctBucket: 'nutrition' },
          { id: 's3', label: 'Comparer le prix de deux paquets de céréales au magasin', correctBucket: 'alimentation' },
          { id: 's4', label: 'Absorber les vitamines à travers la paroi de l’intestin', correctBucket: 'nutrition' }
        ]
      },
      {
        id: 'a-c1-order',
        type: 'sequence-order',
        title: '1.2 Les 6 étapes de la transformation',
        prompt:
          'Remets dans l’ordre chronologique les 6 étapes nutritionnelles suivies par le repas de Léo.',
        nudgeOnError: 'Le trajet débute par la mise en bouche (Ingestion), passe par le sang (Transport) et finit par l’Excrétion.',
        explanation: 'Ordre validé : Ingestion → Digestion → Absorption → Transport → Assimilation → Excrétion.',
        sequenceItems: [
          { id: 'seq-1', label: 'Ingestion', correctIndex: 0 },
          { id: 'seq-2', label: 'Digestion', correctIndex: 1 },
          { id: 'seq-3', label: 'Absorption', correctIndex: 2 },
          { id: 'seq-4', label: 'Transport', correctIndex: 3 },
          { id: 'seq-5', label: 'Assimilation', correctIndex: 4 },
          { id: 'seq-6', label: 'Excrétion', correctIndex: 5 }
        ]
      },
      {
        id: 'a-c1-label',
        type: 'label-detective',
        title: '1.3 Détective des étiquettes : Le piège de la portion',
        prompt:
          'Léo hésite entre deux paquets de 180 g. Calcule le sucre total dans TOUT le paquet A (1 morceau de sucre = 5 g) puis rends ton verdict.',
        nudgeOnError: 'Multiplie le sucre par portion (12 g) par le nombre de portions (4), puis divise par 5 g.',
        explanation: 'Le Produit A contient 48 g de sucre total (environ 10 morceaux) malgré son emballage sportif.',
        labelData: {
          productA: {
            name: 'Barre Crunch « Pro Sport »',
            marketingClaim: 'Mention « Énergie & Sport » + Couleurs fluo + Athlète',
            totalWeightLabel: '180 g',
            portionsCount: 4,
            sugarPerPortionG: 12,
            proteinPerPortionG: 3,
            priceCad: 4.5
          },
          productB: {
            name: 'Biscuits Avoine « Classique »',
            marketingClaim: 'Emballage sobre · Sans slogan sportif',
            totalWeightLabel: '180 g',
            portionsCount: 3,
            sugarPerPortionG: 6,
            proteinPerPortionG: 4,
            priceCad: 2.7
          },
          expectedTotalSugarA: 48,
          expectedSugarCubesA: 10,
          questionText: 'Quel verdict de détective est exact entre ces deux produits ?',
          mcqOptions: [
            { id: 'opt-a', label: 'Le Produit A contient presque 3 fois plus de sucre total que le Produit B malgré son image « Sport ».' },
            { id: 'opt-b', label: 'Le Produit A est plus sain car la mention « Sport » garantit moins de sucre.' },
            { id: 'opt-c', label: 'Les deux produits apportent la même quantité de sucre sur tout l’emballage.' }
          ],
          correctMcqId: 'opt-a'
        }
      }
    ]
  },
  {
    id: 2,
    title: 'Cadenas 2 · Le Coffre du Métabolisme',
    subtitle: 'Calories, MB, DEJ & Limites de l’IMC',
    competency: 'Calculer une DEJ, analyser un bilan énergétique et expliquer les limites de l’IMC',
    curriculumTag: 'Module 2 · Déjà étudié',
    athleteId: 'leo',
    unlockDigit: '7',
    introBrief:
      'Vérifie le budget énergétique réel de Léo et déjoue les erreurs d’interprétation de l’IMC chez les sportifs et les adolescents.',
    challenges: [
      {
        id: 'a-c2-rep',
        type: 'mcq',
        title: '2.1 Les 3 usages de l’énergie corporelle',
        prompt: 'Quelle répartition décrit correctement l’utilisation quotidienne de l’énergie par le corps ?',
        nudgeOnError: 'La plus grande part (~70 %) soutient les organes vitaux au repos.',
        explanation: '~70 % Métabolisme de Base, ~20 % Activité physique, ~10 % Digestion & Thermorégulation.',
        mcqOptions: [
          { id: 'rep-1', label: '~70 % Métabolisme de Base · ~20 % Activité physique · ~10 % Digestion & Thermorégulation' },
          { id: 'rep-2', label: '~70 % Activité physique · ~20 % Digestion · ~10 % Métabolisme de Base' },
          { id: 'rep-3', label: '~50 % Sommeil · ~40 % Digestion · ~10 % Cerveau' }
        ],
        correctMcqId: 'rep-1'
      },
      {
        id: 'a-c2-calc',
        type: 'energy-calculator',
        title: '2.2 Calcul du MB, de la DEJ et du Bilan de Léo',
        prompt:
          'Léo a 14 ans, pèse 60 kg et a un NAP de 1,7. Calcule son MB (Schofield Garçon), sa DEJ, puis qualifie son bilan s’il mange 2 400 kcal/jour.',
        nudgeOnError: 'Applique 17,5 × 60 + 651 pour le MB, puis multiplie par 1,7 pour la DEJ. Compare ensuite 2 400 kcal à cette DEJ.',
        explanation: 'MB = 1 701 kcal/j · DEJ = 2 892 kcal/j · Avec 2 400 kcal, le bilan est déficitaire.',
        energyCalcData: {
          formulaHint: 'Garçon (10–18 ans) : MB = 17,5 × Poids (kg) + 651   |   DEJ = MB × NAP',
          expectedMb: 1701,
          mbTolerance: 15,
          expectedDej: 2892,
          dejTolerance: 35,
          intakeKcal: 2400,
          expectedBalance: 'deficitaire'
        }
      },
      {
        id: 'a-c2-bmi',
        type: 'mcq',
        title: '2.3 L’énigme de l’IMC chez le sportif et l’adolescent',
        prompt:
          'Un joueur de rugby très musclé (92 kg pour 1,80 m) a un IMC de 28,4. Pourquoi l’IMC seul peut-il tromper chez un athlète et chez un élève de 4e ?',
        nudgeOnError: 'Pense à la densité du muscle par rapport à la graisse (~18 %) et aux poussées de croissance asynchrones à la puberté.',
        explanation: 'L’IMC ne distingue pas le muscle de la graisse et subit les décalages de croissance à la puberté.',
        mcqOptions: [
          { id: 'bmi-1', label: 'L’IMC ne distingue pas le muscle (+18 % plus dense) de la graisse et ignore le décalage de puberté chez les ados.' },
          { id: 'bmi-2', label: 'L’IMC mesure uniquement la taille des os sans tenir compte du poids total.' },
          { id: 'bmi-3', label: 'Un IMC supérieur à 25 prouve toujours un excès de graisse viscérale dangereux, même chez un sportif.' }
        ],
        correctMcqId: 'bmi-1'
      }
    ]
  },
  {
    id: 3,
    title: 'Cadenas 3 · Le Laboratoire des Nutriments',
    subtitle: 'Macronutriments, Vitamines & Mission Régimes',
    competency: 'Associer les nutriments à leurs fonctions et composer un repas adapté sans piège caché',
    curriculumTag: 'Module 3 · Déjà étudié',
    athleteId: 'leo',
    unlockDigit: '9',
    introBrief:
      'Léo suit un régime sans porc par choix familial. Vérifie tes repères sur les macronutriments et compose son plateau de récupération après son match sans tomber dans les pièges d’étiquettes.',
    challenges: [
      {
        id: 'a-c3-macros',
        type: 'macro-match',
        title: '3.1 Carte d’identité des nutriments',
        prompt: 'Associe chaque famille de nutriments à sa valeur énergétique ou à son mode de transport.',
        nudgeOnError: 'Glucides et Protéines = 4 kcal/g, Lipides = 9 kcal/g. Les vitamines hydrosolubles sont B et C.',
        explanation: 'Glucides 4 kcal/g, Lipides 9 kcal/g, Vitamines hydrosolubles B et C filtrées par les reins.',
        macroRows: [
          {
            id: 'm1',
            nutrient: 'Glucides (Carbohydrates)',
            role: 'Carburant rapide principal & glycogène',
            options: ['4 kcal / g', '9 kcal / g', '0 kcal / g'],
            correctOption: '4 kcal / g'
          },
          {
            id: 'm2',
            nutrient: 'Lipides (Fats)',
            role: 'Réserve dense & membranes cellulaires',
            options: ['4 kcal / g', '9 kcal / g', '12 kcal / g'],
            correctOption: '9 kcal / g'
          },
          {
            id: 'm3',
            nutrient: 'Vitamines hydrosolubles',
            role: 'Solubles dans l’eau du sang ; à renouveler chaque jour',
            options: ['Vitamines A, D, E, K', 'Vitamines B et C', 'Calcium et Fer'],
            correctOption: 'Vitamines B et C'
          }
        ]
      },
      {
        id: 'a-c3-meal',
        type: 'meal-builder',
        title: '3.2 Plateau Post-Match de Léo (Sans porc / sans gélatine cachée)',
        prompt:
          'Sélectionne exactement 3 produits valides pour recharger l’Énergie (glucides), assurer la Réparation (protéines) et l’Hydratation, tout en éliminant les 3 pièges.',
        nudgeOnError: 'Écarte la gélatine de porc cachée dans les bonbons, les boissons énergisantes et les snacks trop gras sans protéines.',
        explanation: 'Pâtes complètes/banane + filet de poulet + eau plate répondent aux 3 besoins sans gélatine ni stimulant.',
        mealData: {
          regimeName: 'Sans porc (vigilance sur la gélatine cachée)',
          requiredCount: 3,
          items: [
            { id: 'af1', name: 'Pâtes complètes + banane', role: 'Énergie (Glucides)', note: 'Recharge le glycogène musculaire', isValid: true },
            { id: 'af2', name: 'Blanc de poulet grillé', role: 'Réparation (Protéines)', note: 'Répare les micro-lésions musculaires', isValid: true },
            { id: 'af3', name: 'Gourde d’eau minérale', role: 'Hydratation', note: 'Réhydratation efficace sans sucre ajouté', isValid: true },
            { id: 'af4', name: 'Bonbons gélifiés « Fruit-Mix » (gélatine E441)', role: 'Piège à éliminer', note: 'Gélatine souvent issue du porc', isValid: false },
            { id: 'af5', name: 'Boisson énergisante caféine/taurine', role: 'Piège à éliminer', note: 'Stimulant inadapté à un ado', isValid: false },
            { id: 'af6', name: 'Chips goût barbecue', role: 'Piège à éliminer', note: 'Excès de lipides & sel, peu de protéines', isValid: false }
          ]
        }
      }
    ]
  },
  {
    id: 4,
    title: 'Cadenas 4 · Vérité ou TikTok ?',
    subtitle: 'Esprit critique, Sources fiables & Salubrité',
    competency: 'Démystifier les infox nutritionnelles, vérifier les sources et appliquer les règles d’hygiène',
    curriculumTag: 'Module 4 · Fin de programme (Séance 1)',
    athleteId: 'leo',
    unlockDigit: '2',
    introBrief:
      'Des vidéos virales circulent dans le vestiaire. Démasque les fausses informations et repère les bons réflexes d’hygiène et d’anti-gaspillage.',
    challenges: [
      {
        id: 'a-c4-myths',
        type: 'myth-buster',
        title: '4.1 Démêler le vrai du faux sur les réseaux',
        prompt: 'Évalue ces 3 affirmations virales : Vrai ou Mythe ?',
        nudgeOnError: 'Pense au bilan global sur 24h, au rôle irremplaçable du sommeil et aux risques de surdose.',
        explanation: 'Ces 3 affirmations virales sont des mythes contredits par la physiologie.',
        mythClaims: [
          { id: 'am1', source: 'Vidéo virale #1', claim: '« Manger des glucides après 19h fait automatiquement grossir ! »', isTrue: false },
          { id: 'am2', source: 'Vidéo virale #2', claim: '« Une boisson énergisante remplace le sommeil pour performer. »', isTrue: false },
          { id: 'am3', source: 'Vidéo virale #3', claim: '« Prendre 3× la dose de vitamines en gélules garantit de gagner. »', isTrue: false }
        ]
      },
      {
        id: 'a-c4-safety',
        type: 'mcq',
        title: '4.2 Source fiable & Salubrité du lunch',
        prompt: 'Quelle pratique associe une source d’information fiable ET une bonne salubrité/durabilité ?',
        nudgeOnError: 'Cherche une source de santé publique sans but commercial et le respect de la chaîne du froid.',
        explanation: 'Santé Canada / diététistes + bloc réfrigérant (chaîne du froid) + portions adaptées contre le gaspillage.',
        mcqOptions: [
          { id: 'as1', label: 'Suivre les fiches de Santé Canada, conserver son repas au frais avec un bloc réfrigérant et ajuster les portions pour éviter le gaspillage.' },
          { id: 'as2', label: 'Suivre le code promo d’un influenceur et laisser son sandwich au poulet 5h au chaud dans le casier.' },
          { id: 'as3', label: 'Prendre le double de nourriture puis jeter le reste à la poubelle après l’entraînement.' }
        ],
        correctMcqId: 'as1'
      }
    ]
  },
  {
    id: 5,
    title: 'Cadenas 5 · Le Défi du Menu Réel',
    subtitle: 'Environnement alimentaire, Budget & Compromis positifs',
    competency: 'Évaluer les compromis coût/temps/santé et adopter une stratégie nutritionnelle positive',
    curriculumTag: 'Module 5 · Fin de programme (Séance 2)',
    athleteId: 'leo',
    unlockDigit: '5',
    introBrief:
      'Dernière épreuve ! Il est 16h45, Léo a 7,00 $ en poche et 15 minutes avant son entraînement. Fais le meilleur choix dans son environnement réel.',
    challenges: [
      {
        id: 'a-c5-comp',
        type: 'menu-compromise',
        title: '5.1 Scénario : 7,00 $ et 15 minutes avant le match',
        prompt: 'Choisis le meilleur compromis coût / temps / valeur nutritive pour Léo.',
        nudgeOnError: 'Cherche la combinaison qui apporte glucides + protéines + hydratation sans dépasser 7,00 $.',
        explanation: 'L’Option B apporte glucides, protéines et eau dans le budget de 7,00 $ et en 10 minutes.',
        compromiseData: {
          scenario: 'Budget max : 7,00 $ · Temps : 15 min · Effort : 1h30 de basketball',
          options: [
            {
              id: 'comp-a',
              title: 'Option A · Dépanneur Express',
              cost: '6,50 $',
              time: '5 min',
              items: ['1 grande boisson énergisante', '1 gros sachet de chips'],
              isOptimal: false
            },
            {
              id: 'comp-b',
              title: 'Option B · Épicerie de quartier',
              cost: '7,00 $',
              time: '10 min',
              items: ['1 sandwich pain complet poulet/œuf (3,50 $)', '1 banane + 1 pomme (2,00 $)', '1 brique de lait + gourde d’eau (1,50 $)'],
              isOptimal: true
            },
            {
              id: 'comp-c',
              title: 'Option C · Distributeur du gymnase',
              cost: '5,00 $',
              time: '2 min',
              items: ['1 barre chocolatée', '1 canette de soda'],
              isOptimal: false
            }
          ]
        }
      },
      {
        id: 'a-c5-pos',
        type: 'mcq',
        title: '5.2 Stratégie positive de fin de module',
        prompt: 'Quelle attitude est recommandée pour améliorer son alimentation au collège sans anxiété ?',
        nudgeOnError: 'Privilégie l’ajout positif d’aliments nutritifs plutôt que la restriction ou la pesée quotidienne.',
        explanation: 'Ajouter des nutriments utiles (un fruit, de l’eau) soutient la santé sans créer d’anxiété.',
        mcqOptions: [
          { id: 'ap1', label: 'Compter chaque calorie au gramme près et s’interdire tout aliment plaisir.' },
          { id: 'ap2', label: 'Se peser tous les matins pour vérifier son IMC.' },
          { id: 'ap3', label: 'Ajouter progressivement des aliments nutritifs (un fruit au déjeuner, de l’eau à la place d’un soda) adaptés à son quotidien.' }
        ],
        correctMcqId: 'ap3'
      }
    ]
  }
];

const PARCOURS_B_CADENAS: CadenasModule[] = [
  {
    id: 1,
    title: 'Cadenas 1 · Station-Service vs Moteur',
    subtitle: 'Alimentation vs Nutrition & Détective des étiquettes',
    competency: 'Distinguer choix alimentaire et transformation biologique ; décrypter une étiquette',
    curriculumTag: 'Module 1 · Déjà étudié',
    athleteId: 'maya',
    unlockDigit: '6',
    introBrief:
      'Maya s’apprête à plonger pour 2h de natation. Ouvre le verrou en distinguant ses choix extérieurs du travail biologique de son corps et en analysant deux boissons.',
    challenges: [
      {
        id: 'b-c1-sort',
        type: 'binary-sort',
        title: '1.1 Le tri Station-Service vs Moteur',
        prompt: 'Classe chaque situation dans Alimentation (Choix) ou Nutrition (Transformation).',
        nudgeOnError: 'L’alimentation est un choix conscient avant d’avaler ; la nutrition est le mécanisme biologique automatique après.',
        explanation: 'Lire un emballage ou choisir un menu = Alimentation. Digérer ou transporter dans le sang = Nutrition.',
        sortItems: [
          { id: 'bs1', label: 'Regarder le prix et la liste d’ingrédients avant d’acheter', correctBucket: 'alimentation' },
          { id: 'bs2', label: 'Découper les protéines en acides aminés dans l’estomac', correctBucket: 'nutrition' },
          { id: 'bs3', label: 'Préparer sa boîte à lunch la veille avec des amis', correctBucket: 'alimentation' },
          { id: 'bs4', label: 'Transporter le glucose par le sang jusqu’aux muscles', correctBucket: 'nutrition' }
        ]
      },
      {
        id: 'b-c1-order',
        type: 'sequence-order',
        title: '1.2 Les 6 étapes de la transformation',
        prompt: 'Remets dans l’ordre exact les 6 étapes nutritionnelles de l’organisme.',
        nudgeOnError: 'Commence par Ingestion, puis Digestion, puis Absorption…',
        explanation: 'Ingestion → Digestion → Absorption → Transport → Assimilation → Excrétion.',
        sequenceItems: [
          { id: 'seq-1', label: 'Ingestion', correctIndex: 0 },
          { id: 'seq-2', label: 'Digestion', correctIndex: 1 },
          { id: 'seq-3', label: 'Absorption', correctIndex: 2 },
          { id: 'seq-4', label: 'Transport', correctIndex: 3 },
          { id: 'seq-5', label: 'Assimilation', correctIndex: 4 },
          { id: 'seq-6', label: 'Excrétion', correctIndex: 5 }
        ]
      },
      {
        id: 'b-c1-label',
        type: 'label-detective',
        title: '1.3 Détective des étiquettes : La bouteille « Hydrate Max »',
        prompt:
          'Maya boit TOUTE la bouteille de 500 ml du Produit A (attention : l’étiquette affiche 2 portions de 250 ml !). Calcule le sucre total ingéré et le nombre de morceaux de sucre (5 g), puis rends ton verdict.',
        nudgeOnError: '16 g × 2 portions = 32 g de sucre au total. Divise 32 par 5 pour obtenir environ 6 morceaux.',
        explanation: 'La bouteille entière contient 32 g de sucre (plus de 6 morceaux !) malgré la mention « Vitamines ».',
        labelData: {
          productA: {
            name: 'Boisson « Hydrate Max Vitamines »',
            marketingClaim: 'Mention « Enrichi en Vitamines + Performance » · Bouteille fluo',
            totalWeightLabel: '500 ml',
            portionsCount: 2,
            sugarPerPortionG: 16,
            proteinPerPortionG: 0,
            priceCad: 3.4
          },
          productB: {
            name: 'Eau infusée citron-menthe maison',
            marketingClaim: 'Gourde réutilisable · Sans marketing',
            totalWeightLabel: '500 ml',
            portionsCount: 2,
            sugarPerPortionG: 0,
            proteinPerPortionG: 0,
            priceCad: 0.2
          },
          expectedTotalSugarA: 32,
          expectedSugarCubesA: 6,
          questionText: 'Quel constat de détective est juste ?',
          mcqOptions: [
            { id: 'b-opt-a', label: 'En buvant toute la bouteille A, on double la portion affichée : on avale 32 g de sucre (~6 morceaux) pour 3,40 $.' },
            { id: 'b-opt-b', label: 'Le Produit A ne contient que 16 g de sucre même si on termine la bouteille.' },
            { id: 'b-opt-c', label: 'La mention « Vitamines » annule les effets de l’excès de sucre ajouté.' }
          ],
          correctMcqId: 'b-opt-a'
        }
      }
    ]
  },
  {
    id: 2,
    title: 'Cadenas 2 · Le Coffre du Métabolisme',
    subtitle: 'Calories, MB, DEJ & Limites de l’IMC',
    competency: 'Calculer une DEJ, analyser un bilan énergétique et expliquer les limites de l’IMC',
    curriculumTag: 'Module 2 · Déjà étudié',
    athleteId: 'maya',
    unlockDigit: '3',
    introBrief:
      'Calcule les besoins énergétiques quotidiens de Maya (17 ans, natation) et identifie une limite importante de l’IMC.',
    challenges: [
      {
        id: 'b-c2-rep',
        type: 'mcq',
        title: '2.1 Toutes les calories ne se valent pas',
        prompt: 'Pourquoi 100 kcal d’aliments riches en fibres (brocoli, avoine) n’apportent-elles pas la même énergie nette que 100 kcal de chips ?',
        nudgeOnError: 'Les fibres demandent plus d’énergie au tube digestif pour être dégradées.',
        explanation: 'Les aliments riches en fibres coûtent plus d’énergie à digérer et fournissent davantage de micronutriments.',
        mcqOptions: [
          { id: 'b-fib-1', label: 'Les aliments riches en fibres demandent plus d’énergie pour être digérés (énergie nette plus faible) et sont plus nutritifs.' },
          { id: 'b-fib-2', label: 'Les chips ne sont pas digérées par l’intestin.' },
          { id: 'b-fib-3', label: 'Une calorie de légume pèse moins lourd sur la balance qu’une calorie de pomme de terre.' }
        ],
        correctMcqId: 'b-fib-1'
      },
      {
        id: 'b-c2-calc',
        type: 'energy-calculator',
        title: '2.2 Calcul du MB, de la DEJ et du Bilan de Maya',
        prompt:
          'Maya a 17 ans, pèse 58 kg et a un NAP de 1,9. Calcule son MB (Schofield Fille, arrondi à l’entier), sa DEJ, puis qualifie son bilan si elle consomme 3 100 kcal/jour.',
        nudgeOnError: 'Schofield Fille : 12,2 × 58 + 746 ≈ 1 454 kcal. Multiplie ensuite par 1,9 pour obtenir la DEJ (~2 763 kcal).',
        explanation: 'MB ≈ 1 454 kcal/j · DEJ ≈ 2 763 kcal/j · Avec 3 100 kcal (> DEJ), le bilan est excédentaire.',
        energyCalcData: {
          formulaHint: 'Fille (10–18 ans) : MB = 12,2 × Poids (kg) + 746   |   DEJ = MB × NAP',
          expectedMb: 1454,
          mbTolerance: 15,
          expectedDej: 2763,
          dejTolerance: 35,
          intakeKcal: 3100,
          expectedBalance: 'excedentaire'
        }
      },
      {
        id: 'b-c2-bmi',
        type: 'mcq',
        title: '2.3 Le piège du « skinny fat » et de la composition corporelle',
        prompt: 'Une personne très sédentaire peut avoir un IMC « normal » tout en présentant des risques métaboliques. Pourquoi l’IMC passe-t-il à côté ?',
        nudgeOnError: 'L’IMC ignore la répartition entre graisse sous-cutanée, graisse viscérale profonde et masse musculaire.',
        explanation: 'L’IMC ne mesure ni la masse musculaire ni la graisse viscérale profonde autour des organes.',
        mcqOptions: [
          { id: 'b-bmi-1', label: 'L’IMC ne distingue pas le muscle de la graisse et ignore l’excès de graisse viscérale autour des organes.' },
          { id: 'b-bmi-2', label: 'L’IMC ne fonctionne que pour les personnes de plus de 50 ans.' },
          { id: 'b-bmi-3', label: 'L’IMC surestime toujours le poids des personnes qui ne font pas de sport.' }
        ],
        correctMcqId: 'b-bmi-1'
      }
    ]
  },
  {
    id: 3,
    title: 'Cadenas 3 · Le Laboratoire des Nutriments',
    subtitle: 'Macronutriments, Vitamines & Régime Sans Gluten',
    competency: 'Associer les nutriments à leurs fonctions et composer un repas sans gluten sans piège caché',
    curriculumTag: 'Module 3 · Déjà étudié',
    athleteId: 'maya',
    unlockDigit: '8',
    introBrief:
      'Maya est cœliaque (intolérance stricte au gluten). Valide les propriétés des nutriments et prépare son plateau post-natation sans aucune trace de gluten.',
    challenges: [
      {
        id: 'b-c3-macros',
        type: 'macro-match',
        title: '3.1 Valeurs énergétiques & Vitamines liposolubles',
        prompt: 'Associe chaque élément à sa caractéristique exacte.',
        nudgeOnError: 'Protéines = 4 kcal/g ; Lipides = 9 kcal/g ; Vitamines liposolubles stockées dans le foie et graisses = A, D, E, K.',
        explanation: 'Protéines 4 kcal/g, Lipides 9 kcal/g, Vitamines liposolubles A, D, E, K.',
        macroRows: [
          {
            id: 'bm1',
            nutrient: 'Protéines (Proteins)',
            role: 'Construction & réparation des fibres musculaires',
            options: ['4 kcal / g', '9 kcal / g', '2 kcal / g'],
            correctOption: '4 kcal / g'
          },
          {
            id: 'bm2',
            nutrient: 'Lipides (Fats)',
            role: 'Densité énergétique & transport de certaines vitamines',
            options: ['4 kcal / g', '9 kcal / g', '15 kcal / g'],
            correctOption: '9 kcal / g'
          },
          {
            id: 'bm3',
            nutrient: 'Vitamines liposolubles',
            role: 'Solubles dans les graisses, stockées dans le foie et tissus adipeux',
            options: ['Vitamines A, D, E, K', 'Vitamines B et C', 'Sodium et Potassium'],
            correctOption: 'Vitamines A, D, E, K'
          }
        ]
      },
      {
        id: 'b-c3-meal',
        type: 'meal-builder',
        title: '3.2 Mission Plateau Sans Gluten (Maladie cœliaque)',
        prompt:
          'Sélectionne exactement 3 aliments sains et 100 % sans gluten (Énergie + Réparation + Hydratation), en éliminant les 3 pièges.',
        nudgeOnError: 'Attention : le blé et l’extrait de malt d’orge contiennent du gluten !',
        explanation: 'Riz basmati/patate douce + œufs/poulet + eau/orange couvrent tous les besoins sans gluten.',
        mealData: {
          regimeName: 'Sans gluten (blé, orge, seigle strictement exclus)',
          requiredCount: 3,
          items: [
            { id: 'bf1', name: 'Bol de riz basmati et patate douce', role: 'Énergie (Glucides)', note: 'Naturellement sans gluten', isValid: true },
            { id: 'bf2', name: '2 œufs durs ou filet de poulet', role: 'Réparation (Protéines)', note: 'Naturellement sans gluten', isValid: true },
            { id: 'bf3', name: 'Eau plate + quartier d’orange', role: 'Hydratation', note: 'Hydratation + Vitamine C', isValid: true },
            { id: 'bf4', name: 'Barre céréalière (extrait de malt d’orge)', role: 'Piège à éliminer', note: 'L’orge contient du gluten caché', isValid: false },
            { id: 'bf5', name: 'Sandwich au pain de blé complet', role: 'Piège à éliminer', note: 'Le blé contient du gluten', isValid: false },
            { id: 'bf6', name: 'Boisson énergisante caféine/taurine', role: 'Piège à éliminer', note: 'Nuit à la récupération', isValid: false }
          ]
        }
      }
    ]
  },
  {
    id: 4,
    title: 'Cadenas 4 · Vérité ou TikTok ?',
    subtitle: 'Esprit critique, Sources fiables & Salubrité',
    competency: 'Démystifier les infox nutritionnelles, vérifier les sources et appliquer les règles d’hygiène',
    curriculumTag: 'Module 4 · Fin de programme (Séance 1)',
    athleteId: 'maya',
    unlockDigit: '1',
    introBrief:
      'Analyse trois nouvelles tendances virales vues au bord du bassin et vérifie les règles de salubrité pour la boîte à lunch de Maya.',
    challenges: [
      {
        id: 'b-c4-myths',
        type: 'myth-buster',
        title: '4.1 Vrai ou Mythe des réseaux sociaux ?',
        prompt: 'Évalue ces 3 affirmations virales : Vrai ou Mythe ?',
        nudgeOnError: 'Sauter un repas crée souvent fatigue et grignotage ; l’alimentation équilibrée suffit sans poudre à 14–17 ans ; l’eau est le meilleur hydratant.',
        explanation: 'Les 3 affirmations sont des mythes souvent utilisés pour vendre des produits.',
        mythClaims: [
          { id: 'bm-1', source: 'Vidéo virale #1', claim: '« Sauter le petit-déjeuner permet d’avoir plus de concentration en classe le matin. »', isTrue: false },
          { id: 'bm-2', source: 'Vidéo virale #2', claim: '« Il est impossible de récupérer après la natation sans acheter des poudres protéinées. »', isTrue: false },
          { id: 'bm-3', source: 'Vidéo virale #3', claim: '« L’eau seule ne sert à rien : il faut boire un soda sucré après 20 min de sport. »', isTrue: false }
        ]
      },
      {
        id: 'b-c4-source',
        type: 'mcq',
        title: '4.2 Chaîne du froid & Source fiable',
        prompt: 'Maya emporte un plat préparé avec des œufs pour 13h et cherche des conseils nutritionnels. Quel choix est correct ?',
        nudgeOnError: 'Un aliment frais sensible exige un sac isotherme avec bloc réfrigérant, et les conseils doivent venir d’un professionnel de santé publique.',
        explanation: 'Sac isotherme + bloc réfrigérant + lavage des mains + fiche rédigée par des diététistes de santé publique.',
        mcqOptions: [
          { id: 'bs-1', label: 'Garder son plat au frais avec un bloc réfrigérant, se laver les mains avant de manger et s’informer auprès d’un diététiste ou de Santé Canada.' },
          { id: 'bs-2', label: 'Laisser le plat au soleil dans les gradins pour qu’il reste tiède et suivre les conseils d’un influenceur sans diplôme.' },
          { id: 'bs-3', label: 'Jeter la moitié du plat chaque midi sans utiliser de contenant réutilisable.' }
        ],
        correctMcqId: 'bs-1'
      }
    ]
  },
  {
    id: 5,
    title: 'Cadenas 5 · Le Défi du Menu Réel',
    subtitle: 'Environnement alimentaire, Budget serré & Compromis',
    competency: 'Évaluer les compromis coût/temps/santé et adopter une stratégie nutritionnelle positive',
    curriculumTag: 'Module 5 · Fin de programme (Séance 2)',
    athleteId: 'maya',
    unlockDigit: '4',
    introBrief:
      'Maya doit préparer le repas du soir pour elle et son jeune frère avec un budget très serré de 10,00 $ et 20 minutes disponibles.',
    challenges: [
      {
        id: 'b-c5-comp',
        type: 'menu-compromise',
        title: '5.1 Scénario : Repas pour 2 avec 10,00 $',
        prompt: 'Quel menu respecte le budget tout en offrant l’équilibre du Guide alimentaire canadien (sans gluten pour Maya) ?',
        nudgeOnError: 'Cherche des aliments simples et peu coûteux (riz, œufs, légumes, légumineuses) qui nourrissent deux personnes pour 10 $.',
        explanation: 'Le riz + œufs/haricots + carottes/pommes nourrit deux personnes sainement et sans gluten sous les 10 $.',
        compromiseData: {
          scenario: 'Budget max pour 2 personnes : 10,00 $ · Temps : 20 min · Sans gluten pour Maya',
          options: [
            {
              id: 'b-comp-a',
              title: 'Option A · Pizza surgelée + soda',
              cost: '9,80 $',
              time: '18 min',
              items: ['1 pizza industrielle (contient du blé)', '1 bouteille de soda 2 L'],
              isOptimal: false
            },
            {
              id: 'b-comp-b',
              title: 'Option B · Cuisine simple d’épicerie',
              cost: '9,50 $',
              time: '20 min',
              items: ['Riz (2,00 $) + boîte de haricots rouges (1,50 $)', 'Boîte de 6 œufs (3,00 $)', 'Carottes râpées + 2 pommes (3,00 $) + eau'],
              isOptimal: true
            },
            {
              id: 'b-comp-c',
              title: 'Option C · Restauration rapide (menu réduit)',
              cost: '10,00 $',
              time: '10 min',
              items: ['2 barquettes de frites salées', '2 boissons sucrées'],
              isOptimal: false
            }
          ]
        }
      },
      {
        id: 'b-c5-pos',
        type: 'mcq',
        title: '5.2 Réflexe durable et positif',
        prompt: 'Quel geste aide à la fois le porte-monnaie, la planète et l’équilibre nutritionnel de la famille ?',
        nudgeOnError: 'Pense à la gestion des restes et au choix de l’eau du robinet en gourde.',
        explanation: 'Conserver les restes pour le lunch du lendemain et boire de l’eau en gourde réduit coût et gaspillage.',
        mcqOptions: [
          { id: 'bp1', label: 'Prévoir les justes portions, conserver les restes au frais pour le lendemain et utiliser une gourde d’eau.' },
          { id: 'bp2', label: 'Acheter uniquement des portions individuelles suremballées chaque jour.' },
          { id: 'bp3', label: 'Supprimer tous les glucides le soir même après un entraînement intense.' }
        ],
        correctMcqId: 'bp1'
      }
    ]
  }
];

const PARCOURS_C_CADENAS: CadenasModule[] = [
  {
    id: 1,
    title: 'Cadenas 1 · Station-Service vs Moteur',
    subtitle: 'Alimentation vs Nutrition & Détective des étiquettes',
    competency: 'Distinguer choix alimentaire et transformation biologique ; décrypter une étiquette',
    curriculumTag: 'Module 1 · Déjà étudié',
    athleteId: 'sam',
    unlockDigit: '8',
    introBrief:
      'Sam prépare son sac de ravitaillement pour une longue sortie en trail. Trie les notions d’alimentation et de nutrition, puis inspecte deux paquets de céréales.',
    challenges: [
      {
        id: 'c-c1-sort',
        type: 'binary-sort',
        title: '1.1 Le tri Station-Service vs Moteur',
        prompt: 'Classe chaque phrase dans Alimentation (Choix) ou Nutrition (Transformation).',
        nudgeOnError: 'Choisir / acheter / cuisiner = Alimentation ; assimiler / rejeter / transformer = Nutrition.',
        explanation: 'Cuisiner ou suivre une habitude culturelle = Alimentation. Assimiler ou excréter = Nutrition.',
        sortItems: [
          { id: 'cs1', label: 'Opter pour des aliments biologiques ou locaux au marché', correctBucket: 'alimentation' },
          { id: 'cs2', label: 'Assimiler les nutriments dans les cellules musculaires', correctBucket: 'nutrition' },
          { id: 'cs3', label: 'Suivre une recette familiale pour le petit-déjeuner', correctBucket: 'alimentation' },
          { id: 'cs4', label: 'Éliminer les déchets non digérés par l’excrétion', correctBucket: 'nutrition' }
        ]
      },
      {
        id: 'c-c1-order',
        type: 'sequence-order',
        title: '1.2 Les 6 étapes de la transformation',
        prompt: 'Remets les 6 étapes nutritionnelles dans le bon ordre.',
        nudgeOnError: 'Ingestion → Digestion → Absorption → Transport → Assimilation → Excrétion.',
        explanation: 'Trajet complet : Ingestion → Digestion → Absorption → Transport → Assimilation → Excrétion.',
        sequenceItems: [
          { id: 'seq-1', label: 'Ingestion', correctIndex: 0 },
          { id: 'seq-2', label: 'Digestion', correctIndex: 1 },
          { id: 'seq-3', label: 'Absorption', correctIndex: 2 },
          { id: 'seq-4', label: 'Transport', correctIndex: 3 },
          { id: 'seq-5', label: 'Assimilation', correctIndex: 4 },
          { id: 'seq-6', label: 'Excrétion', correctIndex: 5 }
        ]
      },
      {
        id: 'c-c1-label',
        type: 'label-detective',
        title: '1.3 Détective des étiquettes : Céréales « Fitness » vs Avoine',
        prompt:
          'Sam compare deux boîtes de 300 g (6 portions de 50 g chacune). Calcule le sucre total dans TOUT le paquet A et le nombre équivalent de morceaux de sucre (5 g), puis rends ton verdict.',
        nudgeOnError: '11 g × 6 portions = 66 g de sucre au total. Divise 66 par 5 pour trouver environ 13 morceaux.',
        explanation: 'Le paquet A (« Fitness ») renferme 66 g de sucre (~13 morceaux) contre seulement 6 g pour le paquet B !',
        labelData: {
          productA: {
            name: 'Céréales « Fitness Croquant »',
            marketingClaim: 'Mention « Forme & Énergie » · Silhouette sportive',
            totalWeightLabel: '300 g',
            portionsCount: 6,
            sugarPerPortionG: 11,
            proteinPerPortionG: 3,
            priceCad: 5.4
          },
          productB: {
            name: 'Flocons d’avoine nature',
            marketingClaim: 'Paquet simple · 1 seul ingrédient',
            totalWeightLabel: '300 g',
            portionsCount: 6,
            sugarPerPortionG: 1,
            proteinPerPortionG: 6,
            priceCad: 2.1
          },
          expectedTotalSugarA: 66,
          expectedSugarCubesA: 13,
          questionText: 'Quel verdict de détective est exact ?',
          mcqOptions: [
            { id: 'c-opt-a', label: 'Le paquet A « Fitness » contient 11 fois plus de sucre total que les flocons d’avoine et coûte plus du double.' },
            { id: 'c-opt-b', label: 'Le paquet A est moins sucré car le mot « Fitness » limite la teneur en glucides simples.' },
            { id: 'c-opt-c', label: 'Les deux paquets contiennent 11 g de sucre sur l’ensemble de la boîte.' }
          ],
          correctMcqId: 'c-opt-a'
        }
      }
    ]
  },
  {
    id: 2,
    title: 'Cadenas 2 · Le Coffre du Métabolisme',
    subtitle: 'Calories, MB (Mifflin-St Jeor), DEJ & IMC',
    competency: 'Calculer une DEJ adulte, analyser un bilan énergétique et expliquer les limites de l’IMC',
    curriculumTag: 'Module 2 · Déjà étudié',
    athleteId: 'sam',
    unlockDigit: '5',
    introBrief:
      'Sam est adulte (34 ans) : tu dois utiliser la formule de Mifflin-St Jeor pour trouver son MB et sa DEJ, puis expliquer les limites de l’IMC.',
    challenges: [
      {
        id: 'c-c2-rep',
        type: 'mcq',
        title: '2.1 Définition de la calorie & variations individuelles',
        prompt: 'Si deux athlètes mangent exactement le même repas de 600 kcal, pourquoi peuvent-ils en extraire une énergie légèrement différente ?',
        nudgeOnError: 'Pense à la flore intestinale (microbiote), aux enzymes digestives et à la longueur de l’intestin.',
        explanation: 'Le microbiote, le niveau d’enzymes et la longueur de l’intestin varient selon chaque individu.',
        mcqOptions: [
          { id: 'c-var-1', label: 'À cause des variations individuelles : enzymes digestives, microbiote intestinal et longueur de l’intestin.' },
          { id: 'c-var-2', label: 'Parce que la définition d’une kilocalorie change selon l’âge de l’athlète.' },
          { id: 'c-var-3', label: 'Parce que le Métabolisme de Base ne fonctionne que pendant le sommeil.' }
        ],
        correctMcqId: 'c-var-1'
      },
      {
        id: 'c-c2-calc',
        type: 'energy-calculator',
        title: '2.2 Calcul du MB (Mifflin-St Jeor), DEJ et Bilan de Sam',
        prompt:
          'Sam (Femme, 34 ans) pèse 62 kg, mesure 170 cm et a un NAP de 2,0. Calcule son MB (arrondi), sa DEJ, puis qualifie son bilan si elle consomme 2 700 kcal/jour.',
        nudgeOnError: 'Femme : (10×62) + (6,25×170) - (5×34) - 161 ≈ 1 352 kcal. Puis × 2,0 = 2 704 kcal. Compare à 2 700 kcal.',
        explanation: 'MB ≈ 1 352 kcal/j · DEJ ≈ 2 704 kcal/j · Avec ~2 700 kcal, le bilan est équilibré (poids stable).',
        energyCalcData: {
          formulaHint: 'Femme Adulte : MB = (10 × Poids-kg) + (6,25 × Taille-cm) − (5 × Âge) − 161   |   DEJ = MB × NAP',
          expectedMb: 1352,
          mbTolerance: 15,
          expectedDej: 2704,
          dejTolerance: 35,
          intakeKcal: 2700,
          expectedBalance: 'equilibre'
        }
      },
      {
        id: 'c-c2-bmi',
        type: 'mcq',
        title: '2.3 Limites biologiques de l’IMC',
        prompt: 'Pourquoi deux personnes ayant le même IMC de 22 peuvent-elles avoir une santé et une composition corporelle différentes ?',
        nudgeOnError: 'Pense au dimorphisme sexuel (8–10 % de masse grasse physiologique en plus chez la femme), à la densité osseuse et à la graisse viscérale.',
        explanation: 'L’IMC ignore la densité osseuse, la répartition muscle/graisse viscérale et le dimorphisme sexuel naturel.',
        mcqOptions: [
          { id: 'c-bmi-1', label: 'L’IMC ignore la densité osseuse, la proportion muscle/graisse viscérale et les différences physiologiques naturelles entre hommes et femmes.' },
          { id: 'c-bmi-2', label: 'Parce que l’IMC se calcule avec le poids en grammes divisé par l’âge.' },
          { id: 'c-bmi-3', label: 'Parce que la graisse est 18 % plus dense que le muscle.' }
        ],
        correctMcqId: 'c-bmi-1'
      }
    ]
  },
  {
    id: 3,
    title: 'Cadenas 3 · Le Laboratoire des Nutriments',
    subtitle: 'Macronutriments, Hydratation & Régime Végétarien',
    competency: 'Associer les nutriments à leurs fonctions et composer un repas végétarien équilibré',
    curriculumTag: 'Module 3 · Déjà étudié',
    athleteId: 'sam',
    unlockDigit: '3',
    introBrief:
      'Sam suit un régime végétarien (ovo-lacto) par choix éthique. Après 3h de trail en montagne, prépare-lui un repas complet sans viande ni poisson.',
    challenges: [
      {
        id: 'c-c3-macros',
        type: 'macro-match',
        title: '3.1 Rôles et besoins du Trail',
        prompt: 'Associe chaque nutriment à sa valeur énergétique ou à sa caractéristique.',
        nudgeOnError: 'Glucides 4 kcal/g ; Lipides 9 kcal/g (importants en trail long) ; Vitamines hydrosolubles B & C.',
        explanation: 'Glucides 4 kcal/g, Lipides 9 kcal/g, Vitamines B et C hydrosolubles.',
        macroRows: [
          {
            id: 'cm1',
            nutrient: 'Glucides (Carbohydrates)',
            role: 'Carburant principal pour maintenir l’intensité',
            options: ['4 kcal / g', '9 kcal / g', '7 kcal / g'],
            correctOption: '4 kcal / g'
          },
          {
            id: 'cm2',
            nutrient: 'Lipides (Fats)',
            role: 'Densité calorique & oxydation des graisses en effort long',
            options: ['4 kcal / g', '9 kcal / g', '11 kcal / g'],
            correctOption: '9 kcal / g'
          },
          {
            id: 'cm3',
            nutrient: 'Vitamines sans réserve durable (à renouveler chaque jour)',
            role: 'Éliminées par les reins en cas d’excès',
            options: ['Vitamines A, D, E, K', 'Vitamines B et C', 'Fer et Zinc'],
            correctOption: 'Vitamines B et C'
          }
        ]
      },
      {
        id: 'c-c3-meal',
        type: 'meal-builder',
        title: '3.2 Plateau Post-Trail de Sam (Régime Végétarien ovo-lacto)',
        prompt:
          'Choisis exactement 3 aliments compatibles (Énergie + Réparation + Hydratation) et élimine les 3 pièges.',
        nudgeOnError: 'Écarte toute viande/charcuterie (jambon, saucisson) ainsi que le soda énergisant.',
        explanation: 'Quinoa/lentilles + omelette au fromage + eau minérale couvrent énergie, protéines et hydratation en régime ovo-lacto-végétarien.',
        mealData: {
          regimeName: 'Végétarien ovo-lacto (sans viande ni poisson, œufs et laitages autorisés)',
          requiredCount: 3,
          items: [
            { id: 'cf1', name: 'Bol de quinoa et patates douces rôties', role: 'Énergie (Glucides)', note: 'Glucides complexes végétaux', isValid: true },
            { id: 'cf2', name: 'Omelette aux 2 œufs + fromage frais', role: 'Réparation (Protéines)', note: 'Protéines complètes ovo-lacto', isValid: true },
            { id: 'cf3', name: 'Eau minérale + poignée de baies', role: 'Hydratation', note: 'Eau + minéraux + antioxydants', isValid: true },
            { id: 'cf4', name: 'Sandwich jambon-beurre', role: 'Piège à éliminer', note: 'Contient du porc (viande interdite)', isValid: false },
            { id: 'cf5', name: 'Saucisson sec de montagne', role: 'Piège à éliminer', note: 'Viande transformée interdite', isValid: false },
            { id: 'cf6', name: 'Soda énergisant caféiné', role: 'Piège à éliminer', note: 'Sucre raffiné + stimulant', isValid: false }
          ]
        }
      }
    ]
  },
  {
    id: 4,
    title: 'Cadenas 4 · Vérité ou TikTok ?',
    subtitle: 'Esprit critique, Sources fiables & Salubrité',
    competency: 'Démystifier les infox nutritionnelles, vérifier les sources et appliquer les règles d’hygiène',
    curriculumTag: 'Module 4 · Fin de programme (Séance 1)',
    athleteId: 'sam',
    unlockDigit: '9',
    introBrief:
      'Trois affirmations circulent sur les forums de course à pied. Utilise tes connaissances scientifiques pour trier le vrai du faux.',
    challenges: [
      {
        id: 'c-c4-myths',
        type: 'myth-buster',
        title: '4.1 Vrai ou Mythe ?',
        prompt: 'Évalue ces 3 affirmations populaires : Vrai ou Mythe ?',
        nudgeOnError: 'Les jus perdent les fibres des fruits ; « sans sucre ajouté » n’égale pas 0 calorie ; A, D, E, K se stockent dans le foie et les graisses.',
        explanation: 'Ces 3 idées reçues sont des mythes courants en nutrition.',
        mythClaims: [
          { id: 'cm-1', source: 'Post réseau social #1', claim: '« Boire un verre de jus de fruits industriel apporte exactement les mêmes fibres qu’une pomme entière. »', isTrue: false },
          { id: 'cm-2', source: 'Post réseau social #2', claim: '« Un aliment étiqueté “sans sucre ajouté” contient forcément 0 calorie. »', isTrue: false },
          { id: 'cm-3', source: 'Post réseau social #3', claim: '« Les vitamines A, D, E et K sont aussitôt éliminées dans l’urine si on en prend trop. »', isTrue: false }
        ]
      },
      {
        id: 'c-c4-source',
        type: 'mcq',
        title: '4.2 Détective des sources & Durabilité',
        prompt: 'Quelle source et quel réflexe écologique Sam doit-elle privilégier ?',
        nudgeOnError: 'Privilégie les guides officiels de santé publique et les contenants réutilisables sans gaspillage.',
        explanation: 'Une fiche de santé publique/diététiste + gourde/boîte réutilisable = fiabilité scientifique + durabilité.',
        mcqOptions: [
          { id: 'cs-1', label: 'Consulter les recommandations d’un diététiste / Santé Canada et utiliser des flasques et boîtes réutilisables.' },
          { id: 'cs-2', label: 'Acheter les gélules promues par une publicité « +200 % d’énergie garantie ».' },
          { id: 'cs-3', label: 'Jeter systématiquement les restes de pâtes après chaque sortie.' }
        ],
        correctMcqId: 'cs-1'
      }
    ]
  },
  {
    id: 5,
    title: 'Cadenas 5 · Le Défi du Menu Réel',
    subtitle: 'Environnement alimentaire, Restauration rapide & Compromis',
    competency: 'Faire le meilleur compromis possible même au restaurant rapide après un match',
    curriculumTag: 'Module 5 · Fin de programme (Séance 2)',
    athleteId: 'sam',
    unlockDigit: '7',
    introBrief:
      'Après une compétition à l’extérieur, toute l’équipe s’arrête dans un restaurant rapide. Même dans cet environnement, il existe des compromis intelligents !',
    challenges: [
      {
        id: 'c-c5-comp',
        type: 'menu-compromise',
        title: '5.1 Scénario : Au restaurant rapide avec l’équipe après le match',
        prompt: 'Quelle commande représente le meilleur compromis nutritionnel et budgétaire après l’effort (option végétarienne ou équilibrée) ?',
        nudgeOnError: 'Évite les menus doubles frites/bacon et sodas géants ; préfère un wrap/salade simple + fruit + eau.',
        explanation: 'Le wrap végétarien ou grillé + salade/pomme + eau permet de récupérer sans excès de graisses saturées ni de sucre liquide.',
        compromiseData: {
          scenario: 'Lieu : Restaurant rapide après compétition · Budget : ~11 $ · Objectif : récupération digeste',
          options: [
            {
              id: 'c-comp-a',
              title: 'Option A · Menu Maxi Double Bacon',
              cost: '13,50 $',
              time: '8 min',
              items: ['Burger double fromage et bacon', 'Grande frite + grand soda sucré'],
              isOptimal: false
            },
            {
              id: 'c-comp-b',
              title: 'Option B · Compromis Équilibré',
              cost: '10,50 $',
              time: '8 min',
              items: ['Wrap haricots/légumes & fromage (ou poulet grillé)', 'Petite salade ou quartiers de pomme', 'Grande bouteille d’eau'],
              isOptimal: true
            },
            {
              id: 'c-comp-c',
              title: 'Option C · Uniquement dessert',
              cost: '6,50 $',
              time: '5 min',
              items: ['Milkshake géant chocolat-caramel', 'Beignet glacé'],
              isOptimal: false
            }
          ]
        }
      },
      {
        id: 'c-c5-pos',
        type: 'mcq',
        title: '5.2 Principe clé de littératie alimentaire',
        prompt: 'Quel compromis positif résume l’objectif final du module Nutrition ?',
        nudgeOnError: 'On cherche un équilibre réaliste basé sur l’ajout de nutriments, adapté à son temps et à son budget.',
        explanation: 'Adapter ses choix à son budget, son temps et son accès tout en ajoutant des aliments nutritifs.',
        mcqOptions: [
          { id: 'cp1', label: 'Faire des choix réalistes selon son budget et son temps en ajoutant de l’eau, des fruits/légumes et de bonnes protéines.' },
          { id: 'cp2', label: 'Ne jamais sortir manger avec son équipe.' },
          { id: 'cp3', label: 'Remplacer tous les repas par des barres industrielles.' }
        ],
        correctMcqId: 'cp1'
      }
    ]
  }
];

export const PARCOURS_LIST: ParcoursDefinition[] = [
  {
    id: 'A',
    label: 'Parcours A · Dossier Malick / Léo (Basketball)',
    athleteId: 'malick-diarra',
    tagline: 'Code différent · Étiquettes sport, calcul énergétique, vigilance gélatine',
    cadenas: PARCOURS_A_CADENAS
  },
  {
    id: 'B',
    label: 'Parcours B · Dossier Amélie / Maya (Collectif)',
    athleteId: 'amelie-girard',
    tagline: 'Code différent · Boisson vitamines, calcul énergétique, régime sans gluten',
    cadenas: PARCOURS_B_CADENAS
  },
  {
    id: 'C',
    label: 'Parcours C · Dossier Alix / Sam (Trail)',
    athleteId: 'alix-devaux',
    tagline: 'Code différent · Céréales Fitness, Mifflin-St Jeor, régime végétalien/végétarien',
    cadenas: PARCOURS_C_CADENAS
  }
];

export function getParcoursById(id: ParcoursId): ParcoursDefinition {
  return PARCOURS_LIST.find((p) => p.id === id) ?? PARCOURS_LIST[0];
}

export function assignParcoursForStudent(
  setting: 'auto' | ParcoursId | 'choice',
  studentName: string,
  chosen?: ParcoursId
): ParcoursId {
  if (setting === 'A' || setting === 'B' || setting === 'C') return setting;
  if (setting === 'choice' && chosen) return chosen;
  // Deterministic hash on student name so classmates with different names spread evenly across A, B, C
  const clean = studentName.trim().toLowerCase();
  let hash = 0;
  for (let i = 0; i < clean.length; i++) {
    hash = (hash * 31 + clean.charCodeAt(i)) >>> 0;
  }
  const pool: ParcoursId[] = ['A', 'B', 'C'];
  return pool[hash % 3];
}

export function assignAthleteForStudent(
  athletes: AthleteProfile[],
  studentName: string,
  parcoursId: ParcoursId
): AthleteProfile {
  if (athletes.length === 0) {
    throw new Error('Aucun athlète disponible');
  }
  if (athletes.length <= 3) {
    const preferredId =
      parcoursId === 'A'
        ? 'malick-diarra'
        : parcoursId === 'B'
        ? 'amelie-girard'
        : 'alix-devaux';
    return athletes.find((a) => a.id === preferredId) ?? athletes[0];
  }
  const clean = studentName.trim().toLowerCase();
  let hash = 7;
  for (let i = 0; i < clean.length; i++) {
    hash = (hash * 37 + clean.charCodeAt(i)) >>> 0;
  }
  return athletes[hash % athletes.length];
}

export function buildDynamicEnergyChallenge(
  athlete: AthleteProfile,
  studentName: string,
  baseChallenge: ChallengeItem
): ChallengeItem {
  const { formulaEquation, mb } = calculateMB(athlete);
  const dej = calculateDEJ(athlete);

  // Pick a deterministic balance scenario (-450 kcal, ~equal, or +350 kcal)
  let hash = 0;
  const seed = `${studentName}:${athlete.id}`;
  for (let i = 0; i < seed.length; i++) {
    hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  }
  const scenarioIdx = hash % 3;
  const intakeKcal =
    scenarioIdx === 0
      ? Math.max(1200, Math.round((dej - 450) / 50) * 50)
      : scenarioIdx === 1
      ? Math.round(dej / 50) * 50
      : Math.round((dej + 400) / 50) * 50;

  const expectedBalance: 'excedentaire' | 'equilibre' | 'deficitaire' =
    intakeKcal - dej > 150
      ? 'excedentaire'
      : dej - intakeKcal > 150
      ? 'deficitaire'
      : 'equilibre';

  return {
    ...baseChallenge,
    title: `2.2 Calcul du MB, de la DEJ et du Bilan de ${athlete.name.split(' ')[0]}`,
    prompt: `${athlete.name} a ${athlete.age} ans (${
      athlete.sex === 'M' ? 'Garçon / Homme' : 'Fille / Femme'
    }), pèse ${athlete.weightKg} kg, mesure ${athlete.heightCm} cm et a un NAP de ${athlete.nap.toFixed(
      1
    )}. Calcule son MB (arrondi), sa DEJ, puis qualifie son bilan avec un apport de ${intakeKcal} kcal/jour.`,
    nudgeOnError: `Utilise la formule affichée pour ${athlete.name.split(' ')[0]}, puis multiplie le MB par ${athlete.nap.toFixed(
      1
    )} et compare ${intakeKcal} kcal à la DEJ.`,
    explanation: `Pour ${athlete.name} : MB ≈ ${mb} kcal/j · DEJ ≈ ${dej} kcal/j · Avec ${intakeKcal} kcal, le bilan est ${expectedBalance}.`,
    energyCalcData: {
      formulaHint: `${formulaEquation}   |   DEJ = MB × NAP`,
      expectedMb: mb,
      mbTolerance: 20,
      expectedDej: dej,
      dejTolerance: 40,
      intakeKcal,
      expectedBalance
    }
  };
}

export const REMAINING_CURRICULUM_PLAN = [
  {
    session: 'Séance 1 (50 min) · « Vérité ou TikTok ? »',
    cadenasCovered: 'Évaluée par le Cadenas 4',
    objectives:
      'Esprit critique face aux réseaux sociaux (7e–8e), fiabilité des sources (Santé Canada vs influenceurs), salubrité (chaîne du froid) et lutte contre le gaspillage alimentaire.',
    activities: [
      '0–10 min : Vote en mouvement sur 4 mythes viraux (glucides le soir, boissons énergisantes, mégadoses).',
      '10–25 min : Atelier « Détective des sources » en équipes de 3 (post d’influenceur vs pub vs fiche Santé Canada).',
      '25–40 min : L’assiette durable et la salubrité autour d’une boîte à lunch type.',
      '40–50 min : Carte de sortie (impact sur concentration/humeur + 1 source fiable).'
    ]
  },
  {
    session: 'Séance 2 (50 min) · « Le Défi du Menu Réel »',
    cadenasCovered: 'Évaluée par le Cadenas 5',
    objectives:
      'Environnement alimentaire local (9e), aliments entiers vs ultra-transformés, compromis coût/temps/santé et logique positive d’ajout de nutriments.',
    activities: [
      '0–10 min : Cartographie des points d’alimentation à moins de 10 min de l’école.',
      '10–35 min : Jeu de rôle « Le Défi des Compromis » (7 $ / 15 min avant entraînement ; budget serré ; fast-food post-match).',
      '35–45 min : Mise en commun des compromis réalisés.',
      '45–50 min : Clôture « Stratégie personnelle » positive intégrée au bilan nutritionnel.'
    ]
  }
];
