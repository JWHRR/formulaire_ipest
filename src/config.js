// Toutes les informations de l'événement sont centralisées ici.
// Elles reprennent exactement l'affiche officielle de l'événement.
// Module pur : également importé par l'API (dossier api/).

export const EVENT = {
  organizer: 'Service Socio-Culturel et Sportif de l’IPEST',
  institution: 'Institut Préparatoire aux Études Scientifiques et Techniques',
  institutionShort: 'IPEST',
  title: 'المهرجان الثقافي والرياضي — Édition 2027',
  frenchTitle: 'Festival Culturel et Sportif — Édition 2027',
  kicker: 'المهرجان الثقافي والرياضي',
  edition: 'Édition 2027',
  sports: ['Football', 'Tennis de table', 'Jeux de société', 'Musique', 'Arts plastiques & Dessin', 'Badminton'],
  slogan: 'مسابقات في شتى المجالات • Compétitions dans divers domaines',
  dateLabel: 'Du 02 janvier au 03 mars 2027',
  datesArabic: 'من 02 جانفي إلى 03 مارس 2027',
  timeLabel: 'Ouvert aux étudiants de l’IPEST et des établissements voisins',
  venue: 'Institut Préparatoire aux Études Scientifiques et Techniques (IPEST)',
  venueIn: 'à l’IPEST',
  equipment: 'Certificats, prix et médailles décernés aux lauréats',
  contacts: 'Bureau : 71 740 048 · Mobiles : 20 785 018 / 97 300 822',
};

export const PERKS = [
  { icon: 'trophy', label: 'Prix & Médailles', detail: 'Certificats, prix et médailles pour les lauréats' },
  { icon: 'users', label: 'Ouvert à tous', detail: 'Étudiants de l’IPEST et des établissements voisins' },
  { icon: 'key', label: 'Inscription obligatoire', detail: 'Formulaire individuel ou d’équipe' },
];

// Sports & disciplines proposés dans le formulaire (plusieurs choix possibles).
// En base : valeurs séparées par des virgules (ex. « football,ping-pong »).
export const SPORT_OPTIONS = [
  { value: 'football', label: 'Football', arabic: 'كرة القدم' },
  { value: 'ping-pong', label: 'Tennis de table', arabic: 'تنس الطاولة' },
  { value: 'jeux-societe', label: 'Jeux de société', arabic: 'ألعاب الطاولة والذكاء' },
  { value: 'musique', label: 'Musique', arabic: 'الموسيقى' },
  { value: 'arts', label: 'Arts & Dessin', arabic: 'فنون الرسم' },
  { value: 'badminton', label: 'Badminton', arabic: 'الريشة الطائرة' },
];

export const JEUX_SOCIETE_OPTIONS = [
  {
    value: 'chess',
    label: 'Échecs (Chess)',
    arabic: 'الشطرنج',
    desc: 'Tournoi individuel de réflexion et stratégie',
  },
  {
    value: 'scrabble',
    label: 'Scrabble',
    arabic: 'سكرابل',
    desc: 'Tournoi individuel de lettres et vocabulaire',
  },
];

export const jeuSocieteLabel = (val) => {
  if (val === 'chess') return 'Échecs (Chess)';
  if (val === 'scrabble') return 'Scrabble';
  if (val === 'both') return 'Échecs & Scrabble';
  return val || '';
};

const SPORT_LABELS_MAP = {
  football: 'Football',
  'ping-pong': 'Tennis de table',
  'jeux-societe': 'Jeux de société',
  echecs: 'Jeux de société', // rétrocompatibilité
  musique: 'Musique',
  arts: 'Arts & Dessin',
  badminton: 'Badminton',
  fitness: 'Fitness', // rétrocompatibilité
};

export const parseSports = (stored) =>
  String(stored ?? '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

export const sportsLabel = (stored) =>
  parseSports(stored)
    .map((v) => SPORT_LABELS_MAP[v] || SPORT_OPTIONS.find((o) => o.value === v)?.label || v)
    .join(', ');

// Affiche officielle (dans /public).
export const POSTER_SRC = '/affiche-festival-sportif-culturel-2027.jpg';

// Début du festival : 02 janvier 2027 à 00:00 (heure de Tunis, UTC+1).
export const DEADLINE_ISO = '2027-01-02T00:00:00+01:00';
export const DEADLINE_LABEL = 'Samedi 02 janvier 2027 à minuit';

// Liste des classes proposées dans un menu déroulant.
export const CLASS_OPTIONS = [];

// Chemin du logo officiel placé dans /public
export const LOGO_SRC = '/logo-ipest.png';
