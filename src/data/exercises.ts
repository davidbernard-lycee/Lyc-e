import { InteractiveExercise, ModuleProgressId } from '../types/game';

export const MODULE_EXERCISES: Record<ModuleProgressId, InteractiveExercise[]> = {
  // =========================================================================
  // UNIT 1 (À PART) · INTRODUCTION : LES COULISSES DE LA PERFORMANCE
  // Exercices centrés uniquement sur la notion de performance sportive (inédits)
  // =========================================================================
  unit1: [
    {
      id: 'u1-ex1',
      type: 'slider-challenge',
      competencyId: 'C1',
      title: 'Atelier 1 · Régler l’affûtage avant une finale',
      prompt:
        'Une nageuse a un Potentiel fixé à 85/100. Ajuste sa Charge d’entraînement et sa Fatigue cumulée pour atteindre un Indice de Performance d’au moins 150 tout en évitant le sous-entraînement et le surentraînement.',
      explanation:
        'Bravo ! Avant une compétition majeure, on maintient les acquis avec une charge solide tout en abaissant fortement la fatigue : le rapport Charge/Fatigue maximise la performance le jour J.',
      sliderProblem: {
        mode: 'perf-tapering',
        targetDescription: 'Objectif : Indice de Performance ≥ 150 en phase d’affûtage.'
      }
    },
    {
      id: 'u1-ex2',
      type: 'binary-sort',
      competencyId: 'C1',
      title: 'Atelier 2 · Évolution lente vs Varie rapidement',
      prompt:
        'Dans l’équation Performance = Potentiel × (Charge ÷ Fatigue), classe chaque variable ou événement selon la vitesse à laquelle il évolue.',
      explanation:
        'Le Potentiel et les adaptations de Charge évoluent lentement (mois/années), alors que la Fatigue varie rapidement selon le sommeil ou l’accumulation de stress.',
      leftBucketLabel: 'Évolution lente',
      rightBucketLabel: 'Varie rapidement',
      sortCards: [
        {
          id: 'u1-s1',
          label: 'Bagage génétique et technique construite sur 5 ans',
          correctBucket: 'left'
        },
        {
          id: 'u1-s2',
          label: 'Deux mauvaises nuits consécutives à 5h30 de sommeil',
          correctBucket: 'right'
        },
        {
          id: 'u1-s3',
          label: 'Pic de stress et de crispation la veille d’une finale',
          correctBucket: 'right'
        },
        {
          id: 'u1-s4',
          label: 'Progression progressive de l’endurance sur une saison',
          correctBucket: 'left'
        },
        {
          id: 'u1-s5',
          label: 'Baisse rapide de fatigue grâce à 48h de repos bien ciblé',
          correctBucket: 'right'
        },
        {
          id: 'u1-s6',
          label: 'Adaptation osseuse et musculaire de fond d’un athlète',
          correctBucket: 'left'
        }
      ]
    },
    {
      id: 'u1-ex3',
      type: 'sequence-order',
      competencyId: 'C1',
      title: 'Atelier 3 · Chronologie d’une préparation réussie',
      prompt:
        'Remets dans l’ordre chronologique les 5 phases d’une saison menant au Pic de forme le jour de la compétition.',
      explanation:
        'On commence par reprendre progressivement, puis on développe la Charge, on ajuste si la Fatigue grimpe, on affûte 1 à 2 semaines avant, puis on performe le jour J.',
      sequenceSteps: [
        {
          id: 'u1-seq-1',
          label: 'Reprise progressive à faible charge pour réhabituer les tendons',
          correctIndex: 0
        },
        {
          id: 'u1-seq-2',
          label: 'Bloc de développement intensif pour élever la Charge utile',
          correctIndex: 1
        },
        {
          id: 'u1-seq-3',
          label: 'Détection d’un début de surcharge et ajout d’une journée de récupération',
          correctIndex: 2
        },
        {
          id: 'u1-seq-4',
          label: 'Affûtage (taper) : diminution du volume pour vider la Fatigue cumulée',
          correctIndex: 3
        },
        {
          id: 'u1-seq-5',
          label: 'Jour J : Charge conservée haute et Fatigue basse → Pic de forme',
          correctIndex: 4
        }
      ]
    },
    {
      id: 'u1-ex4',
      type: 'perf-two-phases',
      competencyId: 'C1',
      title: 'Atelier 4 · Calculer l’Indice et identifier les deux phases',
      prompt:
        'Un coureur possède un Potentiel de 90. Pour chacune des deux situations ci-dessous, calcule son Indice de Performance avec la formule Potentiel × (Charge ÷ Fatigue), puis détermine dans quelle phase il se trouve.',
      explanation:
        'Situation 1 : 90 × (60 ÷ 75) = 72 — la fatigue dépasse nettement la charge utile, c’est le surentraînement. Situation 2 : 90 × (60 ÷ 50) = 108 — la fatigue est maîtrisée par rapport à la charge, c’est une phase d’équilibre.',
      twoPhasesProblem: {
        cases: [
          {
            id: 'u1-p1',
            title: 'Calcul 1 · Semaine chargée sans récupération',
            scenario: 'Potentiel = 90 · Charge d’entraînement = 60 · Fatigue cumulée = 75',
            expectedValue: 72,
            tolerance: 1,
            expectedPhase: 'surentrainement'
          },
          {
            id: 'u1-p2',
            title: 'Calcul 2 · Après ajustement du sommeil et du repos',
            scenario: 'Potentiel = 90 · Charge d’entraînement = 60 · Fatigue cumulée = 50',
            expectedValue: 108,
            tolerance: 1,
            expectedPhase: 'equilibre'
          }
        ]
      }
    },
    {
      id: 'u1-ex5',
      type: 'mcq',
      competencyId: 'C1',
      title: 'Atelier 5 · Diagnostic d’entraîneur',
      prompt:
        'Un sportif double brutalement son volume d’entraînement sans modifier ses nuits de 6h30. Après trois semaines, ses chronos régressent. Quelle explication correspond à l’équation du cours ?',
      explanation:
        'Le dénominateur (Fatigue cumulée) a augmenté plus vite que le numérateur (Charge) : le rapport Charge/Fatigue s’effondre, c’est la surcharge.',
      mcqOptions: [
        {
          id: 'u1-q5-a',
          label: 'La Fatigue cumulée a augmenté plus vite que les acquis : l’état de surcharge fait chuter le rapport Charge / Fatigue'
        },
        {
          id: 'u1-q5-b',
          label: 'Son Potentiel génétique a diminué de moitié en trois semaines'
        },
        {
          id: 'u1-q5-c',
          label: 'Il se trouve en phase d’affûtage pré-compétition'
        },
        {
          id: 'u1-q5-d',
          label: 'Sa charge d’entraînement est encore trop faible (sous-entraînement)'
        }
      ],
      correctMcqId: 'u1-q5-a'
    }
  ],

  // =========================================================================
  // MODULE 1 · ALIMENTATION ET NUTRITION — UNIT 2
  // 1 jeu tri + 1 relais séquence + 1 comparateur étiquettes + 1 travail régimes athlètes + 1 QCM inédit
  // =========================================================================
  unit2: [
    {
      id: 'u2-ex1',
      type: 'binary-sort',
      competencyId: 'C2',
      title: 'Jeu 1 · Alimentation vs Nutrition',
      prompt:
        'Trie ces 6 situations dans le bon camp : Alimentation ou Nutrition.',
      explanation:
        'Tout ce qui relève de la décision, du goût, du prix ou de l’emballage appartient à l’Alimentation ; la transformation chimique/cellulaire appartient à la Nutrition.',
      leftBucketLabel: 'Alimentation',
      rightBucketLabel: 'Nutrition',
      sortCards: [
        {
          id: 'u2-s1',
          label: 'Comparer le prix au kilo de deux paquets de flocons d’avoine',
          correctBucket: 'left'
        },
        {
          id: 'u2-s2',
          label: 'Découper les grosses molécules d’amidon en glucose par les enzymes',
          correctBucket: 'right'
        },
        {
          id: 'u2-s3',
          label: 'Choisir un menu sans porc par tradition familiale ou religieuse',
          correctBucket: 'left'
        },
        {
          id: 'u2-s4',
          label: 'Faire passer les acides aminés à travers la paroi de l’intestin grêle',
          correctBucket: 'right'
        },
        {
          id: 'u2-s5',
          label: 'Être attiré par une affiche publicitaire devant un fast-food',
          correctBucket: 'left'
        },
        {
          id: 'u2-s6',
          label: 'Reconstruire les réserves de glycogène dans les fibres musculaires',
          correctBucket: 'right'
        }
      ]
    },
    {
      id: 'u2-ex2',
      type: 'sequence-order',
      competencyId: 'C2',
      title: 'Jeu 2 · Le Relais du Moteur sur un bol de riz-poulet',
      prompt:
        'Remets dans l’ordre exact les 6 étapes biologiques qui transforment ce repas d’après-match en énergie musculaire.',
      explanation:
        'Le trajet suit toujours : Ingestion → Digestion → Absorption intestinale → Transport sanguin → Assimilation cellulaire → Excrétion.',
      sequenceSteps: [
        {
          id: 'u2-seq-1',
          label: 'Ingestion : mastiquer une bouchée de riz et de poulet',
          correctIndex: 0
        },
        {
          id: 'u2-seq-2',
          label: 'Digestion : broyer et découper chimiquement dans l’estomac et le duodénum',
          correctIndex: 1
        },
        {
          id: 'u2-seq-3',
          label: 'Absorption : traverser les villosités intestinales vers les capillaires',
          correctIndex: 2
        },
        {
          id: 'u2-seq-4',
          label: 'Transport : acheminer les nutriments par la circulation sanguine',
          correctIndex: 3
        },
        {
          id: 'u2-seq-5',
          label: 'Assimilation : utiliser glucose et acides aminés dans les cellules du muscle',
          correctIndex: 4
        },
        {
          id: 'u2-seq-6',
          label: 'Excrétion : éliminer les résidus non digérés et déchets métaboliques',
          correctIndex: 5
        }
      ]
    },
    {
      id: 'u2-ex3',
      type: 'label-detective',
      competencyId: 'C2',
      title: 'Activité 3 · Comparateur d’étiquettes alimentaires',
      prompt:
        'Compare le poids total de sucre dans le paquet A (« Turbo-Volt Pro ») et dans le paquet B (« Lait cacaoté peu sucré ») à partir de la portion et du volume du paquet.',
      explanation:
        'Attention au nombre de portions par paquet : Produit A = 2 portions × 18 g = 36 g de sucre au total dans la bouteille de 500 mL, contre 1 portion × 11 g = 11 g dans le Produit B de 250 mL.',
      labelDuel: {
        productA: {
          name: 'Boisson « Turbo-Volt Pro »',
          servingSize: '250 mL',
          volumeOrWeight: '500 mL (2 portions)',
          portions: 2,
          sugarPerPortionG: 18
        },
        productB: {
          name: 'Lait cacaoté peu sucré (ou soja enrichi)',
          servingSize: '250 mL',
          volumeOrWeight: '250 mL (1 portion)',
          portions: 1,
          sugarPerPortionG: 11
        },
        expectedTotalSugarA: 36,
        expectedTotalSugarB: 11,
        verdictOptions: [
          {
            id: 'vd-a',
            label: 'Le Produit A contient moins de sucre par paquet que le Produit B'
          },
          {
            id: 'vd-b',
            label: 'Le Produit B contient moins de sucre par paquet que le Produit A'
          },
          {
            id: 'vd-c',
            label: 'Les deux paquets contiennent exactement le même poids de sucre'
          }
        ],
        correctVerdictId: 'vd-b'
      }
    },
    {
      id: 'u2-ex4',
      type: 'athlete-regime-audit',
      competencyId: 'C3',
      title: 'Activité 4 · Enquête Régimes sur nos fiches d’athlètes',
      prompt:
        'En t’appuyant sur les fiches de Malick Diarra, Amélie Girard et Ophélie Marchand, distingue choix culturel vs contrainte biologique et élimine l’erreur sur chaque plateau repas.',
      explanation:
        'Halal et Casher sont des choix religieux/culturels avec des règles précises (pas de gélatine porcine ni mélange viande+lait en casher) ; la maladie cœliaque est une contrainte biologique auto-immune face au gluten.',
      regimeAuditCases: [
        {
          id: 'reg-malick',
          athleteName: 'Malick Diarra (Basketball)',
          sport: 'Basketball · 2,21 m · 104 kg',
          regimeName: 'Halal',
          categoryExpected: 'choix',
          options: [
            {
              id: 'm-opt-1',
              label: 'Donner des bonbons énergétiques gélifiés contenant de la gélatine de porc'
            },
            {
              id: 'm-opt-2',
              label: 'Proposer riz complet, poulet certifié halal, légumes grillés et dattes'
            },
            {
              id: 'm-opt-3',
              label: 'Supprimer tous les produits laitiers et le pain par obligation médicale'
            }
          ],
          correctOptionId: 'm-opt-2'
        },
        {
          id: 'reg-amelie',
          athleteName: 'Amélie Girard (Soccer)',
          sport: 'Football · Semi-pro Québec',
          regimeName: 'Maladie cœliaque (sans gluten)',
          categoryExpected: 'biologique',
          options: [
            {
              id: 'a-opt-1',
              label: 'Servir un grand bol de pâtes de blé complet avec sauce à l’orge'
            },
            {
              id: 'a-opt-2',
              label: 'Remplacer par du riz basmati ou du quinoa + poisson + légumes (sans trace de blé/orge/seigle)'
            },
            {
              id: 'a-opt-3',
              label: 'Retirer une petite croûte de pain du sandwich juste avant qu’elle mange'
            }
          ],
          correctOptionId: 'a-opt-2'
        },
        {
          id: 'reg-ophelie',
          athleteName: 'Ophélie Marchand (Hockey sur glace)',
          sport: 'Hockey sur glace · Pro féminine',
          regimeName: 'Casher',
          categoryExpected: 'choix',
          options: [
            {
              id: 'o-opt-1',
              label: 'Servir un escalope de bœuf casher accompagnée d’un grand verre de lait au même repas'
            },
            {
              id: 'o-opt-2',
              label: 'Servir un burger au fromage avec crevettes sautées'
            },
            {
              id: 'o-opt-3',
              label: 'Séparer les repas lactés et carnés : ex. saumon certifié + riz + salade, sans porc ni fruits de mer'
            }
          ],
          correctOptionId: 'o-opt-3'
        }
      ]
    },
    {
      id: 'u2-ex5',
      type: 'mcq',
      competencyId: 'C2',
      title: 'QCM 5 · Étiquettes & Aliments ultra-transformés',
      prompt:
        'D’après l’étude canadienne citée dans le cours (Moubarac, 2025), quel réflexe protège le mieux la santé et la performance face aux rayons du supermarché ?',
      explanation:
        'Les aliments ultra-transformés concentrent sucres cachés, additifs et sel (impliqués dans ~37 % des maladies cardiaques et 38 % des décès évitables) ; lire la liste d’ingrédients et privilégier les aliments bruts ou peu transformés fait la différence.',
      mcqOptions: [
        {
          id: 'u2-q5-a',
          label: 'Se fier uniquement au slogan « BIO » ou « Protéiné » écrit en gros sur l’avant'
        },
        {
          id: 'u2-q5-b',
          label: 'Lire la liste d’ingrédients (longueur, additifs) et privilégier les aliments bruts ou peu transformés'
        },
        {
          id: 'u2-q5-c',
          label: 'Choisir toujours l’emballage le plus cher car le prix garantit l’absence de sucre ajouté'
        },
        {
          id: 'u2-q5-d',
          label: 'Ne jamais regarder le nombre de portions dans un paquet ou une bouteille'
        }
      ],
      correctMcqId: 'u2-q5-b'
    }
  ],

  // =========================================================================
  // MODULE 1 · ALIMENTATION ET NUTRITION — UNIT 3 (L'ÉNERGIE DU CORPS)
  // =========================================================================
  unit3: [
    {
      id: 'u3-ex1',
      type: 'macro-match',
      competencyId: 'C4',
      title: 'Atelier 1 · À quoi sert l’énergie de ta journée ?',
      prompt:
        'Associe chaque part moyenne de la dépense énergétique journalière (DEJ) au bon poste biologique.',
      explanation:
        'Environ 70 % de l’énergie maintient les fonctions vitales au repos (MB), 20 % finance les mouvements et 10 % assure digestion et chaleur.',
      matchPairs: [
        {
          id: 'u3-m1',
          label: 'Faire battre le cœur, respirer et maintenir le cerveau actif au repos',
          options: ['~10 % Digestion & thermorégulation', '~70 % Métabolisme de base (MB)', '~20 % Activité physique'],
          correctOption: '~70 % Métabolisme de base (MB)'
        },
        {
          id: 'u3-m2',
          label: 'Courir en EPS, monter les escaliers et s’entraîner au club',
          options: ['~70 % Métabolisme de base (MB)', '~20 % Activité physique', '~10 % Digestion & thermorégulation'],
          correctOption: '~20 % Activité physique'
        },
        {
          id: 'u3-m3',
          label: 'Digérer le repas et réguler la température corporelle à 37 °C',
          options: ['~20 % Activité physique', '~10 % Digestion & thermorégulation', '~70 % Métabolisme de base (MB)'],
          correctOption: '~10 % Digestion & thermorégulation'
        }
      ]
    },
    {
      id: 'u3-ex2',
      type: 'energy-calculator',
      competencyId: 'C4',
      title: 'Atelier 2 · Calculer MB et DEJ de Maude Tremblay (Fiche 2)',
      prompt:
        'Maude Tremblay (19 ans, Femme, 65 kg, 178 cm, NAP 2,1) consomme 2 700 kcal aujourd’hui. Calcule son MB adulte (Mifflin-St Jeor), sa DEJ et diagnostique son bilan.',
      explanation:
        'MB = 10×65 + 6,25×178 − 5×19 − 161 = 650 + 1112,5 − 95 − 161 ≈ 1507 kcal. DEJ = 1507 × 2,1 ≈ 3164 kcal. Avec 2 700 kcal, elle est en déficit (−464 kcal) !',
      energyProblem: {
        athleteName: 'Maude Tremblay (19 ans · F · 65 kg · 178 cm · NAP 2,1)',
        formulaText: 'MB Femme (Mifflin-St Jeor) = (10 × Poids) + (6,25 × Taille cm) − (5 × Âge) − 161 ; DEJ = MB × NAP',
        expectedMb: 1507,
        mbTolerance: 25,
        expectedDej: 3164,
        dejTolerance: 50,
        intakeKcal: 2700,
        expectedBalance: 'deficitaire'
      }
    },
    {
      id: 'u3-ex3',
      type: 'binary-sort',
      competencyId: 'C4',
      title: 'Atelier 3 · Facteurs modifiables vs non modifiables',
      prompt:
        'Classe les 6 facteurs qui influencent la corpulence et la composition du corps.',
      explanation:
        'On peut agir sur l’activité physique, le sommeil, la qualité alimentaire et la gestion du stress ; on ne modifie ni sa génétique, ni son âge chronologique, ni son stade de puberté.',
      leftBucketLabel: 'Modifiable par nos habitudes',
      rightBucketLabel: 'Non modifiable (biologie)',
      sortCards: [
        { id: 'u3-f1', label: 'Patrimoine génétique hérité des parents', correctBucket: 'right' },
        { id: 'u3-f2', label: 'Durée hebdomadaire d’activité physique et d’EPS', correctBucket: 'left' },
        { id: 'u3-f3', label: 'Stade biologique de puberté à 13–14 ans', correctBucket: 'right' },
        { id: 'u3-f4', label: 'Régularité des heures de sommeil chaque semaine', correctBucket: 'left' },
        { id: 'u3-f5', label: 'Âge chronologique et sexe biologique', correctBucket: 'right' },
        { id: 'u3-f6', label: 'Choix quotidiens entre produits bruts et ultra-transformés', correctBucket: 'left' }
      ]
    },
    {
      id: 'u3-ex4',
      type: 'macro-match',
      competencyId: 'C4',
      title: 'Atelier 4 · Les 3 failles scientifiques de l’IMC',
      prompt:
        'Relie chaque cas concret d’athlète ou d’adolescent à la limite précise de l’IMC qui l’explique.',
      explanation:
        'L’IMC = Poids / Taille² ne voit ni le muscle (+18 % plus dense), ni la graisse viscérale cachée, ni l’asynchronie de croissance taille/masse à l’adolescence.',
      matchPairs: [
        {
          id: 'u3-imc1',
          label: 'Malick Diarra (2,21 m, 104 kg très sec et musclé) ou un rugbyman affiche un IMC > 25',
          options: [
            'Asynchronie de croissance pubertaire',
            'Muscle ~18 % plus dense que la graisse',
            'Profil « skinny fat » (graisse viscérale)',
            'Variation quotidienne liée à l’hydratation'
          ],
          correctOption: 'Muscle ~18 % plus dense que la graisse'
        },
        {
          id: 'u3-imc2',
          label: 'Une personne sédentaire a un IMC « normal » de 21 mais très peu de muscle et du gras autour des organes',
          options: [
            'Muscle ~18 % plus dense que la graisse',
            'Profil « skinny fat » (graisse viscérale)',
            'Asynchronie de croissance pubertaire',
            'Variation quotidienne liée à l’hydratation'
          ],
          correctOption: 'Profil « skinny fat » (graisse viscérale)'
        },
        {
          id: 'u3-imc3',
          label: 'En classe de 4e, un élève grandit de 9 cm en 6 mois avant que sa masse musculaire ne rattrape',
          options: [
            'Profil « skinny fat » (graisse viscérale)',
            'Asynchronie de croissance pubertaire',
            'Muscle ~18 % plus dense que la graisse',
            'Variation quotidienne liée à l’hydratation'
          ],
          correctOption: 'Asynchronie de croissance pubertaire'
        }
      ]
    },
    {
      id: 'u3-ex5',
      type: 'mcq',
      competencyId: 'C4',
      title: 'QCM 5 · Pourquoi 100 kcal ≠ 100 kcal ?',
      prompt:
        'Un élève compare 100 kcal d’amandes et de légumes crus à 100 kcal de bonbons industriels. Pourquoi l’énergie réellement absorbée n’est-elle pas identique ?',
      explanation:
        'Les fibres et la matrice solide des aliments entiers coûtent de l’énergie à mâcher et digérer et nourrissent le microbiote, tandis que les sucres purs sont absorbés presque intégralement sans effort digestif.',
      mcqOptions: [
        {
          id: 'u3-q5-a',
          label: 'Parce que la chaleur du soleil détruit les calories des amandes'
        },
        {
          id: 'u3-q5-b',
          label: 'Parce que les fibres demandent de l’énergie à digérer et une part nourrit le microbiote au lieu d’être stockée'
        },
        {
          id: 'u3-q5-c',
          label: 'Parce que les bonbons ne contiennent aucun glucide'
        },
        {
          id: 'u3-q5-d',
          label: 'Parce que la balance mesure seulement le volume d’eau'
        }
      ],
      correctMcqId: 'u3-q5-b'
    }
  ],

  // =========================================================================
  // MODULE 1 · ALIMENTATION ET NUTRITION — UNIT 4 (NUTRIMENTS ESSENTIELS)
  // =========================================================================
  unit4: [
    {
      id: 'u4-ex1',
      type: 'macro-match',
      competencyId: 'C5',
      title: 'Atelier 1 · Rôle des familles de nutriments',
      prompt: 'Associe chaque nutriment à son rôle principal dans l’organisme.',
      explanation:
        'Les glucides sont le carburant principal du muscle et du cerveau ; les lipides assurent les réserves d’énergie, hormones et membranes ; les protéines construisent et réparent les fibres musculaires.',
      matchPairs: [
        {
          id: 'u4-m1',
          label: 'Glucides (pâtes, riz, fruits)',
          options: [
            'Régulation enzymatique et minérale',
            'Carburant rapide et durable du muscle et du cerveau',
            'Réserve d’énergie et membranes cellulaires',
            'Construction et réparation des fibres musculaires'
          ],
          correctOption: 'Carburant rapide et durable du muscle et du cerveau'
        },
        {
          id: 'u4-m2',
          label: 'Lipides (huile d’olive, noix, avocat)',
          options: [
            'Réserve d’énergie, hormones et membranes cellulaires',
            'Construction et réparation des fibres musculaires',
            'Transport sanguin et sudation uniquement',
            'Carburant rapide et durable du muscle et du cerveau'
          ],
          correctOption: 'Réserve d’énergie, hormones et membranes cellulaires'
        },
        {
          id: 'u4-m3',
          label: 'Protéines (œufs, poisson, lentilles)',
          options: [
            'Carburant explosif immédiat uniquement',
            'Construction et réparation des fibres musculaires',
            'Solidité osseuse directe et hydratation',
            'Réserve d’énergie et hormones'
          ],
          correctOption: 'Construction et réparation des fibres musculaires'
        }
      ]
    },
    {
      id: 'u4-ex2',
      type: 'number-input',
      competencyId: 'C5',
      title: 'Atelier 2 · Calculer les glucides de Kiptoo Bett (Marathonien)',
      prompt:
        'Kiptoo Bett (marathonien, 56 kg) court 200 km/semaine. Ses besoins en glucides sont de 6 à 9 g/kg/jour. Calcule la quantité MINIMALE de glucides (en grammes) qu’il doit consommer chaque jour.',
      explanation:
        '56 kg × 6 g/kg = 336 g de glucides par jour au minimum (et jusqu’à 56 × 9 = 504 g/j les jours de très gros volume).',
      numberProblem: {
        unitLabel: 'g de glucides / jour (min)',
        hint: '56 × 6 = ?',
        expectedValue: 336,
        tolerance: 0
      }
    },
    {
      id: 'u4-ex3',
      type: 'binary-sort',
      competencyId: 'C5',
      title: 'Atelier 3 · Sels minéraux vs Oligo-éléments',
      prompt:
        'Classe chaque minéral selon le besoin quantitatif quotidien : grammes/centaines de mg (Sel minéral) ou traces infimes (Oligo-élément).',
      explanation:
        'Calcium, Sodium, Potassium et Magnésium sont des sels minéraux ; Fer, Iode et Zinc sont des oligo-éléments nécessaires en toutes petites quantités.',
      leftBucketLabel: 'Sel minéral (macro-minéral)',
      rightBucketLabel: 'Oligo-élément (traces vitales)',
      sortCards: [
        { id: 'u4-min1', label: 'Calcium (solidité des os et contraction)', correctBucket: 'left' },
        { id: 'u4-min2', label: 'Fer (transport de l’oxygène par l’hémoglobine)', correctBucket: 'right' },
        { id: 'u4-min3', label: 'Sodium (équilibre hydrique et pertes de sueur)', correctBucket: 'left' },
        { id: 'u4-min4', label: 'Iode (fonctionnement de la thyroïde)', correctBucket: 'right' },
        { id: 'u4-min5', label: 'Potassium (influx nerveux musculaire)', correctBucket: 'left' },
        { id: 'u4-min6', label: 'Zinc (défenses immunitaires et cicatrisation)', correctBucket: 'right' }
      ]
    },
    {
      id: 'u4-ex4',
      type: 'macro-match',
      competencyId: 'C5',
      title: 'Atelier 4 · Carences courantes : Fer et Vitamines A, C, D',
      prompt:
        'Relie chaque signe concret à la carence correspondante (Fer, Vitamine A, Vitamine C ou Vitamine D).',
      explanation:
        'Le fer transporte l’oxygène via l’hémoglobine ; la vitamine A soutient la vision nocturne ; la vitamine C aide les défenses et la cicatrisation ; la vitamine D (liée au soleil) aide à fixer le calcium sur les os.',
      matchPairs: [
        {
          id: 'u4-c1',
          label: 'Fatigue inhabituelle à l’effort et essoufflement rapide : le sang transporte moins bien l’oxygène vers les muscles',
          options: ['Carence en Fer', 'Carence en Vitamine A', 'Carence en Vitamine C', 'Carence en Vitamine D'],
          correctOption: 'Carence en Fer'
        },
        {
          id: 'u4-c2',
          label: 'Difficulté à bien voir lorsque la lumière baisse (vision nocturne) et peau ou yeux plus secs',
          options: ['Carence en Fer', 'Carence en Vitamine A', 'Carence en Vitamine C', 'Carence en Vitamine D'],
          correctOption: 'Carence en Vitamine A'
        },
        {
          id: 'u4-c3',
          label: 'Gencives sensibles, fatigue et cicatrisation plus lente (manque d’agrumes, kiwis ou poivrons frais)',
          options: ['Carence en Fer', 'Carence en Vitamine A', 'Carence en Vitamine C', 'Carence en Vitamine D'],
          correctOption: 'Carence en Vitamine C'
        },
        {
          id: 'u4-c4',
          label: 'Os plus fragiles et baisse de tonus musculaire, surtout en hiver par manque de soleil',
          options: ['Carence en Fer', 'Carence en Vitamine A', 'Carence en Vitamine C', 'Carence en Vitamine D'],
          correctOption: 'Carence en Vitamine D'
        }
      ]
    },
    {
      id: 'u4-ex5',
      type: 'mcq',
      competencyId: 'C5',
      title: 'QCM 5 · Autopsie d’un menu fast-food avant match',
      prompt:
        'Dans l’analyse du cours d’un menu fast-food à ~1 008 kcal (burger + frites + soda), quel déséquilibre frappe un sportif qui a besoin d’énergie musculaire ?',
      explanation:
        'Le menu sature déjà 43 % des besoins quotidiens en graisses pour seulement ~22 % des glucides utiles, ralentissant la vidange gastrique avant l’effort.',
      mcqOptions: [
        {
          id: 'u4-q5-a',
          label: 'Il apporte trop peu d’énergie totale et zéro graisse'
        },
        {
          id: 'u4-q5-b',
          label: 'Il consomme 43 % du budget lipides de la journée pour seulement 22 % des glucides utiles au muscle'
        },
        {
          id: 'u4-q5-c',
          label: 'Il contient trop de fibres et de vitamines hydrosolubles'
        },
        {
          id: 'u4-q5-d',
          label: 'Il remplace avantageusement l’eau pendant une séance d’EPS'
        }
      ],
      correctMcqId: 'u4-q5-b'
    },
    {
      id: 'u4-ex6',
      type: 'binary-sort',
      competencyId: 'C5',
      title: 'Atelier 6 · Stratégie d’hydratation en EPS',
      prompt:
        'Classe ces 6 habitudes d’hydratation autour du sport selon qu’il s’agit d’un bon réflexe ou d’une erreur à éviter.',
      explanation:
        'Bien s’hydrater signifie boire de l’eau plate par petites gorgées régulières avant d’avoir soif, surveiller la couleur très pâle des urines, et éviter les boissons sucrées ou les gros volumes avalés d’un seul coup.',
      leftBucketLabel: 'Bon réflexe d’hydratation',
      rightBucketLabel: 'Erreur à éviter',
      sortCards: [
        {
          id: 'u4-hyd1',
          label: 'Boire de l’eau avant même de ressentir une forte soif (la soif signale déjà un léger retard)',
          correctBucket: 'left'
        },
        {
          id: 'u4-hyd2',
          label: 'Attendre la fin du match pour avaler 1,5 L d’eau d’un seul coup',
          correctBucket: 'right'
        },
        {
          id: 'u4-hyd3',
          label: 'Boire par petites gorgées régulières toutes les 15–20 minutes pendant l’effort',
          correctBucket: 'left'
        },
        {
          id: 'u4-hyd4',
          label: 'Remplacer l’eau pendant la séance d’EPS par un soda ou une boisson énergisante',
          correctBucket: 'right'
        },
        {
          id: 'u4-hyd5',
          label: 'Utiliser la couleur jaune très pâle des urines comme repère simple de bonne hydratation',
          correctBucket: 'left'
        },
        {
          id: 'u4-hyd6',
          label: 'Ne rien boire pendant l’entraînement pour essayer de moins transpirer',
          correctBucket: 'right'
        }
      ]
    }
  ],

  // =========================================================================
  // MODULE 1 · ALIMENTATION ET NUTRITION — UNIT 5 (ESPRIT CRITIQUE & BUDGET)
  // =========================================================================
  unit5: [
    {
      id: 'u5-ex1',
      type: 'binary-sort',
      competencyId: 'C6',
      title: 'Atelier 1 · Information fiable vs Infox TikTok',
      prompt:
        'Classe ces 6 affirmations lues en ligne selon qu’elles s’appuient sur la science nutritionnelle ou sur un mythe marketing.',
      explanation:
        'Les promesses « zéro défaut », les boissons détox miracles et la diabolisation d’un horaire précis (après 19h) sont des infox.',
      leftBucketLabel: 'Validé scientifiquement',
      rightBucketLabel: 'Infox / Marketing trompeur',
      sortCards: [
        {
          id: 'u5-m1',
          label: '« Ce thé brûle-graisse nettoie le foie en 48h sans bouger »',
          correctBucket: 'right'
        },
        {
          id: 'u5-m2',
          label: '« Manger des glucides après un entraînement tardif aide à recharger le glycogène »',
          correctBucket: 'left'
        },
        {
          id: 'u5-m3',
          label: '« Sans sucre ajouté signifie zéro sucre naturel et zéro calorie »',
          correctBucket: 'right'
        },
        {
          id: 'u5-m4',
          label: '« L’urine jaune très pâle est un repère simple de bonne hydratation »',
          correctBucket: 'left'
        },
        {
          id: 'u5-m5',
          label: '« Doubler la dose de vitamines en gélules double la force musculaire »',
          correctBucket: 'right'
        },
        {
          id: 'u5-m6',
          label: '« La variété sur la semaine compte plus qu’un aliment isolé parfait »',
          correctBucket: 'left'
        }
      ]
    },
    {
      id: 'u5-ex2',
      type: 'sequence-order',
      competencyId: 'C6',
      title: 'Atelier 2 · Protocole salubrité pour la boîte à lunch',
      prompt:
        'Ordonne les 5 gestes pour préparer et transporter un repas froid maison (poulet-riz-crudités) sans risque bactérien jusqu’au dîner.',
      explanation:
        'Lavage des mains → Refroidissement rapide des aliments cuits → Emballage hermétique → Bloc réfrigérant dans le sac isotherme → Consommation rapide à midi.',
      sequenceSteps: [
        {
          id: 'u5-seq1',
          label: 'Se laver les mains au savon 20 secondes et nettoyer la planche',
          correctIndex: 0
        },
        {
          id: 'u5-seq2',
          label: 'Refroidir le poulet et le riz cuits au réfrigérateur avant de fermer',
          correctIndex: 1
        },
        {
          id: 'u5-seq3',
          label: 'Placer dans une boîte réutilisable hermétique pour éviter toute fuite',
          correctIndex: 2
        },
        {
          id: 'u5-seq4',
          label: 'Glisser un bloc réfrigérant contre la boîte dans un sac isotherme',
          correctIndex: 3
        },
        {
          id: 'u5-seq5',
          label: 'Conserver le sac loin des radiateurs jusqu’au déjeuner',
          correctIndex: 4
        }
      ]
    },
    {
      id: 'u5-ex3',
      type: 'number-input',
      competencyId: 'C6',
      title: 'Atelier 3 · Défi Budget malin avant tournoi',
      prompt:
        'Tu disposes de 10 $ pour ton repas du midi et ton goûter pré-match. Tu achètes des flocons d’avoine/pain complet (2,40 $), 2 œufs durs et fromage (2,60 $), et 2 bananes (1,50 $), avec de l’eau du robinet (0 $). Combien te reste-t-il en poche (en $) ?',
      explanation:
        '2,40 + 2,60 + 1,50 = 6,50 $ dépensés. 10,00 − 6,50 = 3,50 $ économisés tout en mangeant plus équilibré qu’un menu industriel !',
      numberProblem: {
        unitLabel: '$ économisés',
        hint: '10 − (2,40 + 2,60 + 1,50) — tu peux utiliser le point ou la virgule (ex: 3.5)',
        expectedValue: 3.5,
        tolerance: 0.05
      }
    },
    {
      id: 'u5-ex4',
      type: 'macro-match',
      competencyId: 'C6',
      title: 'Atelier 4 · L’arbitre des compromis vie réelle',
      prompt:
        'Associe chaque contrainte quotidienne (temps, budget, déplacement en bus comme Étienne Roy) à la meilleure solution pratique.',
      explanation:
        'On privilégie des ajouts simples, transportables et économiques plutôt que la perfection théorique impossible à tenir.',
      matchPairs: [
        {
          id: 'u5-c1',
          label: '10 minutes seulement le matin avant le bus du collège',
          options: [
            'Sauter le déjeuner et prendre 3 bonbons à la récréation',
            'Préparer la veille un sandwich œuf/poulet + 1 banane + gourde d’eau',
            'Cuisiner un plat complexe pendant 45 minutes'
          ],
          correctOption: 'Préparer la veille un sandwich œuf/poulet + 1 banane + gourde d’eau'
        },
        {
          id: 'u5-c2',
          label: 'Budget serré à l’épicerie pour les protéines et féculents',
          options: [
            'Acheter des barres protéinées de marque à 4,50 $ l’unité',
            'Associer œufs, pois chiches/lentilles, flocons d’avoine et fruits de saison',
            'Supprimer les féculents par économie'
          ],
          correctOption: 'Associer œufs, pois chiches/lentilles, flocons d’avoine et fruits de saison'
        },
        {
          id: 'u5-c3',
          label: 'Réduire les déchets plastiques lors des sorties EPS et tournois',
          options: [
            'Emporter une gourde réutilisable et une boîte lavable',
            'Acheter 3 petites bouteilles jetables par entraînement',
            'Ne pas prendre de collation'
          ],
          correctOption: 'Emporter une gourde réutilisable et une boîte lavable'
        }
      ]
    },
    {
      id: 'u5-ex5',
      type: 'mcq',
      competencyId: 'C6',
      title: 'QCM 5 · Relation sereine à l’alimentation',
      prompt:
        'Lors d’une fête d’équipe après un tournoi, des pizzas sont servies. Quelle attitude illustre une autonomie alimentaire équilibrée à 13–14 ans ?',
      explanation:
        'L’équilibre se joue sur la semaine entière : on profite d’un moment convivial sans culpabilité et on réintroduit fruits, eau et légumes aux repas suivants.',
      mcqOptions: [
        {
          id: 'u5-q5-a',
          label: 'Jeûner toute la journée du lendemain pour « punir » le corps'
        },
        {
          id: 'u5-q5-b',
          label: 'Refuser tout repas partagé avec son équipe toute l’année'
        },
        {
          id: 'u5-q5-c',
          label: 'Partager le moment sereinement et équilibrer avec eau, légumes et fruits sur les autres repas de la semaine'
        },
        {
          id: 'u5-q5-d',
          label: 'Peser chaque part au gramme près devant ses coéquipiers'
        }
      ],
      correctMcqId: 'u5-q5-c'
    }
  ],

  // =========================================================================
  // MODULE 2 · SOMMEIL & RÉCUPÉRATION ACTIVE (FUSIONNÉ)
  // =========================================================================
  mod_sommeil_recup: [
    {
      id: 'm2-ex1',
      type: 'slider-challenge',
      competencyId: 'C1',
      title: 'Atelier 1 · Calibrer une semaine récupératrice',
      prompt:
        'Configure le profil de récupération d’un ado de 4e : obtiens au moins 8,5 heures de sommeil effectif SANS écran avant de dormir ET garde au moins 1 jour de repos complet dans la semaine.',
      explanation:
        '8h30+ de sommeil sans lumière bleue + au moins 1 jour de repos complet assurent la réparation musculaire et la baisse de la Fatigue cumulée.',
      sliderProblem: {
        mode: 'sleep-recup',
        targetDescription: 'Sommeil effectif ≥ 8,5 h, écrans coupés le soir, et ≥ 1 jour de repos complet.'
      }
    },
    {
      id: 'm2-ex2',
      type: 'binary-sort',
      competencyId: 'C1',
      title: 'Atelier 2 · Accélère la récupération vs Alourdit la fatigue',
      prompt:
        'Classe ces 6 habitudes après un gros tournoi du week-end selon leur effet sur la Fatigue cumulée.',
      explanation:
        'La récupération active douce, l’hydratation et l’obscurité calme abaissent la fatigue ; les écrans nocturnes, le manque de repos ou un deuxième entraînement maximal l’aggravent.',
      leftBucketLabel: 'Aide le corps à récupérer',
      rightBucketLabel: 'Alourdit la Fatigue cumulée',
      sortCards: [
        {
          id: 'm2-s1',
          label: '20 min de vélo très doux + étirements calmes le lendemain',
          correctBucket: 'left'
        },
        {
          id: 'm2-s2',
          label: 'Scroller sur son téléphone dans le lit jusqu’à 00h30',
          correctBucket: 'right'
        },
        {
          id: 'm2-s3',
          label: 'Boire de l’eau et dormir 9 heures dans une chambre fraîche',
          correctBucket: 'left'
        },
        {
          id: 'm2-s4',
          label: 'Enchaîner 7 jours sur 7 à intensité maximale sans aucune coupure',
          correctBucket: 'right'
        },
        {
          id: 'm2-s5',
          label: 'Planifier une vraie journée de repos sans compétition ni sprint',
          correctBucket: 'left'
        },
        {
          id: 'm2-s6',
          label: 'Boire un soda caféiné à 21h juste avant de se coucher',
          correctBucket: 'right'
        }
      ]
    },
    {
      id: 'm2-ex3',
      type: 'sequence-order',
      competencyId: 'C1',
      title: 'Atelier 3 · Organiser un microcycle autour d’une compétition',
      prompt:
        'Ordonne logiquement les 5 journées d’une semaine menant au championnat du samedi, puis au retour au calme du dimanche.',
      explanation:
        'On travaille l’intensité en début de semaine, on allège avec une récupération active, on préserve un repos la veille (affûtage), puis compétition et décrassage.',
      sequenceSteps: [
        {
          id: 'm2-seq1',
          label: 'Mardi : dernière séance technique soutenue de la semaine',
          correctIndex: 0
        },
        {
          id: 'm2-seq2',
          label: 'Mercredi : récupération active douce (marche/mobilité 25 min) pour drainer',
          correctIndex: 1
        },
        {
          id: 'm2-seq3',
          label: 'Vendredi : repos complet + coucher tôt (9h de sommeil sans écran)',
          correctIndex: 2
        },
        {
          id: 'm2-seq4',
          label: 'Samedi : Jour J — compétition en pleine fraîcheur nerveuse',
          correctIndex: 3
        },
        {
          id: 'm2-seq5',
          label: 'Dimanche : repos ou balade légère et réhydratation progressive',
          correctIndex: 4
        }
      ]
    },
    {
      id: 'm2-ex4',
      type: 'number-input',
      competencyId: 'C1',
      title: 'Atelier 4 · Calculer une dette de sommeil sur la semaine',
      prompt:
        'Un collégien sportif a besoin de 9 heures de sommeil par nuit (soit 63 h/semaine). Du lundi au vendredi (5 nuits), il ne dort que 7 heures par nuit à cause de son téléphone. Combien d’heures de déficit accumule-t-il sur ces 5 nuits ?',
      explanation:
        '(9 − 7) × 5 nuits = 2 × 5 = 10 heures de dette de sommeil accumulée avant même le week-end !',
      numberProblem: {
        unitLabel: 'heures de dette',
        hint: 'Écart par nuit (9 − 7) multiplié par 5 nuits.',
        expectedValue: 10,
        tolerance: 0
      }
    },
    {
      id: 'm2-ex5',
      type: 'mcq',
      competencyId: 'C1',
      title: 'QCM 5 · Pourquoi le repos améliore-t-il la performance ?',
      prompt:
        'Deux nageurs s’entraînent autant, mais le second coupe totalement son volume 10 jours avant les finales (affûtage) tout en dormant 9h. Pourquoi bat-il son record ?',
      explanation:
        'La fatigue redescend vite (faible inertie) tandis que les gains de l’entraînement restent stables plus longtemps (forte inertie), faisant grimper le rapport Charge/Fatigue.',
      mcqOptions: [
        {
          id: 'm2-q5-a',
          label: 'Parce que ses acquis musculaires restent élevés pendant que la Fatigue chute rapidement'
        },
        {
          id: 'm2-q5-b',
          label: 'Parce que ne rien faire pendant 10 jours augmente la masse osseuse instantanément'
        },
        {
          id: 'm2-q5-c',
          label: 'Parce que le sommeil remplace le besoin de glucides le matin de la finale'
        },
        {
          id: 'm2-q5-d',
          label: 'Parce qu’un entraînement léger détruit la mémoire motrice'
        }
      ],
      correctMcqId: 'm2-q5-a'
    }
  ],

  // =========================================================================
  // MODULE 3 · SANTÉ MENTALE
  // =========================================================================
  mod_mental: [
    {
      id: 'm3-ex1',
      type: 'slider-challenge',
      competencyId: 'C1',
      title: 'Atelier 1 · Trouver la zone optimale de stress',
      prompt:
        'Un athlète arrive en finale avec une pression trop forte (80/100). Active une routine de régulation (respiration + coupure réseaux) pour placer son stress régulé entre 30 et 55/100.',
      explanation:
        'Trop bas (< 25), l’attention manque ; trop haut (> 60), on se crispe. Entre 30 et 55, le stress mobilise la lucidité sans paralyser.',
      sliderProblem: {
        mode: 'mental-zone',
        targetDescription: 'Stress régulé compris entre 30 et 55 / 100 avec routine activée.'
      }
    },
    {
      id: 'm3-ex2',
      type: 'binary-sort',
      competencyId: 'C1',
      title: 'Atelier 2 · Ressource mentale vs Pression toxique',
      prompt:
        'Classe ces 6 situations vécues par des sportifs selon qu’elles soutiennent l’équilibre mental ou amplifient la pression.',
      explanation:
        'Les objectifs maîtrisables, le droit à l’erreur et la déconnexion soutiennent la confiance ; l’exposition permanente aux commentaires et les comparaisons épuisent.',
      leftBucketLabel: 'Ressource pour la santé mentale',
      rightBucketLabel: 'Facteur de pression / surcharge',
      sortCards: [
        {
          id: 'm3-s1',
          label: 'Lire les critiques sous sa photo 15 minutes avant une demi-finale',
          correctBucket: 'right'
        },
        {
          id: 'm3-s2',
          label: 'Se concentrer sur une respiration lente 4 s / 6 s avant le départ',
          correctBucket: 'left'
        },
        {
          id: 'm3-s3',
          label: 'Se comparer en continu aux entraînements « parfaits » sur Instagram',
          correctBucket: 'right'
        },
        {
          id: 'm3-s4',
          label: 'Garder un cercle familial et des amis hors du terrain',
          correctBucket: 'left'
        },
        {
          id: 'm3-s5',
          label: 'Se fixer un objectif de geste technique plutôt que le résultat des autres',
          correctBucket: 'left'
        },
        {
          id: 'm3-s6',
          label: 'Cacher une fatigue morale par peur de perdre sa place',
          correctBucket: 'right'
        }
      ]
    },
    {
      id: 'm3-ex3',
      type: 'sequence-order',
      competencyId: 'C1',
      title: 'Atelier 3 · Construire une routine d’avant-compétition',
      prompt:
        'Remets dans l’ordre les 5 étapes d’une routine mentale apaisante entre la veille au soir et le coup d’envoi.',
      explanation:
        'Déconnexion la veille → Sommeil → Visualisation positive le matin → Échauffement focalisé sur ses sensations → Respiration d’ancrage juste avant le départ.',
      sequenceSteps: [
        {
          id: 'm3-seq1',
          label: 'Veille 21h : passer le téléphone en mode avion pour couper les réseaux',
          correctIndex: 0
        },
        {
          id: 'm3-seq2',
          label: 'Matin : visualiser calmement 2 gestes clés déjà réussis à l’entraînement',
          correctIndex: 1
        },
        {
          id: 'm3-seq3',
          label: 'Vestiaire : écouter une musique connue pour installer un rythme stable',
          correctIndex: 2
        },
        {
          id: 'm3-seq4',
          label: 'Échauffement : vérifier ses appuis sans observer les adversaires',
          correctIndex: 3
        },
        {
          id: 'm3-seq5',
          label: 'Départ : 3 cycles d’expiration lente pour entrer dans la zone optimale',
          correctIndex: 4
        }
      ]
    },
    {
      id: 'm3-ex4',
      type: 'macro-match',
      competencyId: 'C1',
      title: 'Atelier 4 · Études de cas sur nos profils d’athlètes',
      prompt:
        'Associe chaque défi psychologique de nos athlètes (Fiches 2, 3, 10) à la réponse adaptée.',
      explanation:
        'Gérer la célébrité (Yannick), l’enchaînement des courses olympiques (Maude) et la fatigue d’un double emploi/sport (Camille) demande des outils mentaux distincts.',
      matchPairs: [
        {
          id: 'm3-c1',
          label: 'Yannick Osei (Fiche 3) est scruté par des millions de fans à chaque match',
          options: [
            'Déléguer ou limiter l’usage des réseaux en phase de compétition',
            'Lire tous les commentaires négatifs à la mi-temps',
            'Supprimer ses jours de repos pour s’entraîner seul la nuit'
          ],
          correctOption: 'Déléguer ou limiter l’usage des réseaux en phase de compétition'
        },
        {
          id: 'm3-c2',
          label: 'Maude Tremblay (Fiche 2) sent son cœur accélérer avant la finale du 1 500 m',
          options: [
            'Utiliser ce signal comme énergie mobilisatrice avec sa routine respiratoire',
            'Abandonner avant le départ dès qu’on ressent le moindre trac',
            'Prendre deux boissons énergisantes juste avant la chambre d’appel'
          ],
          correctOption: 'Utiliser ce signal comme énergie mobilisatrice avec sa routine respiratoire'
        },
        {
          id: 'm3-c3',
          label: 'Camille Fontaine (Fiche 10) cumule emploi de vendeuse et matchs en soirée',
          options: [
            'Planifier ses priorités de la semaine et protéger 1 soirée calme complète',
            'Doubler ses entraînements les jours où elle est déjà épuisée',
            'Ignorer ses signaux de saturation nerveuse'
          ],
          correctOption: 'Planifier ses priorités de la semaine et protéger 1 soirée calme complète'
        }
      ]
    },
    {
      id: 'm3-ex5',
      type: 'mcq',
      competencyId: 'C1',
      title: 'QCM 5 · Lien Santé mentale ↔ Performance physique',
      prompt:
        'Pourquoi un stress chronique non régulé pendant plusieurs semaines finit-il par faire chuter la performance physique elle-même ?',
      explanation:
        'Le stress permanent fragmente le sommeil, élève la tension musculaire et alourdit directement le dénominateur (Fatigue cumulée).',
      mcqOptions: [
        {
          id: 'm3-q5-a',
          label: 'Il augmente la taille du Potentiel génétique'
        },
        {
          id: 'm3-q5-b',
          label: 'Il dégrade la qualité du sommeil, entretient les tensions et fait monter la Fatigue cumulée'
        },
        {
          id: 'm3-q5-c',
          label: 'Il transforme les glucides en eau pure'
        },
        {
          id: 'm3-q5-d',
          label: 'Il n’a aucun impact biologique, tout reste purement dans la tête'
        }
      ],
      correctMcqId: 'm3-q5-b'
    }
  ],

  // =========================================================================
  // MODULE 4 · ÉCOSYSTÈME FINANCIER ET SOCIAL
  // =========================================================================
  mod_finance: [
    {
      id: 'm4-ex1',
      type: 'number-input',
      competencyId: 'C6',
      title: 'Atelier 1 · Calculer le revenu net après impôt (S31)',
      prompt:
        'Léonie Caron (Fiche 19, traductrice & traileuse amateure à Calgary) gagne 50 000 $ CA bruts par an, avec un taux d’impôt simplifié S31 de 48 %. Quel est son revenu net annuel réel (en $ CA) avant de payer ses 1 200 $ de matériel/dossards ?',
      explanation:
        '50 000 × (1 − 0,48) = 50 000 × 0,52 = 26 000 $ CA nets. On bâtit toujours un budget sur le revenu net !',
      numberProblem: {
        unitLabel: '$ CA nets / an',
        hint: '50 000 − (50 000 × 48 %) = ?',
        expectedValue: 26000,
        tolerance: 50
      }
    },
    {
      id: 'm4-ex2',
      type: 'binary-sort',
      competencyId: 'C1',
      title: 'Atelier 2 · Réalité Élite médiatisée vs Semi-pro / Amateur',
      prompt:
        'À l’aide des 20 fiches du cours, classe chaque réalité financière et sociale dans la bonne catégorie.',
      explanation:
        'Entre Théo Vidal / Yannick Osei (Élite) et Camille Fontaine / Lucas Ferreira (Semi-pro / Amateur), l’organisation du temps, du budget et des sponsors est totalement opposée.',
      leftBucketLabel: 'Élite très médiatisée (Fiches 1–8)',
      rightBucketLabel: 'Semi-pro / Amateur (Fiches 9–20)',
      sortCards: [
        {
          id: 'm4-s1',
          label: 'Payer soi-même 600 à 1 200 $ par an d’équipement et de licence',
          correctBucket: 'right'
        },
        {
          id: 'm4-s2',
          label: 'Disposer d’un staff médical, diététicien et préparateur dédié',
          correctBucket: 'left'
        },
        {
          id: 'm4-s3',
          label: 'Cumuler un emploi salarié (infirmière, prof, électricien) avec le sport',
          correctBucket: 'right'
        },
        {
          id: 'm4-s4',
          label: 'Percevoir des droits d’image et contrats de sponsors internationaux',
          correctBucket: 'left'
        },
        {
          id: 'm4-s5',
          label: 'Gérer des déplacements serrés en bus avec budget collation réduit',
          correctBucket: 'right'
        },
        {
          id: 'm4-s6',
          label: 'Revenus annuels de plusieurs centaines de milliers à plusieurs millions',
          correctBucket: 'left'
        }
      ]
    },
    {
      id: 'm4-ex3',
      type: 'sequence-order',
      competencyId: 'C6',
      title: 'Atelier 3 · Construire un budget de sportif responsable',
      prompt:
        'Ordonne les 5 étapes logiques pour gérer intelligemment ses finances durant une carrière sportive.',
      explanation:
        'On commence par le revenu net réel (après impôt), puis on couvre les besoins vitaux, les frais sportifs essentiels, l’épargne de sécurité et enfin les loisirs.',
      sequenceSteps: [
        {
          id: 'm4-seq1',
          label: 'Estimer son revenu net mensuel réel (après déduction des impôts S31)',
          correctIndex: 0
        },
        {
          id: 'm4-seq2',
          label: 'Couvrir les dépenses prioritaires (logement, alimentation équilibrée, santé)',
          correctIndex: 1
        },
        {
          id: 'm4-seq3',
          label: 'Budgéter l’équipement et les déplacements indispensables à sa pratique',
          correctIndex: 2
        },
        {
          id: 'm4-seq4',
          label: 'Mettre de côté une épargne régulière pour blessures et après-carrière',
          correctIndex: 3
        },
        {
          id: 'm4-seq5',
          label: 'Allouer le reste disponible aux dépenses plaisir sans endettement',
          correctIndex: 4
        }
      ]
    },
    {
      id: 'm4-ex4',
      type: 'macro-match',
      competencyId: 'C1',
      title: 'Atelier 4 · Comparer les paires H/F (Fiches 1 à 6)',
      prompt:
        'Nos Fiches 1–2 (Natation), 3–4 (Football) et 5–6 (Basketball) comparent femmes et hommes à charge d’entraînement égale. Associe chaque paire à son constat exact.',
      explanation:
        'À volume d’entraînement égal, les écarts salariaux liés aux droits TV et sponsors restent majeurs, notamment dans les sports collectifs très médiatisés.',
      matchPairs: [
        {
          id: 'm4-p1',
          label: 'Fiches 3 & 4 · Yannick Osei (45,5 M€) vs Léa Duchemin (1,12 M€) en Football',
          options: [
            'Même volume terrain (~13h/sem.), revenu féminin à ~2,5 % du salaire masculin',
            'Volume d’entraînement 4× moindre pour Léa Duchemin',
            'Revenus strictement identiques dans toutes les ligues'
          ],
          correctOption: 'Même volume terrain (~13h/sem.), revenu féminin à ~2,5 % du salaire masculin'
        },
        {
          id: 'm4-p2',
          label: 'Fiches 5 & 6 · Inès Kouassi (WNBA) vs Malick Diarra (NBA)',
          options: [
            'Inès gagne plus car elle joue moins de matchs',
            'Inès doit souvent enchaîner deux saisons (été + étranger) pour compléter un revenu très inférieur',
            'Aucun des deux ne paie d’impôts'
          ],
          correctOption: 'Inès doit souvent enchaîner deux saisons (été + étranger) pour compléter un revenu très inférieur'
        },
        {
          id: 'm4-p3',
          label: 'Fiches 1 & 2 · Théo Vidal (960 k€) vs Maude Tremblay (810 k$ US) en Natation',
          options: [
            'Discipline olympique à primes/sponsors : écart réduit (~85 %) à volume égal (24–28 h/sem.)',
            'La natation rapporte plus que la NBA',
            'Théo nage 2 heures de plus chaque jour'
          ],
          correctOption: 'Discipline olympique à primes/sponsors : écart réduit (~85 %) à volume égal (24–28 h/sem.)'
        }
      ]
    },
    {
      id: 'm4-ex5',
      type: 'mcq',
      competencyId: 'C6',
      title: 'QCM 5 · Pourquoi préparer le « double projet » ?',
      prompt:
        'Camille Fontaine (vendeuse), Amélie Girard (monitrice) et Alix Devaux (accompagnatrice) mènent toutes un « double projet ». Quel avantage décisif leur donne-t-il ?',
      explanation:
        'Une carrière sportive est courte et exposée aux blessures : conserver une formation ou un métier sécurise l’autonomie financière et la reconversion.',
      mcqOptions: [
        {
          id: 'm4-q5-a',
          label: 'Il empêche de payer des impôts sur ses revenus'
        },
        {
          id: 'm4-q5-b',
          label: 'Il permet de travailler 80 heures par semaine sans dormir'
        },
        {
          id: 'm4-q5-c',
          label: 'Il garantit un revenu d’équilibre aujourd’hui et prépare l’après-carrière en cas de blessure ou de retraite sportive'
        },
        {
          id: 'm4-q5-d',
          label: 'Il sert uniquement à obtenir des entrées gratuites au stade'
        }
      ],
      correctMcqId: 'm4-q5-c'
    }
  ]
};
