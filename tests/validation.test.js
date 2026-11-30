import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  OTHER_CLASS, buildPayload, formatNom, formatPrenom, normalizeTunisianPhone, sanitizeRegistration, validateRegistration,
} from '../src/lib/validation.js';

const valid = {
  sports: ['ping-pong'],
  footballType: '',
  equipeNom: '',
  equipeMembres: [],
  nom: 'Ben Salah',
  prenom: 'Amine',
  telephone: '22 123 456',
  classe: 'Ma classe',
  classeAutre: '',
  chambre: 'b12',
  horsFoyer: false,
  website: '',
  withSelect: false,
};

test('numéros tunisiens acceptés et normalisés', () => {
  for (const n of ['22123456', '+21622123456', '+216 22 123 456', '0021622123456', '216-22-123-456', '(+216) 98.765.432', '71 123 456']) {
    assert.match(normalizeTunisianPhone(n), /^\+216 \d{2} \d{3} \d{3}$/, n);
  }
  assert.equal(normalizeTunisianPhone('22123456'), '+216 22 123 456');
});

test('numéros invalides refusés', () => {
  for (const n of ['', '1234567', '221234567', '+33612345678', '02123456', '12345678', 'abcdefgh', '+216 2212345']) {
    assert.equal(normalizeTunisianPhone(n), null, n);
  }
});

test('formulaire valide : aucune erreur', () => {
  assert.deepEqual(validateRegistration(valid), {});
});

test('tous les champs sont obligatoires', () => {
  const e = validateRegistration({ ...valid, sports: [], nom: ' ', prenom: '', telephone: '', classe: '', chambre: '' });
  assert.deepEqual(Object.keys(e).sort(), ['chambre', 'classe', 'nom', 'prenom', 'sport', 'telephone']);
});

test('sports : disciplines du festival acceptées', () => {
  for (const sports of [['ping-pong'], ['football'], ['echecs'], ['jeux-societe'], ['musique'], ['arts'], ['badminton'], ['football', 'jeux-societe'], ['fitness']]) {
    const data = sports.includes('football') ? { ...valid, sports, footballType: 'indiv' } : { ...valid, sports };
    assert.equal(validateRegistration(data).sport, undefined, sports.join());
  }
  for (const sports of [[], ['rugby'], undefined]) {
    assert.ok(validateRegistration({ ...valid, sports }).sport, String(sports));
  }
  // enregistrés sans doublon, dans un ordre fixe
  assert.equal(
    sanitizeRegistration({ ...buildPayload(valid), sports: ['badminton', 'ping-pong', 'badminton'] }).data.sport,
    'ping-pong,badminton',
  );
});

test('jeux de société : choix échecs ou scrabble', () => {
  const vChess = validateRegistration({ ...valid, sports: ['jeux-societe'], jeuSociete: 'chess' });
  assert.equal(vChess.jeuSociete, undefined);
  const vScrabble = validateRegistration({ ...valid, sports: ['jeux-societe'], jeuSociete: 'scrabble' });
  assert.equal(vScrabble.jeuSociete, undefined);
  const vInvalid = validateRegistration({ ...valid, sports: ['jeux-societe'], jeuSociete: 'autre' });
  assert.ok(vInvalid.jeuSociete);
});

test('football : individuel vs en équipe (min 5, max 8 joueurs)', () => {
  // Football sans choix indiv/equipe -> erreur
  const e1 = validateRegistration({ ...valid, sports: ['football'], footballType: '' });
  assert.ok(e1.footballType);

  // Football individuel -> valide
  const vIndiv = validateRegistration({ ...valid, sports: ['football'], footballType: 'indiv' });
  assert.equal(vIndiv.footballType, undefined);
  assert.equal(vIndiv.equipeNom, undefined);
  assert.equal(vIndiv.equipeMembres, undefined);

  // Football en équipe sans nom d'équipe -> erreur
  const eTeamNoName = validateRegistration({
    ...valid,
    sports: ['football'],
    footballType: 'equipe',
    equipeNom: '',
    equipeMembres: ['Joueur Deux', 'Joueur Trois', 'Joueur Quatre', 'Joueur Cinq'],
  });
  assert.ok(eTeamNoName.equipeNom);

  // Football en équipe avec moins de 4 coéquipiers (moins de 5 joueurs au total avec le déclarant) -> erreur
  const eTeamTooFew = validateRegistration({
    ...valid,
    sports: ['football'],
    footballType: 'equipe',
    equipeNom: 'Les Aigles',
    equipeMembres: ['Joueur Deux', 'Joueur Trois'], // seulement 2 coéquipiers = 3 joueurs total
  });
  assert.ok(eTeamTooFew.equipeMembres);

  // Football en équipe avec 4 coéquipiers (total 5 joueurs avec le déclarant) -> VALIDE
  const vTeam5 = validateRegistration({
    ...valid,
    sports: ['football'],
    footballType: 'equipe',
    equipeNom: 'Les Aigles',
    equipeMembres: ['Sami Ben Ali', 'Karim Dridi', 'Omar Riahi', 'Mehdi Trabelsi'],
  });
  assert.deepEqual(vTeam5, {});

  // Football en équipe avec 7 coéquipiers (total 8 joueurs avec le déclarant) -> VALIDE
  const vTeam8 = validateRegistration({
    ...valid,
    sports: ['football'],
    footballType: 'equipe',
    equipeNom: 'Les Phénix',
    equipeMembres: [
      'Joueur Deux', 'Joueur Trois', 'Joueur Quatre',
      'Joueur Cinq', 'Joueur Six', 'Joueur Sept', 'Joueur Huit',
    ],
  });
  assert.deepEqual(vTeam8, {});

  // Football en équipe avec plus de 8 joueurs -> erreur
  const eTeamTooMany = validateRegistration({
    ...valid,
    sports: ['football'],
    footballType: 'equipe',
    equipeNom: 'Les Phénix',
    equipeMembres: [
      'J2', 'J3', 'J4', 'J5', 'J6', 'J7', 'J8', 'J9', 'J10',
    ],
  });
  assert.ok(eTeamTooMany.equipeMembres);
});

