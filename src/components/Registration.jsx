import { useRef, useState } from 'react';
import {
  BedDouble, CircleAlert, CircleCheckBig, Dices, GraduationCap, IdCard, LoaderCircle, Phone, RefreshCw, Send, Trash2, User, Users,
} from 'lucide-react';
import { CLASS_OPTIONS, EVENT, JEUX_SOCIETE_OPTIONS, SPORT_OPTIONS } from '../config.js';
import { OTHER_CLASS, buildPayload, normalizeTunisianPhone, validateRegistration } from '../lib/validation.js';
import { submitRegistration } from '../lib/submit.js';
import Countdown from './Countdown.jsx';
import Field from './Field.jsx';
import { BoardGamesArt, ChessKnight, MusicNotes, Paddle, PaletteArt, ScrabbleArt, Shuttlecock, SoccerBall } from './SportArt.jsx';
import Reveal from './Reveal.jsx';

const WITH_SELECT = CLASS_OPTIONS.length > 0;
const INITIAL_TEAMMATES = ['', '', '', '']; // 4 coéquipiers + 1 capitaine = 5 joueurs minimum
const EMPTY = {
  sports: [],
  footballType: '', // 'indiv' | 'equipe'
  equipeNom: '',
  equipeMembres: INITIAL_TEAMMATES,
  jeuSociete: 'chess', // 'chess' | 'scrabble'
  isIpest: true, // true = étudiant IPEST, false = autre établissement (non-IPEST)
  nom: '',
  prenom: '',
  telephone: '',
  classe: '',
  classeAutre: '',
  chambre: '',
  horsFoyer: false,
  website: '',
  withSelect: WITH_SELECT,
};
const FIELD_ORDER = ['sport', 'footballType', 'equipeNom', 'equipeMembres', 'nom', 'prenom', 'telephone', 'classe', 'classeAutre', 'chambre'];

