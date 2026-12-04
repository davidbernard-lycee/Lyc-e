import { DietaryRegimeInfo } from '../types/game';

export const PANORAMA_REGIMES: DietaryRegimeInfo[] = [
  // PARTIE 1 — Régimes qui relèvent d'un CHOIX (alimentation)
  {
    id: 'halal',
    name: 'Halal',
    englishName: 'Halal diet',
    category: 'choix',
    athletesConcerned: ['Malick Diarra'],
    origin: 'Pratique religieuse musulmane, viande abattue selon un rite précis (dhabiha).',
    excluded: 'Porc et dérivés, viande non abattue selon le rite, alcool.',
    allowed: 'Viande halal, poisson, œufs, légumes, céréales, produits laitiers.',
    keyPoint: 'Vérifier la gélatine (souvent porcine) dans les barres de récupération et bonbons.'
  },
  {
    id: 'casher',
    name: 'Casher',
    englishName: 'Kosher',
    category: 'choix',
    athletesConcerned: ['Ophélie Marchand'],
    origin: 'Pratique religieuse juive (cacherout), abattage rituel (shehita) et séparation des aliments.',
    excluded: 'Porc, fruits de mer, mélange viande + laitage.',
    allowed: 'Viande casher, poisson à écailles/nageoires, produits laitiers séparés de la viande.',
    keyPoint: 'Un repas viande + boisson protéinée au lait n’est pas compatible dans le même service.'
  },
  {
    id: 'vegetarien',
    name: 'Végétarien',
    englishName: 'Vegetarian',
    category: 'choix',
    athletesConcerned: ['Camille Fontaine'],
    origin: 'Choix personnel : éthique animale, environnement ou santé.',
    excluded: 'Viande, poisson, fruits de mer.',
    allowed: 'Œufs, produits laitiers, légumineuses, céréales.',
    keyPoint: 'Combiner céréales + légumineuses pour les acides aminés essentiels ; vigilance fer et B12.'
  },
  {
    id: 'vegetalien',
    name: 'Végétalien (vegan)',
    englishName: 'Vegan',
    category: 'choix',
    athletesConcerned: ['Alix Devaux'],
    origin: 'Choix personnel, éthique animale poussée au maximum.',
    excluded: 'Tout produit d’origine animale, y compris œufs, laitages, miel.',
    allowed: 'Légumineuses, céréales complètes, tofu, tempeh, oléagineux.',
    keyPoint: 'Risque de carence en B12 : supplémentation souvent nécessaire.'
  },
  {
    id: 'pescetarien',
    name: 'Pescétarien',
    englishName: 'Pescatarian',
    category: 'choix',
    athletesConcerned: ['Inès Kouassi'],
    origin: 'Choix personnel : végétarisme assoupli pour inclure le poisson.',
    excluded: 'Viande (bœuf, porc, volaille).',
    allowed: 'Poisson, fruits de mer, œufs, produits laitiers, végétaux.',
    keyPoint: 'Bon compromis pour les oméga-3, sans les contraintes protéiques du végétarisme strict.'
  },
  {
    id: 'flexitarien',
    name: 'Flexitarien',
    englishName: 'Flexitarian',
    category: 'choix',
    athletesConcerned: ['Sofia Bergeron'],
    origin: 'Choix personnel : réduction volontaire de la viande, sans l’exclure totalement.',
    excluded: 'Rien de strict — réduction progressive et consciente.',
    allowed: 'Tout, avec une majorité de repas végétariens dans la semaine.',
    keyPoint: 'Le régime « choix » le plus répandu en réalité, et le plus facile à tenir en voyage/compétition.'
  },
  {
    id: 'hindou',
    name: 'Hindou',
    englishName: 'Hindu diet',
    category: 'choix',
    athletesConcerned: [],
    origin: 'Tradition religieuse et culturelle (Inde) : la vache est considérée sacrée.',
    excluded: 'Le bœuf systématiquement ; souvent associé à un végétarisme plus large.',
    allowed: 'Produits laitiers, légumineuses, céréales, autres viandes selon les familles.',
    keyPoint: 'Si végétarisme associé : mêmes vigilances nutritionnelles (fer, B12).'
  },
  {
    id: 'bouddhiste',
    name: 'Bouddhiste',
    englishName: 'Buddhist diet',
    category: 'choix',
    athletesConcerned: [],
    origin: 'Tradition religieuse : principe de non-violence envers les êtres vivants.',
    excluded: 'Viande et poisson chez les pratiquants végétariens (variable selon les courants).',
    allowed: 'Légumineuses, céréales, légumes, tofu.',
    keyPoint: 'Degré de restriction très variable selon le courant et le pays.'
  },
  {
    id: 'jain',
    name: 'Jaïn',
    englishName: 'Jain diet',
    category: 'choix',
    athletesConcerned: [],
    origin: 'Tradition religieuse indienne : non-violence (ahimsa) poussée à l’extrême, y compris envers les micro-organismes du sol.',
    excluded: 'Viande, œufs, ET racines/tubercules (oignon, ail, pomme de terre, carotte).',
    allowed: 'Légumineuses aériennes, céréales, fruits, légumes qui poussent hors du sol.',
    keyPoint: 'Le régime le plus restrictif de la liste — planification très rigoureuse nécessaire pour éviter les carences.'
  },
  {
    id: 'cetogene-paleo',
    name: 'Cétogène / Paléo',
    englishName: 'Ketogenic (Keto) / Paleo',
    category: 'choix',
    athletesConcerned: [],
    origin: 'Choix personnel de performance ou de santé, sans dimension religieuse ni éthique.',
    excluded: 'Kéto : glucides (céréales, sucre). Paléo : céréales, légumineuses, laitages, sucre transformé.',
    allowed: 'Kéto : lipides et protéines. Paléo : aliments non transformés type chasseur-cueilleur.',
    keyPoint: 'Utilisé par certains athlètes d’ultra-endurance, mais discutable pour les sports explosifs qui ont besoin de glycogène.'
  },

  // PARTIE 2 — Régimes qui relèvent d'une CONTRAINTE BIOLOGIQUE (nutrition)
  {
    id: 'lactose',
    name: 'Intolérance au lactose',
    englishName: 'Lactose intolerance',
    category: 'biologique',
    athletesConcerned: ['Léa Duchemin'],
    origin: 'Manque de lactase, l’enzyme qui digère le lactose (sucre du lait).',
    excluded: 'Lait, crème, fromages frais non affinés.',
    allowed: 'Fromages à pâte dure affinés, boissons végétales enrichies.',
    keyPoint: 'Trouver d’autres sources de calcium : légumes verts, amandes, boissons enrichies.'
  },
  {
    id: 'coeliaque',
    name: 'Maladie cœliaque (sans gluten)',
    englishName: 'Celiac disease, gluten-free',
    category: 'biologique',
    athletesConcerned: ['Amélie Girard'],
    origin: 'Maladie auto-immune : le gluten fait attaquer la paroi intestinale par le système immunitaire.',
    excluded: 'Blé, orge, seigle et leurs dérivés.',
    allowed: 'Riz, maïs, quinoa, sarrasin, produits certifiés sans gluten.',
    keyPoint: 'Le gluten se cache dans de nombreux produits transformés — vérifier les étiquettes.'
  },
  {
    id: 'arachides',
    name: 'Allergie aux arachides',
    englishName: 'Peanut allergy',
    category: 'biologique',
    athletesConcerned: ['Roxane Bélanger'],
    origin: 'Réaction du système immunitaire à une protéine de l’arachide, jusqu’au choc anaphylactique.',
    excluded: 'Arachides et traces éventuelles.',
    allowed: 'Tout le reste, avec vigilance stricte sur les emballages.',
    keyPoint: 'Toujours vérifier les compléments/barres énergétiques ; traitement d’urgence si prescrit.'
  },
  {
    id: 'diabete-1',
    name: 'Diabète de type 1',
    englishName: 'Type 1 diabetes',
    category: 'biologique',
    athletesConcerned: ['Simon Bouchard'],
    origin: 'Maladie auto-immune : le pancréas ne produit plus d’insuline.',
    excluded: 'Pas d’aliment interdit, mais ajustement permanent des glucides à l’insuline.',
    allowed: 'Tout, en quantités calculées selon les injections.',
    keyPoint: 'Risque d’hypo/hyperglycémie autour de l’effort — souvent apparu dès l’enfance.'
  },
  {
    id: 'diabete-2',
    name: 'Diabète de type 2',
    englishName: 'Type 2 diabetes',
    category: 'biologique',
    athletesConcerned: [],
    origin: 'Le pancréas produit de l’insuline mais le corps y répond mal (résistance à l’insuline) ; souvent lié à l’âge et au mode de vie.',
    excluded: 'Pas d’interdiction stricte, mais surveillance des glucides rapides.',
    allowed: 'Glucides complexes à index glycémique bas, en quantités contrôlées.',
    keyPoint: 'L’activité physique régulière améliore la sensibilité à l’insuline — le sport fait partie du traitement.'
  },
  {
    id: 'pku',
    name: 'Phénylcétonurie (PKU)',
    englishName: 'Phenylketonuria',
    category: 'biologique',
    athletesConcerned: [],
    origin: 'Maladie génétique rare : incapacité à éliminer un acide aminé, la phénylalanine.',
    excluded: 'Aliments riches en protéines (viande, poisson, œufs, laitages) et l’aspartame.',
    allowed: 'Fruits, légumes, produits spécifiques à très faible teneur en phénylalanine.',
    keyPoint: 'Dépistage systématique à la naissance en France et au Canada ; régime strict à vie.'
  },
  {
    id: 'fructose',
    name: 'Intolérance au fructose',
    englishName: 'Fructose intolerance',
    category: 'biologique',
    athletesConcerned: [],
    origin: 'Mauvaise digestion, ou incapacité génétique plus rare, à métaboliser le fructose.',
    excluded: 'Fruits, miel, certains légumes, sirops glucose-fructose.',
    allowed: 'La plupart des autres glucides complexes.',
    keyPoint: 'Vigilance sur les gels et boissons de l’effort, souvent riches en fructose.'
  },
  {
    id: 'autres-allergies',
    name: 'Autres allergies (fruits à coque, œufs, poisson, soja…)',
    englishName: 'Other allergies',
    category: 'biologique',
    athletesConcerned: [],
    origin: 'Réaction du système immunitaire à une protéine spécifique.',
    excluded: 'L’aliment en cause et ses dérivés.',
    allowed: 'Tout le reste, avec vigilance sur les traces.',
    keyPoint: 'Risque de réaction croisée entre allergènes proches (ex. arachide et autres légumineuses).'
  },
  {
    id: 'mici',
    name: 'Maladies inflammatoires de l’intestin (Crohn, côlon irritable)',
    englishName: 'IBD (Crohn’s, IBS)',
    category: 'biologique',
    athletesConcerned: [],
    origin: 'Inflammation chronique du système digestif.',
    excluded: 'Souvent un régime pauvre en FODMAP en période de crise (oignon, ail, blé, certains fruits).',
    allowed: 'Variable selon les phases (poussée vs rémission), très individualisé.',
    keyPoint: 'Gestion de l’effort compliquée par la fatigue et les douleurs digestives ; suivi médical rapproché.'
  },
  {
    id: 'insuffisance-renale',
    name: 'Insuffisance rénale',
    englishName: 'Kidney failure',
    category: 'biologique',
    athletesConcerned: [],
    origin: 'Les reins filtrent moins bien le sang et éliminent mal certains minéraux.',
    excluded: 'Potassium (bananes, pommes de terre), phosphore (laitages, sodas bruns), excès de protéines.',
    allowed: 'Quantités contrôlées, adaptées par un(e) diététicien(ne).',
    keyPoint: 'Rare chez un(e) athlète de haut niveau, mais bon exemple où même l’eau peut être limitée.'
  },
  {
    id: 'hypertension',
    name: 'Hypertension',
    englishName: 'High blood pressure',
    category: 'biologique',
    athletesConcerned: [],
    origin: 'Tension artérielle trop élevée de façon chronique.',
    excluded: 'Sel (sodium), aliments transformés très salés.',
    allowed: 'Aliments frais, en réduisant le sel ajouté.',
    keyPoint: 'Un(e) sportif(ve) perd du sodium par la sueur : les apports doivent être ajustés finement.'
  },
  {
    id: 'goutte',
    name: 'Goutte',
    englishName: 'Gout',
    category: 'biologique',
    athletesConcerned: [],
    origin: 'Excès d’acide urique dans le sang, qui cristallise dans les articulations.',
    excluded: 'Viande rouge, abats, fruits de mer, alcool (bière notamment).',
    allowed: 'Produits laitiers, fruits, légumes, céréales.',
    keyPoint: 'Peut toucher certains athlètes de force/puissance à forte consommation de viande.'
  }
];

export function findPanoramaRegime(dietaryRegimeLabel: string): DietaryRegimeInfo | undefined {
  const low = dietaryRegimeLabel.toLowerCase();
  return PANORAMA_REGIMES.find(
    (r) =>
      low.includes(r.name.toLowerCase()) ||
      low.includes(r.id) ||
      (r.id === 'coeliaque' && (low.includes('cœliaque') || low.includes('gluten'))) ||
      (r.id === 'vegetalien' && (low.includes('végétalien') || low.includes('vegan'))) ||
      (r.id === 'arachides' && low.includes('arachide')) ||
      (r.id === 'lactose' && low.includes('lactose'))
  );
}