test('chambre : facultative seulement hors foyer, format contrôlé', () => {
  assert.equal(validateRegistration({ ...valid, chambre: '', horsFoyer: true }).chambre, undefined);
  for (const chambre of ['B12', '104', 'A-3', 'Bloc B 12']) assert.equal(validateRegistration({ ...valid, chambre }).chambre, undefined, chambre);
  for (const chambre of ['=1+1', '<b>', 'x'.repeat(13)]) assert.ok(validateRegistration({ ...valid, chambre }).chambre, chambre);
});

test('noms : lettres (y compris arabes et accentuées), tirets, apostrophes', () => {
  for (const nom of ['Ben Salah', "M'barek", 'Ben-Ammar', 'Ghéribi', 'بن صالح']) {
    assert.equal(validateRegistration({ ...valid, nom }).nom, undefined, nom);
  }
  for (const nom of ['A', '123', '<script>', 'Amine2', '=SUM(A1)']) {
    assert.ok(validateRegistration({ ...valid, nom }).nom, nom);
  }
});

test('menu déroulant : « autre » doit être précisé', () => {
  const v = { ...valid, withSelect: true, classe: OTHER_CLASS, classeAutre: ' ' };
  assert.ok(validateRegistration(v).classeAutre);
  assert.equal(validateRegistration({ ...v, classeAutre: 'Ma classe' }).classeAutre, undefined);
  assert.equal(validateRegistration({ ...v, classe: '' }).classe, 'Veuillez sélectionner votre classe.');
});

test('mise en forme des noms', () => {
  assert.equal(formatNom('  ben   salah '), 'BEN SALAH');
  assert.equal(formatPrenom('mohamed-AMINE'), 'Mohamed-Amine');
  assert.equal(formatPrenom("o'neil"), "O'Neil");
});

test('payload et assainissement serveur', () => {
  const p = buildPayload({ ...valid, nom: '  ben  salah ' });
  assert.deepEqual(p, {
    sports: ['ping-pong'],
    footballType: null,
    equipeNom: null,
    equipeMembres: [],
    nom: 'ben salah',
    prenom: 'Amine',
    telephone: '22 123 456',
    classe: 'Ma classe',
    chambre: 'b12',
    horsFoyer: false,
    website: '',
  });
  assert.deepEqual(sanitizeRegistration(p).data, {
    sport: 'ping-pong',
    footballType: null,
    equipeNom: null,
    equipeMembres: null,
    nom: 'BEN SALAH',
    prenom: 'Amine',
    telephone: '+216 22 123 456',
    classe: 'MA CLASSE',
    chambre: 'B12',
  });
  assert.equal(sanitizeRegistration({ ...p, chambre: 'Z9', horsFoyer: true }).data.chambre, null);
  assert.ok(sanitizeRegistration({ nom: 1, prenom: null }).errors.nom);
  assert.ok(sanitizeRegistration(null).errors);
});

test('établissement vs classe selon statut IPEST', () => {
  // Non-IPEST : établissement obligatoire, mais chambre foyer non requise
  const nonIpest = validateRegistration({ ...valid, isIpest: false, classe: 'INSAT', chambre: '' });
  assert.equal(nonIpest.chambre, undefined);
  assert.equal(nonIpest.classe, undefined);

  const nonIpestEmpty = validateRegistration({ ...valid, isIpest: false, classe: '', chambre: '' });
  assert.equal(nonIpestEmpty.classe, 'Veuillez indiquer votre établissement.');
  assert.equal(nonIpestEmpty.chambre, undefined);
});