export default function Registration({ countdown }) {
  const [values, setValues] = useState(EMPTY);
  const [submittedData, setSubmittedData] = useState(null);
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [status, setStatus] = useState('idle'); // idle | submitting | success | error
  const [serverError, setServerError] = useState(null);
  const submittingRef = useRef(false);
  const formRef = useRef(null);
  const successRef = useRef(null);

  const toggleSport = (value) => (e) => {
    const isAdding = e.target.checked;
    const sports = isAdding ? [...values.sports, value] : values.sports.filter((s) => s !== value);
    const next = { ...values, sports };
    if (!sports.includes('football')) {
      next.footballType = '';
      next.equipeNom = '';
      next.equipeMembres = INITIAL_TEAMMATES;
    }
    if (sports.includes('jeux-societe') || sports.includes('echecs')) {
      if (!next.jeuSociete) next.jeuSociete = 'chess';
    }
    setValues(next);
    if (touched.sport || errors.sport) {
      const checked = validateRegistration(next);
      setErrors((prev) => ({
        ...prev,
        sport: checked.sport,
        ...(sports.includes('football') ? {} : { footballType: undefined, equipeNom: undefined, equipeMembres: undefined }),
        ...(sports.includes('jeux-societe') || sports.includes('echecs') ? {} : { jeuSociete: undefined }),
      }));
    }
  };

  const selectFootballType = (type) => {
    const next = { ...values, footballType: type };
    if (type !== 'equipe') {
      next.equipeNom = '';
      next.equipeMembres = INITIAL_TEAMMATES;
    }
    setValues(next);
    setTouched((t) => ({ ...t, footballType: true }));
    const errs = validateRegistration(next);
    setErrors((prev) => ({
      ...prev,
      footballType: errs.footballType,
      ...(type === 'indiv' ? { equipeNom: undefined, equipeMembres: undefined } : {}),
    }));
  };

  const updateTeammate = (idx, text) => {
    const list = [...values.equipeMembres];
    list[idx] = text;
    const next = { ...values, equipeMembres: list };
    setValues(next);
    if (touched.equipeMembres || errors.equipeMembres) {
      setErrors((prev) => ({ ...prev, equipeMembres: validateRegistration(next).equipeMembres }));
    }
  };

  const addTeammate = () => {
    if (values.equipeMembres.length >= 7) return; // 1 capitaine + 7 coéquipiers = 8 max
    const list = [...values.equipeMembres, ''];
    const next = { ...values, equipeMembres: list };
    setValues(next);
  };

  const removeTeammate = (idx) => {
    if (values.equipeMembres.length <= 4) return; // 1 capitaine + 4 coéquipiers = 5 min
    const list = values.equipeMembres.filter((_, i) => i !== idx);
    const next = { ...values, equipeMembres: list };
    setValues(next);
    if (touched.equipeMembres || errors.equipeMembres) {
      setErrors((prev) => ({ ...prev, equipeMembres: validateRegistration(next).equipeMembres }));
    }
  };

  const update = (name) => (e) => {
    const next = { ...values, [name]: e.target.type === 'checkbox' ? e.target.checked : e.target.value };
    setValues(next);
    if (name === 'horsFoyer') {
      setErrors((prev) => ({ ...prev, chambre: next.horsFoyer ? undefined : touched.chambre ? validateRegistration(next).chambre : undefined }));
      return;
    }
    if (touched[name] || errors[name]) {
      const all = validateRegistration(next);
      setErrors((prev) => ({ ...prev, [name]: all[name], ...(name === 'classe' ? { classeAutre: undefined } : {}) }));
    }
  };

  const blur = (name) => () => {
    setTouched((t) => ({ ...t, [name]: true }));
    setErrors((prev) => ({ ...prev, [name]: validateRegistration(values)[name] }));
    if (name === 'telephone') {
      const normalized = normalizeTunisianPhone(values.telephone);
      if (normalized) setValues((v) => ({ ...v, telephone: normalized }));
    }
  };

  const handleIpestChange = (isIpestVal) => {
    const next = {
      ...values,
      isIpest: isIpestVal,
      classe: '',
      chambre: '',
      horsFoyer: !isIpestVal ? true : false,
    };
    setValues(next);
    setTouched((t) => ({ ...t, classe: false, chambre: false }));
    setErrors((prev) => ({ ...prev, classe: undefined, chambre: undefined }));
  };

  const focusField = (name) => {
    const el = formRef.current?.querySelector(`[name="${name}"]`) || formRef.current?.querySelector(`.team-player__input`);
    el?.focus();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submittingRef.current) return;

    const found = validateRegistration(values);
    setErrors(found);
    setTouched(Object.fromEntries(FIELD_ORDER.map((f) => [f, true])));
    const first = FIELD_ORDER.find((f) => found[f]);
    if (first) return focusField(first);

    // Ferme le clavier sur mobile pendant l'envoi.
    document.activeElement?.blur?.();
    submittingRef.current = true;
    setStatus('submitting');
    setServerError(null);
    try {
      const payload = buildPayload(values);
      await submitRegistration(payload);
      setSubmittedData({
        ...values,
        payload,
      });
      setStatus('success');
      setValues(EMPTY);
      setTouched({});
      setErrors({});
      requestAnimationFrame(() => {
        successRef.current?.focus({ preventScroll: true });
        successRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      });
    } catch (err) {
      setServerError(err);
      setStatus('error');
      if (err.fields) {
        setErrors((prev) => ({ ...prev, ...err.fields }));
        const firstServer = FIELD_ORDER.find((f) => err.fields[f]);
        if (firstServer) requestAnimationFrame(() => focusField(firstServer));
      }
    } finally {
      submittingRef.current = false;
    }
  };

  const reset = () => {
    setStatus('idle');
    setSubmittedData(null);
    setServerError(null);
    requestAnimationFrame(() => document.querySelector('input[name="sport"]')?.focus());
  };

  const submitting = status === 'submitting';
  const err = (name) => touched[name] && errors[name];
  const common = (name) => ({ id: name, name, value: values[name], onChange: update(name), onBlur: blur(name), disabled: submitting });

  const isFootballSelected = values.sports.includes('football');
  const isJeuxSocieteSelected = values.sports.includes('jeux-societe') || values.sports.includes('echecs');
  const totalTeamPlayers = values.equipeMembres.length + 1;

  return (
    <section className="section registration" id="inscription" aria-labelledby="registration-title">
      <div className="container registration__grid">
        <Reveal className="registration__aside">
          <p className="eyebrow eyebrow--light">Inscription</p>
          <h2 id="registration-title" className="section__title section__title--light">Réservez votre place</h2>
          <p className="registration__lead">
            Remplissez ce formulaire pour participer aux compétitions du {EVENT.title}.
            Participation ouverte aux étudiants de l’IPEST et des établissements voisins !
          </p>
          <Countdown countdown={countdown} />
          <p className="registration__note">
            Tous les champs sont obligatoires. Les certificats, trophées et médailles seront décernés aux lauréats
            à l’issue du festival.
          </p>
        </Reveal>

        <Reveal className="card form-card" delay={100}>
          {status === 'success' ? (
            <div className="success" role="status" tabIndex={-1} ref={successRef}>
              <span className="success__icon" aria-hidden="true"><CircleCheckBig size={44} /></span>
              <h3>Inscription validée !</h3>
              <p className="success__intro">
                Félicitations <strong>{submittedData?.prenom} {submittedData?.nom}</strong> ! Votre inscription aux compétitions du <strong>{EVENT.title}</strong> a bien été enregistrée.
              </p>

              {/* Récapitulatif ticket */}
              <div className="success__ticket">
                <div className="success__ticket-header">
                  <span className="success__ticket-title">Récapitulatif de votre inscription</span>
                  <span className="success__ticket-dates">Du 02 janv. au 03 mars 2027</span>
                </div>
                <div className="success__ticket-body">
                  <div className="success__ticket-row">
                    <span className="ticket-label">Participant(e) :</span>
                    <span className="ticket-val strong">{submittedData?.prenom} {submittedData?.nom}</span>
                  </div>
                  <div className="success__ticket-row">
                    <span className="ticket-label">Téléphone :</span>
                    <span className="ticket-val">{submittedData?.telephone}</span>
                  </div>
                  <div className="success__ticket-row">
                    <span className="ticket-label">Statut & Établissement :</span>
                    <span className="ticket-val">
                      {submittedData?.isIpest ? (
                        <span className="ticket-badge ticket-badge--ipest">Étudiant(e) IPEST — Classe : {submittedData?.classe}</span>
                      ) : (
                        <span className="ticket-badge ticket-badge--ext">Établissement : {submittedData?.classeAutre || submittedData?.classe}</span>
                      )}
                    </span>
                  </div>
                  {submittedData?.isIpest && (
                    <div className="success__ticket-row">
                      <span className="ticket-label">Hébergement :</span>
                      <span className="ticket-val">
                        {submittedData?.horsFoyer ? 'Non logé(e) au foyer' : `Chambre n° ${submittedData?.chambre}`}
                      </span>
                    </div>
                  )}
                  <div className="success__ticket-row success__ticket-row--block">
                    <span className="ticket-label">Discipline(s) choisie(s) :</span>
                    <div className="ticket-sports">
                      {submittedData?.sports.map((sp) => {
                        const opt = SPORT_OPTIONS.find((o) => o.value === sp);
                        const isGame = sp === 'jeux-societe' || sp === 'echecs';
                        const gameSub = isGame ? (submittedData?.jeuSociete === 'chess' ? '♟️ Tournoi d’Échecs' : '🔠 Tournoi de Scrabble') : null;
                        const icon = sp === 'football' ? '⚽' : sp === 'ping-pong' ? '🏓' : sp === 'musique' ? '🎵' : sp === 'arts' ? '🎨' : sp === 'badminton' ? '🏸' : '🏅';
                        return (
                          <span key={sp} className={`ticket-sport-badge ticket-sport-badge--${sp}`}>
                            {isGame && gameSub ? gameSub : `${icon} ${opt?.label || sp}`}
                          </span>
                        );
                      })}
                    </div>
                  </div>
                  {submittedData?.sports.includes('football') && (
                    <div className="success__ticket-row success__ticket-row--block">
                      <span className="ticket-label">Modalité Football :</span>
                      {submittedData?.footballType === 'equipe' ? (
                        <div className="ticket-team-box">
                          <strong className="ticket-team-name">⚽ Équipe : {submittedData?.equipeNom}</strong>
                          <span className="ticket-team-captain">Capitaine : {submittedData?.prenom} {submittedData?.nom}</span>
                          <div className="ticket-team-members">
                            <span>Coéquipiers inscrits :</span>
                            <ul>
                              {submittedData?.equipeMembres.filter(Boolean).map((m, idx) => (
                                <li key={idx}><strong>{idx + 1}.</strong> {m}</li>
                              ))}
                            </ul>
                          </div>
                        </div>
                      ) : (
                        <span className="ticket-val">👤 Inscription individuelle (affectation par le comité d’organisation)</span>
                      )}
                    </div>
                  )}
                </div>
              </div>

              <p className="success__note">
                Les trophées, médailles et attestations seront remis aux gagnants lors de la cérémonie de clôture le 03 mars 2027.
              </p>

              <button type="button" className="btn btn--primary" onClick={reset}>
                Inscrire une autre personne ou équipe
              </button>
            </div>
          ) : (
            <form ref={formRef} className="form" onSubmit={handleSubmit} noValidate aria-busy={submitting}>
              <div className="form__header">
                <h3>Formulaire d’inscription</h3>
                <p>{EVENT.title} — {EVENT.dateLabel}</p>
              </div>

              {/* Choix des disciplines */}
              <fieldset className={`sport-choice ${err('sport') ? 'sport-choice--error' : ''}`}
                aria-describedby={err('sport') ? 'sport-error' : undefined}>
                <legend className="field__label">
                  Quelles disciplines voulez-vous pratiquer ?<span className="field__req" aria-hidden="true"> *</span>
                </legend>
                <p className="field__hint sport-choice__hint">Vous pouvez sélectionner une ou plusieurs disciplines.</p>
                <div className="sport-choice__options">
                  {SPORT_OPTIONS.map((o) => (
                    <label className="sport-option" key={o.value}>
                      <input type="checkbox" name="sport" value={o.value} checked={values.sports.includes(o.value)}
                        onChange={toggleSport(o.value)} disabled={submitting} aria-invalid={err('sport') ? true : undefined} />
                      <span className="sport-option__art" aria-hidden="true">
                        {o.value === 'football' && <SoccerBall className="sport-option__ball" />}
                        {o.value === 'ping-pong' && <Paddle className="sport-option__paddle" />}
                        {(o.value === 'jeux-societe' || o.value === 'echecs') && <BoardGamesArt className="sport-option__boardgame" />}
                        {o.value === 'musique' && <MusicNotes className="sport-option__music" />}
                        {o.value === 'arts' && <PaletteArt className="sport-option__arts" />}
                        {o.value === 'badminton' && <Shuttlecock className="sport-option__shuttle" />}
                      </span>
                      <span className="sport-option__label">{o.label}</span>
                      <span className="sport-option__arabic" dir="rtl">{o.arabic}</span>
                    </label>
                  ))}
                </div>
                {err('sport') && (
                  <p className="field__error" id="sport-error">
                    <CircleAlert size={15} aria-hidden="true" /> {errors.sport}
                  </p>
                )}
              </fieldset>

              {/* Si Jeux de société est coché : Choix de la discipline (Échecs ou Scrabble) */}
              {isJeuxSocieteSelected && (
                <div className="jeux-societe-section">
                  <div className="jeux-societe-section__head">
                    <span className="jeux-societe-section__badge">
                      <Dices size={14} aria-hidden="true" /> Jeux de société
                    </span>
                    <h4>Discipline au choix (Échecs ou Scrabble)<span className="field__req" aria-hidden="true"> *</span></h4>
                    <p className="field__hint">Sélectionnez le tournoi auquel vous souhaitez participer :</p>
                  </div>

                  <div className="jeux-societe-modes" role="radiogroup" aria-label="Discipline de jeux de société">
                    <button
                      type="button"
                      className={`jeux-societe-btn ${values.jeuSociete === 'chess' ? 'jeux-societe-btn--active' : ''}`}
                      onClick={() => setValues((v) => ({ ...v, jeuSociete: 'chess' }))}
                      disabled={submitting}
                      aria-pressed={values.jeuSociete === 'chess'}
                    >
                      <span className="jeux-societe-btn__art" aria-hidden="true">
                        <ChessKnight className="jeux-societe-btn__knight" />
                      </span>
                      <div className="jeux-societe-btn__body">
                        <div className="jeux-societe-btn__title-row">
                          <strong className="jeux-societe-btn__title">Échecs (Chess)</strong>
                          <span className="jeux-societe-btn__arabic" dir="rtl">الشطرنج</span>
                        </div>
                        <p className="jeux-societe-btn__desc">Tournoi individuel de stratégie, calcul et réflexion</p>
                      </div>
                      <span className="jeux-societe-btn__radio" aria-hidden="true">
                        <span className="jeux-societe-btn__radio-dot" />
                      </span>
                    </button>

                    <button
                      type="button"
                      className={`jeux-societe-btn ${values.jeuSociete === 'scrabble' ? 'jeux-societe-btn--active' : ''}`}
                      onClick={() => setValues((v) => ({ ...v, jeuSociete: 'scrabble' }))}
                      disabled={submitting}
                      aria-pressed={values.jeuSociete === 'scrabble'}
                    >
                      <span className="jeux-societe-btn__art" aria-hidden="true">
                        <ScrabbleArt className="jeux-societe-btn__scrabble" />
                      </span>
                      <div className="jeux-societe-btn__body">
                        <div className="jeux-societe-btn__title-row">
                          <strong className="jeux-societe-btn__title">Scrabble</strong>
                          <span className="jeux-societe-btn__arabic" dir="rtl">سكرابل</span>
                        </div>
                        <p className="jeux-societe-btn__desc">Tournoi de lettres, anagrammes, vocabulaire et tactique</p>
                      </div>
                      <span className="jeux-societe-btn__radio" aria-hidden="true">
                        <span className="jeux-societe-btn__radio-dot" />
                      </span>
                    </button>
                  </div>
                </div>
              )}

              {/* Si Football est coché : Choix individuel ou en équipe (5 à 8 joueurs) */}
              {isFootballSelected && (
                <div className={`football-section ${err('footballType') ? 'football-section--error' : ''}`}>
                  <div className="football-section__head">
                    <span className="football-section__badge">⚽ Tournoi de Football</span>
                    <h4>Modalité de participation au Football<span className="field__req" aria-hidden="true"> *</span></h4>
                    <p className="field__hint">Souhaitez-vous vous inscrire seul(e) ou avec une équipe déjà formée ?</p>
                  </div>

                  <div className="football-modes" role="radiogroup" aria-label="Modalité de participation au football">
                    <button
                      type="button"
                      className={`football-mode-btn ${values.footballType === 'indiv' ? 'football-mode-btn--active' : ''}`}
                      onClick={() => selectFootballType('indiv')}
                      disabled={submitting}
                      aria-pressed={values.footballType === 'indiv'}
                    >
                      <span className="football-mode-btn__icon">👤</span>
                      <span className="football-mode-btn__title">Individuel</span>
                      <span className="football-mode-btn__desc">Je m'inscris seul(e) — l'organisation m'intégrera dans une équipe</span>
                    </button>

                    <button
                      type="button"
                      className={`football-mode-btn ${values.footballType === 'equipe' ? 'football-mode-btn--active' : ''}`}
                      onClick={() => selectFootballType('equipe')}
                      disabled={submitting}
                      aria-pressed={values.footballType === 'equipe'}
                    >
                      <span className="football-mode-btn__icon"><Users size={22} /></span>
                      <span className="football-mode-btn__title">En équipe (5 à 8 joueurs)</span>
                      <span className="football-mode-btn__desc">Je constitue mon équipe (min 5, max 8 joueurs avec moi)</span>
                    </button>
                  </div>

                  {err('footballType') && (
                    <p className="field__error">
                      <CircleAlert size={15} aria-hidden="true" /> {errors.footballType}
                    </p>
                  )}

                  {/* Détails de l'équipe : nom et liste des 5 à 8 joueurs */}
                  {values.footballType === 'equipe' && (
                    <div className="team-card">
                      <Field id="equipeNom" label="Nom de l’équipe de football" required icon={Users} error={err('equipeNom')}>
                        {(a11y) => (
                          <input
                            {...common('equipeNom')}
                            {...a11y}
                            type="text"
                            placeholder="Ex. : FC IPEST, Les Lions, etc."
                            maxLength={60}
                            enterKeyHint="next"
                          />
                        )}
                      </Field>

                      <div className="team-roster">
                        <div className="team-roster__header">
                          <div>
                            <span className="team-roster__title">Composition de l’équipe</span>
                            <p className="team-roster__sub">
                              Minimum 5 joueurs et maximum 8 joueurs au total (vous inclus en tant que capitaine).
                            </p>
                          </div>
                          <span className={`team-roster__count ${totalTeamPlayers >= 5 && totalTeamPlayers <= 8 ? 'team-roster__count--valid' : ''}`}>
                            {totalTeamPlayers} / 8 joueurs
                          </span>
                        </div>

                        {/* Joueur 1 = Capitaine (l'utilisateur qui s'inscrit) */}
                        <div className="captain-row">
                          <span className="player-index">Joueur 1</span>
                          <div className="captain-row__data">
                            <strong>{values.nom || values.prenom ? `${values.nom.toUpperCase()} ${values.prenom}` : 'Vous (Capitaine)'}</strong>
                            <span className="captain-tag">Capitaine (déclarant)</span>
                          </div>
                        </div>

                        {/* Coéquipiers (Joueurs 2 à N) */}
                        <div className="teammates-list">
                          {values.equipeMembres.map((teammateName, idx) => (
                            <div className="teammate-row" key={idx}>
                              <span className="player-index">Joueur {idx + 2}</span>
                              <input
                                type="text"
                                className="teammate-input"
                                placeholder={`Nom & prénom du coéquipier ${idx + 2} *`}
                                value={teammateName}
                                onChange={(e) => updateTeammate(idx, e.target.value)}
                                onBlur={() => {
                                  setTouched((t) => ({ ...t, equipeMembres: true }));
                                  setErrors((prev) => ({ ...prev, equipeMembres: validateRegistration(values).equipeMembres }));
                                }}
                                disabled={submitting}
                                maxLength={60}
                              />
                              {values.equipeMembres.length > 4 && (
                                <button
                                  type="button"
                                  className="teammate-remove-btn"
                                  onClick={() => removeTeammate(idx)}
                                  disabled={submitting}
                                  title="Supprimer ce joueur"
                                  aria-label={`Supprimer le joueur ${idx + 2}`}
                                >
                                  <Trash2 size={16} />
                                </button>
                              )}
                            </div>
                          ))}
                        </div>

                        {err('equipeMembres') && (
                          <p className="field__error">
                            <CircleAlert size={15} aria-hidden="true" /> {errors.equipeMembres}
                          </p>
                        )}

                        {values.equipeMembres.length < 7 && (
                          <button
                            type="button"
                            className="btn btn--small btn--outline team-add-btn"
                            onClick={addTeammate}
                            disabled={submitting}
                          >
                            + Ajouter un joueur ({totalTeamPlayers + 1}e joueur sur 8 max)
                          </button>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Coordonnées du participant / Capitaine */}
              <div className="form__row">
                <Field id="nom" label="Nom" required icon={User} error={err('nom')}>
                  {(a11y) => (
                    <input {...common('nom')} {...a11y} type="text" autoComplete="family-name" autoCapitalize="characters"
                      maxLength={60} placeholder="Ex. : Ben Salah" enterKeyHint="next" />
                  )}
                </Field>
                <Field id="prenom" label="Prénom" required icon={IdCard} error={err('prenom')}>
                  {(a11y) => (
                    <input {...common('prenom')} {...a11y} type="text" autoComplete="given-name" autoCapitalize="words"
                      maxLength={60} placeholder="Ex. : Amine" enterKeyHint="next" />
                  )}
                </Field>
              </div>

              <Field id="telephone" label="Numéro de téléphone" required icon={Phone}
                hint="Numéro tunisien à 8 chiffres, avec ou sans +216." error={err('telephone')}>
                {(a11y) => (
                  <input {...common('telephone')} {...a11y} type="tel" autoComplete="tel" inputMode="tel"
                    maxLength={20} placeholder="XX XXX XXX" enterKeyHint="next" />
                )}
              </Field>

              {/* Choix Établissement : IPEST vs Non-IPEST */}
              <div className="institution-choice">
                <label className="field__label">
                  Établissement d’origine<span className="field__req" aria-hidden="true"> *</span>
                </label>
                <div className="institution-modes" role="radiogroup" aria-label="Votre établissement">
                  <button
                    type="button"
                    className={`institution-mode-btn ${values.isIpest ? 'institution-mode-btn--active' : ''}`}
                    onClick={() => handleIpestChange(true)}
                    disabled={submitting}
                    aria-pressed={values.isIpest}
                  >
                    <span className="institution-mode-btn__icon">🏛️</span>
                    <div className="institution-mode-btn__text">
                      <strong>Étudiant(e) à l’IPEST</strong>
                      <small>IPEST — La Marsa</small>
                    </div>
                    <span className="institution-mode-btn__radio" aria-hidden="true">
                      <span className="institution-mode-btn__dot" />
                    </span>
                  </button>

                  <button
                    type="button"
                    className={`institution-mode-btn ${!values.isIpest ? 'institution-mode-btn--active' : ''}`}
                    onClick={() => handleIpestChange(false)}
                    disabled={submitting}
                    aria-pressed={!values.isIpest}
                  >
                    <span className="institution-mode-btn__icon">🎓</span>
                    <div className="institution-mode-btn__text">
                      <strong>Autre établissement</strong>
                      <small>Non-IPEST (extérieur)</small>
                    </div>
                    <span className="institution-mode-btn__radio" aria-hidden="true">
                      <span className="institution-mode-btn__dot" />
                    </span>
                  </button>
                </div>
              </div>

              {/* Si Étudiant IPEST : Champ Classe * + Bloc Chambre de foyer */}
              {values.isIpest ? (
                <>
                  <Field id="classe" label="Classe" required icon={GraduationCap}
                    hint="Indiquez votre classe à l’IPEST (ex. : MP1, PC2, etc.)." error={err('classe')}>
                    {(a11y) => (
                      <input {...common('classe')} {...a11y} type="text" autoCapitalize="characters" autoComplete="off"
                        maxLength={40} placeholder="Ex. : MP1, PC2..." enterKeyHint="send" />
                    )}
                  </Field>

                  <div className="room">
                    <Field
                      id="chambre" label="Numéro de chambre (foyer)" required={!values.horsFoyer} icon={BedDouble}
                      hint={values.horsFoyer ? 'Non concerné : vous n’êtes pas logé(e) au foyer de l’IPEST.' : 'Ex. : B12, 104…'}
                      error={!values.horsFoyer && err('chambre')}
                    >
                      {(a11y) => (
                        <input {...common('chambre')} {...a11y} type="text" autoCapitalize="characters" autoComplete="off"
                          maxLength={12} placeholder={values.horsFoyer ? '—' : 'Votre chambre'} enterKeyHint="send"
                          disabled={submitting || values.horsFoyer} value={values.horsFoyer ? '' : values.chambre} />
                      )}
                    </Field>
                    <label className="check">
                      <input type="checkbox" name="horsFoyer" checked={values.horsFoyer} onChange={update('horsFoyer')} disabled={submitting} />
                      <span>Je ne suis pas logé(e) au foyer</span>
                    </label>
                  </div>
                </>
              ) : (
                /* Si Non-IPEST : Champ Établissement * uniquement */
                <Field id="classe" label="Établissement" required icon={GraduationCap}
                  hint="Indiquez le nom de votre établissement d’enseignement supérieur (ex. : INSAT, ENIT, FST, TBS...)." error={err('classe')}>
                  {(a11y) => (
                    <input {...common('classe')} {...a11y} type="text" autoCapitalize="characters" autoComplete="off"
                      maxLength={40} placeholder="Ex. : INSAT, ENIT, FST, TBS..." enterKeyHint="send" />
                  )}
                </Field>
              )}

              {/* Champ piège anti-robot, invisible pour les utilisateurs */}
              <div className="hp" aria-hidden="true">
                <label htmlFor="website">Ne pas remplir</label>
                <input id="website" name="website" type="text" tabIndex={-1} autoComplete="off" value={values.website} onChange={update('website')} />
              </div>

              {status === 'error' && serverError && (
                <div className="alert" role="alert">
                  <CircleAlert size={20} aria-hidden="true" />
                  <div>
                    <strong>L’inscription n’a pas été enregistrée.</strong>
                    <p>{serverError.message}</p>
                    {serverError.retryable && <p className="alert__retry">Vos réponses sont conservées : vous pouvez réessayer.</p>}
                  </div>
                </div>
              )}

              <button type="submit" className="btn btn--primary btn--large btn--block" disabled={submitting}>
                {submitting ? (
                  <><LoaderCircle className="spin" size={20} aria-hidden="true" /> Envoi en cours…</>
                ) : status === 'error' && serverError?.retryable ? (
                  <><RefreshCw size={18} aria-hidden="true" /> Réessayer l’envoi</>
                ) : (
                  <><Send size={18} aria-hidden="true" /> Valider mon inscription</>
                )}
              </button>
              <p className="sr-only" aria-live="polite">{submitting ? 'Envoi de votre inscription en cours.' : ''}</p>
            </form>
          )}
        </Reveal>
      </div>
    </section>
  );
}
