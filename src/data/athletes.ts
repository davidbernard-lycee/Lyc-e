import { AthleteProfile } from '../types/game';

export const DEFAULT_ATHLETES: AthleteProfile[] = [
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
    regimeWatchout: 'Metier déjà physique sur chantier : bien s’hydrater toute la journée avant l’entraînement du soir.',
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

export function calculateMB(athlete: AthleteProfile): {
  formulaName: string;
  formulaEquation: string;
  mb: number;
} {
  if (athlete.age <= 18) {
    const mb =
      athlete.sex === 'M'
        ? 17.5 * athlete.weightKg + 651
        : 12.2 * athlete.weightKg + 746;
    return {
      formulaName: 'Schofield (10–18 ans)',
      formulaEquation:
        athlete.sex === 'M'
          ? 'Garçon (10–18 ans) : MB = 17,5 × Poids (kg) + 651'
          : 'Fille (10–18 ans) : MB = 12,2 × Poids (kg) + 746',
      mb: Math.round(mb)
    };
  }
  const base = 10 * athlete.weightKg + 6.25 * athlete.heightCm - 5 * athlete.age;
  const mb = athlete.sex === 'M' ? base + 5 : base - 161;
  return {
    formulaName: 'Mifflin-St Jeor (Adulte)',
    formulaEquation:
      athlete.sex === 'M'
        ? 'Homme Adulte : MB = (10 × Poids) + (6,25 × Taille-cm) − (5 × Âge) + 5'
        : 'Femme Adulte : MB = (10 × Poids) + (6,25 × Taille-cm) − (5 × Âge) − 161',
    mb: Math.round(mb)
  };
}

export function calculateDEJ(athlete: AthleteProfile): number {
  const { mb } = calculateMB(athlete);
  return Math.round(mb * athlete.nap);
}

export function calculateIMC(athlete: AthleteProfile): number {
  const heightM = athlete.heightCm / 100;
  return Number((athlete.weightKg / (heightM * heightM)).toFixed(1));
}

export function getMacroTargetsForSport(
  sport: string,
  age: number
): {
  carbsRange: [number, number];
  proteinRange: [number, number];
  fatRange: [number, number];
} {
  const s = sport.toLowerCase();
  if (s.includes('hockey')) return { carbsRange: [5.0, 8.0], proteinRange: [1.6, 2.0], fatRange: [1.0, 1.2] };
  if (s.includes('natation')) return { carbsRange: [6.0, 9.0], proteinRange: [1.4, 1.8], fatRange: [1.0, 1.2] };
  if (s.includes('soccer') || s.includes('foot')) return { carbsRange: [6.0, 8.0], proteinRange: [1.4, 1.8], fatRange: [1.0, 1.2] };
  if (s.includes('course') || s.includes('marathon')) return { carbsRange: [6.0, 9.0], proteinRange: [1.4, 1.7], fatRange: [1.0, 1.2] };
  if (s.includes('danse')) return { carbsRange: [5.0, 7.0], proteinRange: [1.4, 1.7], fatRange: [1.0, 1.3] };
  if (s.includes('trail')) return { carbsRange: [7.0, 10.0], proteinRange: [1.6, 2.0], fatRange: [1.2, 1.5] };
  if (s.includes('basket')) return { carbsRange: [5.0, 7.0], proteinRange: [1.4, 1.8], fatRange: [1.0, 1.2] };
  if (age <= 18) return { carbsRange: [5.0, 7.0], proteinRange: [1.2, 1.6], fatRange: [1.0, 1.3] };
  return { carbsRange: [5.0, 7.0], proteinRange: [1.2, 1.6], fatRange: [1.0, 1.2] };
}

/**
 * Parses lines pasted from Excel / Google Sheets / CSV:
 * Format: Nom ; Âge ; Sexe(M/F) ; Sport ; Niveau ; Poids(kg) ; Taille(cm) ; NAP ; Régime
 */
export function parseBulkAthletesText(rawText: string): AthleteProfile[] {
  const lines = rawText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.length > 0);

  const parsed: AthleteProfile[] = [];
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const sep = line.includes('\t') ? '\t' : line.includes(';') ? ';' : ',';
    const cols = line.split(sep).map((c) => c.trim().replace(/^"|"$/g, ''));
    if (cols.length < 4) continue;
    if (i === 0 && /nom|athl/i.test(cols[0]) && /age|âge|poids/i.test(cols.join(' '))) {
      continue;
    }

    const name = cols[0];
    if (!name) continue;
    const age = Math.min(99, Math.max(8, Math.round(Number(cols[1]?.replace(',', '.')) || 14)));
    const sexRaw = (cols[2] ?? 'M').toUpperCase();
    const sex: 'M' | 'F' = sexRaw.startsWith('F') ? 'F' : 'M';
    const sport = cols[3] || 'Sport collectif';
    const levelRaw = (cols[4] ?? '').toLowerCase();
    const level: AthleteProfile['level'] = levelRaw.includes('élite') || levelRaw.includes('elite')
      ? 'Élite'
      : levelRaw.includes('semi')
      ? 'Semi-professionnel'
      : 'Amateur';
    const weightKg = Math.min(200, Math.max(25, Number(cols[5]?.replace(',', '.')) || 60));
    const heightCm = Math.min(230, Math.max(110, Math.round(Number(cols[6]?.replace(',', '.')) || 170)));
    const nap = Math.min(3.0, Math.max(1.1, Number((Number(cols[7]?.replace(',', '.')) || 1.7).toFixed(2))));
    const dietaryRegime = cols[8] || 'Standard équilibré';
    const macroTargets = getMacroTargetsForSport(sport, age);

    parsed.push({
      id: `ath-${Date.now().toString(36)}-${i}-${Math.random().toString(36).slice(2, 5)}`,
      name,
      age,
      sex,
      level,
      sport,
      frequency: level === 'Élite' ? '6–8 séances / sem.' : level === 'Semi-professionnel' ? '5–6 séances / sem.' : '3–4 séances / sem.',
      weightKg,
      heightCm,
      nap,
      dietaryRegime,
      regimeCategory: 'Équilibre sportif',
      regimeReason: 'Dossier importé',
      regimeWatchout: 'Adapter le plateau post-effort aux besoins du sport et au régime indiqué.',
      ...macroTargets,
      imageUrl: '',
      bio: `Athlète ${level.toLowerCase()} (${sport}, ${age} ans) — profil importé depuis la fiche de cours.`
    });
  }
  return parsed;
}
