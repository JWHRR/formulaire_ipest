// Validation et normalisation des inscriptions.
// Module pur, partagé par le formulaire (navigateur) et l'API (serveur).
import { SPORT_OPTIONS } from '../config.js';

export const OTHER_CLASS = '__other__';

const NAME_RE = /^\p{L}[\p{L}\p{M}' .-]*$/u;
const CLASS_RE = /^[\p{L}\p{N}][\p{L}\p{M}\p{N}' .()/+-]*$/u;
const ROOM_RE = /^[\p{L}\p{N}][\p{L}\p{N} ./-]*$/u;
const TEAM_NAME_RE = /^[\p{L}\p{N}][\p{L}\p{M}\p{N}' ._/-]*$/u;

export const collapse = (s) => String(s ?? '').trim().replace(/\s+/g, ' ');

/**
 * Normalise un numéro tunisien. Accepte : 8 chiffres, +216, 00216 ou 216,
 * avec espaces, points, tirets ou parenthèses.
 * Retourne « +216 XX XXX XXX » ou null si le numéro est invalide.
 */
export function normalizeTunisianPhone(raw) {
  const compact = String(raw ?? '').replace(/[\s.\-()]/g, '');
  const match = compact.match(/^(?:\+216|00216|216)?([2-9]\d{7})$/);
  if (!match) return null;
  const d = match[1];
  return `+216 ${d.slice(0, 2)} ${d.slice(2, 5)} ${d.slice(5)}`;
}

/** NOM en majuscules, Prénom avec initiales en majuscule (y compris après un tiret). */
export const formatNom = (s) => collapse(s).toLocaleUpperCase('fr');
export const formatPrenom = (s) =>
  collapse(s)
    .toLocaleLowerCase('fr')
    .replace(/(^|[\s'-])(\p{L})/gu, (_, sep, ch) => sep + ch.toLocaleUpperCase('fr'));

function nameError(value, label) {
  const v = collapse(value);
  if (!v) return `Veuillez indiquer votre ${label}.`;
  if (v.length < 2) return `Votre ${label} semble trop court.`;
  if (v.length > 60) return `Votre ${label} ne doit pas dépasser 60 caractères.`;
  if (!NAME_RE.test(v)) return `Votre ${label} ne doit contenir que des lettres, espaces, tirets ou apostrophes.`;
  return undefined;
}

function classError(value, isNonIpest = false) {
  const v = collapse(value);
  if (!v) return isNonIpest ? 'Veuillez indiquer votre établissement.' : 'Veuillez indiquer votre classe.';
  if (v.length > 40) return isNonIpest ? 'L’établissement ne doit pas dépasser 40 caractères.' : 'La classe ne doit pas dépasser 40 caractères.';
  if (!CLASS_RE.test(v)) return isNonIpest ? 'Cet établissement contient des caractères non autorisés.' : 'Cette classe contient des caractères non autorisés.';
  return undefined;
}

function roomError(value, horsFoyer) {
  if (horsFoyer) return undefined;
  const v = collapse(value);
  if (!v) return 'Veuillez indiquer votre numéro de chambre, ou cochez « Je ne suis pas logé(e) au foyer ».';
  if (v.length > 12) return 'Le numéro de chambre ne doit pas dépasser 12 caractères.';
  if (!ROOM_RE.test(v)) return 'Numéro de chambre invalide (lettres, chiffres, tirets uniquement).';
  return undefined;
}

const SPORT_VALUES = SPORT_OPTIONS.map((o) => o.value);
const ALLOWED_SPORTS = [...SPORT_VALUES, 'echecs', 'fitness'];

function sportError(sports) {
  if (!Array.isArray(sports) || !sports.length) return 'Veuillez choisir au moins une discipline.';
  if (!sports.every((s) => ALLOWED_SPORTS.includes(s))) return 'Discipline invalide.';
  return undefined;
}

/** Sports choisis, sans doublon, dans l'ordre de SPORT_OPTIONS (« football,ping-pong »). */
export const formatSports = (sports) => {
  const list = Array.isArray(sports) ? sports : [];
  const known = SPORT_VALUES.filter((v) => list.includes(v));
  const extra = list.filter((v) => !SPORT_VALUES.includes(v) && (v === 'fitness' || v === 'echecs'));
  return [...known, ...extra].join(',');
};

/** Validation spécifique aux jeux de société (Échecs ou Scrabble). */
function jeuxSocieteErrors(sports, jeuSociete) {
  if (!Array.isArray(sports) || (!sports.includes('jeux-societe') && !sports.includes('echecs'))) return {};
  if (jeuSociete && !['chess', 'scrabble', 'both'].includes(jeuSociete)) {
    return { jeuSociete: 'Option invalide : veuillez choisir Échecs ou Scrabble.' };
  }
  return {};
}

/** Validation spécifique au football (individuel ou équipe avec min 5 et max 8 joueurs). */
function footballErrors(sports, footballType, equipeNom, equipeMembres) {
  if (!Array.isArray(sports) || !sports.includes('football')) return {};
  const errors = {};

  if (!footballType || !['indiv', 'equipe'].includes(footballType)) {
    errors.footballType = 'Veuillez préciser votre modalité de participation au football (individuel ou en équipe).';
    return errors;
  }

  if (footballType === 'equipe') {
    const nom = collapse(equipeNom);
    if (!nom) {
      errors.equipeNom = 'Veuillez indiquer le nom de votre équipe de football.';
    } else if (nom.length < 2) {
      errors.equipeNom = 'Le nom de l’équipe est trop court.';
    } else if (nom.length > 60) {
      errors.equipeNom = 'Le nom de l’équipe ne doit pas dépasser 60 caractères.';
    } else if (!TEAM_NAME_RE.test(nom)) {
      errors.equipeNom = 'Le nom de l’équipe contient des caractères non autorisés.';
    }

    // Dans le formulaire, l'inscrit est le joueur 1 (capitaine).
    // Les membres fournis correspondent aux coéquipiers (au moins 4 coéquipiers pour faire 5 au total, au plus 7 pour faire 8 au total).
    // Ou si un tableau de tous les membres est fourni (5 à 8 éléments) :
    let list = [];
    if (Array.isArray(equipeMembres)) {
      list = equipeMembres.map(collapse).filter(Boolean);
    } else if (typeof equipeMembres === 'string' && equipeMembres.trim()) {
      list = equipeMembres.split(/[\n,;]+/).map(collapse).filter(Boolean);
    }

    if (list.length < 4) {
      errors.equipeMembres = 'Une équipe doit comporter entre 5 et 8 joueurs au total (vous + au moins 4 coéquipiers).';
    } else if (list.length > 8) {
      errors.equipeMembres = 'Une équipe ne peut pas dépasser 8 joueurs au total.';
    } else {
      // Vérifier que chaque nom de joueur est valide
      for (const m of list) {
        if (m.length < 2 || !NAME_RE.test(m)) {
          errors.equipeMembres = `Le nom de joueur « ${m} » est invalide (lettres, espaces et tirets uniquement).`;
          break;
        }
      }
    }
  }

  return errors;
}

/** Chambre en majuscules (« b12 » → « B12 ») ; null = étudiant non logé au foyer. */
export const formatChambre = (s, horsFoyer) => (horsFoyer ? null : collapse(s).toLocaleUpperCase('fr'));

/** Classe en majuscules pour regrouper « mp1 » et « MP1 ». */
export const formatClasse = (s) => collapse(s).toLocaleUpperCase('fr');

/** Validation des champs, une fois la classe déterminée. */
export function validateFields({ sports, footballType, equipeNom, equipeMembres, jeuSociete, isIpest, nom, prenom, telephone, classe, chambre, horsFoyer }) {
  const errors = {};
  const e0 = sportError(sports);
  if (e0) errors.sport = e0;

  const fbErrors = footballErrors(sports, footballType, equipeNom, equipeMembres);
  Object.assign(errors, fbErrors);

  const jsErrors = jeuxSocieteErrors(sports, jeuSociete);
  Object.assign(errors, jsErrors);

  const e1 = nameError(nom, 'nom');
  const e2 = nameError(prenom, 'prénom');
  if (e1) errors.nom = e1;
  if (e2) errors.prenom = e2;

  if (!String(telephone ?? '').trim()) errors.telephone = 'Veuillez indiquer votre numéro de téléphone.';
  else if (!normalizeTunisianPhone(telephone))
    errors.telephone = 'Numéro invalide : saisissez un numéro tunisien à 8 chiffres, avec ou sans +216.';

  const isNonIpest = isIpest === false;
  const e3 = classError(classe, isNonIpest);
  if (e3) errors.classe = e3;

  const e4 = roomError(chambre, isNonIpest || horsFoyer === true);
  if (e4) errors.chambre = e4;
  return errors;
}

/* ---------- Côté formulaire ---------- */

export function resolveClass(values) {
  return values.classe === OTHER_CLASS ? values.classeAutre : values.classe;
}

export function validateRegistration(values) {
  const errors = validateFields({ ...values, classe: resolveClass(values) });
  // Avec une liste déroulante, l'erreur « autre » s'affiche sous le champ libre.
  if (errors.classe && values.classe === OTHER_CLASS && values.withSelect) {
    errors.classeAutre = errors.classe;
    delete errors.classe;
  } else if (errors.classe && values.withSelect && !values.classe) {
    errors.classe = 'Veuillez sélectionner votre classe.';
  }
  return errors;
}

export function buildPayload(values) {
  const isFootball = Array.isArray(values.sports) && values.sports.includes('football');
  const isTeam = isFootball && values.footballType === 'equipe';
  const isJeuxSociete = Array.isArray(values.sports) && (values.sports.includes('jeux-societe') || values.sports.includes('echecs'));
  const isNonIpest = values.isIpest === false;
  const payload = {
    sports: values.sports || [],
    footballType: isFootball ? values.footballType : null,
    equipeNom: isTeam ? collapse(values.equipeNom) : null,
    equipeMembres: isTeam
      ? (Array.isArray(values.equipeMembres) ? values.equipeMembres : []).map(collapse).filter(Boolean)
      : [],
    nom: collapse(values.nom),
    prenom: collapse(values.prenom),
    telephone: values.telephone,
    classe: collapse(resolveClass(values)),
    chambre: isNonIpest || values.horsFoyer ? '' : collapse(values.chambre),
    horsFoyer: isNonIpest || values.horsFoyer === true,
    website: values.website || '', // champ piège anti-robot, doit rester vide
  };
  if (isJeuxSociete) {
    payload.jeuSociete = values.jeuSociete || 'chess';
  }
  return payload;
}

/* ---------- Côté serveur ---------- */

/** Valide et normalise une charge utile reçue par l'API. */
export function sanitizeRegistration(body) {
  const input = body && typeof body === 'object' ? body : {};
  const str = (k) => (typeof input[k] === 'string' ? input[k] : '');
  const raw = {
    sports: Array.isArray(input.sports) ? input.sports : [],
    footballType: input.footballType ? String(input.footballType) : null,
    equipeNom: input.equipeNom ? String(input.equipeNom) : null,
    equipeMembres: Array.isArray(input.equipeMembres)
      ? input.equipeMembres
      : typeof input.equipeMembres === 'string'
        ? input.equipeMembres.split(/[\n,;]+/)
        : [],
    jeuSociete: input.jeuSociete ? String(input.jeuSociete) : null,
    nom: str('nom'),
    prenom: str('prenom'),
    telephone: str('telephone'),
    classe: str('classe'),
    chambre: str('chambre'),
    horsFoyer: input.isIpest === false || input.horsFoyer === true,
  };
  const errors = validateFields(raw);
  if (Object.keys(errors).length) return { errors };

  const isFootball = raw.sports.includes('football');
  const isTeam = isFootball && raw.footballType === 'equipe';
  const isJeuxSociete = raw.sports.includes('jeux-societe') || raw.sports.includes('echecs');
  const cleanMembres = isTeam
    ? raw.equipeMembres.map(collapse).filter(Boolean).map(formatPrenom).join(', ')
    : null;

  const data = {
    sport: formatSports(raw.sports),
    footballType: isFootball ? raw.footballType : null,
    equipeNom: isTeam ? collapse(raw.equipeNom) : null,
    equipeMembres: cleanMembres,
    nom: formatNom(raw.nom),
    prenom: formatPrenom(raw.prenom),
    telephone: normalizeTunisianPhone(raw.telephone),
    classe: formatClasse(raw.classe),
    chambre: formatChambre(raw.chambre, raw.horsFoyer),
  };
  if (isJeuxSociete) {
    data.jeuSociete = raw.jeuSociete || 'chess';
  }

  return { data };
}
