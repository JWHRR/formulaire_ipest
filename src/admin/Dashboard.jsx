import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowUpDown, BedDouble, CircleAlert, Dices, Disc, Download, ExternalLink, Feather, Filter, Hourglass, Inbox,
  LoaderCircle, LogOut, Music, Palette, Phone, Printer, RefreshCw, Search, Trash2, Trophy, Users, X,
} from 'lucide-react';
import { DEADLINE_ISO, EVENT, LOGO_SRC, SPORT_OPTIONS, parseSports } from '../config.js';
import { useCountdown } from '../lib/useCountdown.js';
import { api } from './api.js';
import {
  SORTS, SPORT_FILTERS, classKey, formatDateTime, formatTime, groupByClass, matchesSearch, sportText, toCsv, tunisDay,
} from './format.js';

const REFRESH_MS = 30000;

const SPORT_ICONS = {
  football: '⚽',
  'ping-pong': '🏓',
  'jeux-societe': '🎲',
  echecs: '♟️',
  musique: '🎵',
  arts: '🎨',
  badminton: '🏸',
};

export default function Dashboard({ onExpired, onLogout }) {
  const [rows, setRows] = useState(null); // null = premier chargement
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState(null);
  const [updatedAt, setUpdatedAt] = useState(null);
  const [category, setCategory] = useState('all'); // 'all' | 'football' | 'ping-pong' | 'echecs' | 'musique' | 'arts' | 'badminton'
  const [footballSubTab, setFootballSubTab] = useState('all'); // 'all' | 'teams' | 'indiv'
  const [jeuxSocieteSubTab, setJeuxSocieteSubTab] = useState('all'); // 'all' | 'chess' | 'scrabble'
  const [search, setSearch] = useState('');
  const [classFilter, setClassFilter] = useState('');
  const [sort, setSort] = useState('recent');
  const [toDelete, setToDelete] = useState(null);
  const [showClearModal, setShowClearModal] = useState(false);
  const [toast, setToast] = useState(null);
  const countdown = useCountdown(DEADLINE_ISO);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const data = await api.list();
      setRows(data.registrations.map((r, i) => ({ ...r, rank: i + 1 })));
      setUpdatedAt(new Date());
      setLoadError(null);
    } catch (err) {
      if (err.status === 401) return onExpired(err.message);
      setLoadError(err.message);
    } finally {
      setLoading(false);
    }
  }, [onExpired]);

  useEffect(() => {
    load();
    const tick = () => document.visibilityState === 'visible' && load();
    const id = setInterval(tick, REFRESH_MS);
    document.addEventListener('visibilitychange', tick);
    return () => {
      clearInterval(id);
      document.removeEventListener('visibilitychange', tick);
    };
  }, [load]);

  useEffect(() => {
    if (!toast) return undefined;
    const id = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(id);
  }, [toast]);

  const all = rows || [];
  const classes = useMemo(() => groupByClass(all), [all]);
  const today = tunisDay(new Date());
  const todayCount = all.filter((r) => tunisDay(r.createdAt) === today).length;
  const foyerCount = all.filter((r) => r.chambre).length;
  const sportCount = (k) => all.filter((r) => SPORT_FILTERS[k]?.test(r)).length;

  // Décompte football
  const footballAll = useMemo(() => all.filter((r) => parseSports(r.sport).includes('football')), [all]);
  const footballTeams = useMemo(() => footballAll.filter((r) => r.footballType === 'equipe'), [footballAll]);
  const footballIndiv = useMemo(() => footballAll.filter((r) => r.footballType === 'indiv'), [footballAll]);

  // Décompte jeux de société (Échecs vs Scrabble)
  const jeuxSocieteAll = useMemo(() => all.filter((r) => parseSports(r.sport).includes('jeux-societe') || parseSports(r.sport).includes('echecs')), [all]);
  const jeuxSocieteChess = useMemo(() => jeuxSocieteAll.filter((r) => r.jeuSociete === 'chess' || (!r.jeuSociete && parseSports(r.sport).includes('echecs'))), [jeuxSocieteAll]);
  const jeuxSocieteScrabble = useMemo(() => jeuxSocieteAll.filter((r) => r.jeuSociete === 'scrabble'), [jeuxSocieteAll]);

  // Filtrage selon catégorie active
  const categoryRows = useMemo(() => {
    if (category === 'all') return all;
    if (category === 'football') {
      if (footballSubTab === 'teams') return footballTeams;
      if (footballSubTab === 'indiv') return footballIndiv;
      return footballAll;
    }
    if (category === 'jeux-societe' || category === 'echecs') {
      if (jeuxSocieteSubTab === 'chess') return jeuxSocieteChess;
      if (jeuxSocieteSubTab === 'scrabble') return jeuxSocieteScrabble;
      return jeuxSocieteAll;
    }
    return all.filter((r) => parseSports(r.sport).includes(category));
  }, [all, category, footballSubTab, footballTeams, footballIndiv, footballAll, jeuxSocieteSubTab, jeuxSocieteChess, jeuxSocieteScrabble, jeuxSocieteAll]);

  // Filtrage par recherche, classe et tri
  const visible = useMemo(
    () =>
      categoryRows
        .filter((r) =>
          (!classFilter || classKey(r.classe) === classFilter)
          && matchesSearch(r, search))
        .sort(SORTS[sort].fn),
    [categoryRows, classFilter, search, sort],
  );

  const filtered = Boolean(
    search || classFilter || (category === 'football' && footballSubTab !== 'all') || ((category === 'jeux-societe' || category === 'echecs') && jeuxSocieteSubTab !== 'all'),
  );
  const activeClassLabel = classes.find((c) => c.key === classFilter)?.label;
  const activeSportObj = SPORT_OPTIONS.find((o) => o.value === category);

  const exportCsv = () => {
    const blob = new Blob([toCsv(visible)], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `inscrits-${category !== 'all' ? category : 'festival-2027'}-${today}${activeClassLabel ? `-${classKey(activeClassLabel)}` : ''}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const removed = (id) => {
    setRows((prev) => prev.filter((r) => r.id !== id).map((r, i) => ({ ...r, rank: i + 1 })));
    setToast('Inscription supprimée.');
  };

  const clearedAll = () => {
    setRows([]);
    setToast('Toutes les inscriptions ont été supprimées de la base.');
  };

  return (
    <>
      <header className="site-header admin-header">
        <div className="container site-header__inner">
          <a className="brand" href="/admin/">
            <img className="brand__logo" src={LOGO_SRC} alt="Logo IPEST" width="360" height="295" />
            <span className="brand__text">
              <strong>Espace organisateur</strong>
              <small>{EVENT.title}</small>
            </span>
          </a>
          <div className="admin-header__actions">
            <button
              type="button"
              className="btn btn--small btn--danger-outline"
              onClick={() => setShowClearModal(true)}
              title="Vider toute la base de données"
              disabled={all.length === 0}
            >
              <Trash2 size={16} aria-hidden="true" /> <span className="hide-xs">Vider la base</span>
            </button>
            <a className="btn btn--small btn--ghost hide-sm" href="/" target="_blank" rel="noopener">
              <ExternalLink size={16} aria-hidden="true" /> Voir le site
            </a>
            <button type="button" className="btn btn--small btn--ghost" onClick={onLogout}>
              <LogOut size={16} aria-hidden="true" /> <span className="hide-xs">Déconnexion</span>
            </button>
          </div>
        </div>
      </header>

      <main className="admin container">
        <div className="admin__head">
          <div>
            <h1 className="admin__title">Inscriptions au Festival — Édition 2027</h1>
            <p className="admin__sub">{EVENT.title} — {EVENT.dateLabel}</p>
          </div>
          <p className="admin__updated" aria-live="polite">
            {loading ? (
              <><LoaderCircle className="spin" size={14} aria-hidden="true" /> Actualisation…</>
            ) : updatedAt ? (
              <>Mis à jour à {formatTime(updatedAt)}</>
            ) : null}
          </p>
        </div>

        {loadError && (
          <div className="alert" role="alert">
            <CircleAlert size={20} aria-hidden="true" />
            <div>
              <strong>Impossible de charger les inscriptions.</strong>
              <p>{loadError}</p>
            </div>
            <button type="button" className="btn btn--small btn--ghost alert__action" onClick={load}>Réessayer</button>
          </div>
        )}

        {rows === null && !loadError ? (
          <div className="admin-loading admin-loading--inline" role="status">
            <LoaderCircle className="spin" size={26} aria-hidden="true" /> Chargement des inscriptions…
          </div>
        ) : rows !== null && (
          <>
            {/* Statistiques générales */}
            <section className="stats" aria-label="Chiffres clés">
              <Stat icon={Users} label="Total Inscrits" value={all.length} note={`dont ${todayCount} aujourd’hui`} />
              <Stat icon={Trophy} label="Football" value={sportCount('football')} note={`${footballTeams.length} équipes • ${footballIndiv.length} solos`} />
              <Stat icon={Disc} label="Tennis de table" value={sportCount('ping-pong')} />
              <Stat icon={Feather} label="Badminton" value={sportCount('badminton')} />
              <Stat icon={Dices} label="Jeux de société" value={sportCount('jeux-societe') + sportCount('echecs')} />
              <Stat icon={Music} label="Musique" value={sportCount('musique')} />
              <Stat icon={Palette} label="Arts & Dessin" value={sportCount('arts')} />
              <Stat icon={BedDouble} label="Au foyer" value={foyerCount} />
              <Stat
                icon={Hourglass}
                label={countdown.closed ? 'Compte à rebours' : 'Début du festival'}
                value={countdown.closed ? 'En cours' : countdown.days > 0 ? `${countdown.days} j ${countdown.hours} h` : `${countdown.hours} h ${countdown.minutes} min`}
                tone={countdown.closed ? 'muted' : undefined}
              />
            </section>

            {/* Répartition par classe */}
            {classes.length > 0 && (
              <section className="card panel" aria-labelledby="by-class-title">
                <div className="panel__head">
                  <h2 id="by-class-title">Répartition par classe</h2>
                  <p>Touchez une classe pour filtrer la liste.</p>
                </div>
                <ul className="bars">
                  {classes.map((c) => {
                    const pct = Math.round((c.count / all.length) * 100);
                    const active = classFilter === c.key;
                    return (
                      <li key={c.key}>
                        <button
                          type="button" className={`bar ${active ? 'bar--active' : ''}`} aria-pressed={active}
                          onClick={() => setClassFilter(active ? '' : c.key)}
                          title={`${c.label} : ${c.count} inscrit${c.count > 1 ? 's' : ''} (${pct} %)`}
                        >
                          <span className="bar__label">{c.label}</span>
                          <span className="bar__track" aria-hidden="true">
                            <span className="bar__fill" style={{ width: `${(c.count / classes[0].count) * 100}%` }} />
                          </span>
                          <span className="bar__value">
                            {c.count} <small>{pct} %</small>
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </section>
            )}

            {/* Navigation par Catégorie de Sport */}
            <section className="card panel" aria-labelledby="cat-nav-title">
              <div className="panel__head">
                <h2 id="cat-nav-title">Catégories par discipline</h2>
                <p>Consultez les inscrits séparés par sport et gérez les équipes de football.</p>
              </div>

              <nav className="sport-tabs" aria-label="Catégories par discipline">
                <button
                  type="button"
                  className={`sport-tab ${category === 'all' ? 'sport-tab--active' : ''}`}
                  onClick={() => { setCategory('all'); setFootballSubTab('all'); }}
                >
                  <span className="sport-tab__icon">🌟</span>
                  <span className="sport-tab__title">Toutes les disciplines</span>
                  <span className="sport-tab__count">{all.length}</span>
                </button>

                <button
                  type="button"
                  className={`sport-tab ${category === 'football' ? 'sport-tab--active' : ''}`}
                  onClick={() => setCategory('football')}
                >
                  <span className="sport-tab__icon">⚽</span>
                  <span className="sport-tab__title">Football</span>
                  <span className="sport-tab__badge-wrap">
                    <span className="sport-tab__count">{footballAll.length}</span>
                    {footballTeams.length > 0 && <span className="sport-tab__subcount">{footballTeams.length} éq.</span>}
                  </span>
                </button>

                {SPORT_OPTIONS.filter((o) => o.value !== 'football').map((o) => {
                  const isGame = o.value === 'jeux-societe';
                  return (
                    <button
                      key={o.value}
                      type="button"
                      className={`sport-tab ${category === o.value ? 'sport-tab--active' : ''}`}
                      onClick={() => { setCategory(o.value); if (isGame) setJeuxSocieteSubTab('all'); }}
                    >
                      <span className="sport-tab__icon">{SPORT_ICONS[o.value] || '🏅'}</span>
                      <span className="sport-tab__title">{o.label}</span>
                      <span className="sport-tab__badge-wrap">
                        <span className="sport-tab__count">{sportCount(o.value)}</span>
                        {isGame && jeuxSocieteAll.length > 0 && (
                          <span className="sport-tab__subcount">{jeuxSocieteChess.length} ♟ • {jeuxSocieteScrabble.length} 🔠</span>
                        )}
                      </span>
                    </button>
                  );
                })}
              </nav>

              {/* En-tête informatif de la catégorie active */}
              {category === 'football' ? (
                <div className="cat-header">
                  <div className="cat-header__info">
                    <span className="cat-header__icon" aria-hidden="true">⚽</span>
                    <div>
                      <h3 className="cat-header__title">Tournoi de Football (دورة كرة القدم)</h3>
                      <p className="cat-header__sub">Compétition en équipes de 5 à 8 joueurs</p>
                    </div>
                  </div>
                  <div className="cat-header__badges">
                    <span className="cat-badge cat-badge--teams">🏆 {footballTeams.length} équipe{footballTeams.length > 1 ? 's' : ''} formée{footballTeams.length > 1 ? 's' : ''}</span>
                    <span className="cat-badge cat-badge--indiv">👤 {footballIndiv.length} en individuel (en attente)</span>
                    <span className="cat-badge">👥 {footballAll.length} participants total</span>
                  </div>
                </div>
              ) : (category === 'jeux-societe' || category === 'echecs') ? (
                <div className="cat-header">
                  <div className="cat-header__info">
                    <span className="cat-header__icon" aria-hidden="true">🎲</span>
                    <div>
                      <h3 className="cat-header__title">Jeux de société (ألعاب فكرية ولَوحية)</h3>
                      <p className="cat-header__sub">Tournois d’Échecs et de Scrabble</p>
                    </div>
                  </div>
                  <div className="cat-header__badges">
                    <span className="cat-badge">♟️ {jeuxSocieteChess.length} aux Échecs</span>
                    <span className="cat-badge">🔠 {jeuxSocieteScrabble.length} au Scrabble</span>
                    <span className="cat-badge">👥 {jeuxSocieteAll.length} participants total</span>
                  </div>
                </div>
              ) : activeSportObj ? (
                <div className="cat-header">
                  <div className="cat-header__info">
                    <span className="cat-header__icon" aria-hidden="true">{SPORT_ICONS[category] || '🏅'}</span>
                    <div>
                      <h3 className="cat-header__title">{activeSportObj.label} ({activeSportObj.arabic})</h3>
                      <p className="cat-header__sub">Liste des étudiants inscrits à cette discipline</p>
                    </div>
                  </div>
                  <div className="cat-header__badges">
                    <span className="cat-badge">👥 {visible.length} participant{visible.length > 1 ? 's' : ''}</span>
                  </div>
                </div>
              ) : null}

              {/* Sous-onglets Football pour séparer Équipes et Individuels */}
              {category === 'football' && (
                <div className="football-sub-nav" role="tablist" aria-label="Filtre football">
                  <button
                    type="button"
                    className={`football-sub-btn ${footballSubTab === 'all' ? 'football-sub-btn--active' : ''}`}
                    onClick={() => setFootballSubTab('all')}
                  >
                    Tout afficher ({footballAll.length})
                  </button>
                  <button
                    type="button"
                    className={`football-sub-btn ${footballSubTab === 'teams' ? 'football-sub-btn--active' : ''}`}
                    onClick={() => setFootballSubTab('teams')}
                  >
                    🏆 Équipes formées ({footballTeams.length})
                  </button>
                  <button
                    type="button"
                    className={`football-sub-btn ${footballSubTab === 'indiv' ? 'football-sub-btn--active' : ''}`}
                    onClick={() => setFootballSubTab('indiv')}
                  >
                    👤 Inscriptions individuelles ({footballIndiv.length})
                  </button>
                </div>
              )}

              {/* Sous-onglets Jeux de société pour séparer Échecs et Scrabble */}
              {(category === 'jeux-societe' || category === 'echecs') && (
                <div className="football-sub-nav" role="tablist" aria-label="Filtre jeux de société">
                  <button
                    type="button"
                    className={`football-sub-btn ${jeuxSocieteSubTab === 'all' ? 'football-sub-btn--active' : ''}`}
                    onClick={() => setJeuxSocieteSubTab('all')}
                  >
                    Tout afficher ({jeuxSocieteAll.length})
                  </button>
                  <button
                    type="button"
                    className={`football-sub-btn ${jeuxSocieteSubTab === 'chess' ? 'football-sub-btn--active' : ''}`}
                    onClick={() => setJeuxSocieteSubTab('chess')}
                  >
                    ♟️ Tournoi d’Échecs ({jeuxSocieteChess.length})
                  </button>
                  <button
                    type="button"
                    className={`football-sub-btn ${jeuxSocieteSubTab === 'scrabble' ? 'football-sub-btn--active' : ''}`}
                    onClick={() => setJeuxSocieteSubTab('scrabble')}
                  >
                    🔠 Tournoi de Scrabble ({jeuxSocieteScrabble.length})
                  </button>
                </div>
              )}

              {/* Barre d'outils de recherche, filtres et export */}
              <div className="toolbar">
                <label className="toolbar__search">
                  <Search size={18} aria-hidden="true" />
                  <span className="sr-only">Rechercher</span>
                  <input
                    type="search" placeholder="Nom, téléphone, classe, équipe…" value={search}
                    onChange={(e) => setSearch(e.target.value)} enterKeyHint="search"
                  />
                </label>
                <label className="toolbar__select">
                  <Filter size={16} aria-hidden="true" />
                  <span className="sr-only">Filtrer par classe</span>
                  <select value={classFilter} onChange={(e) => setClassFilter(e.target.value)}>
                    <option value="">Toutes les classes</option>
                    {classes.map((c) => <option key={c.key} value={c.key}>{c.label} ({c.count})</option>)}
                  </select>
                </label>
                <label className="toolbar__select">
                  <ArrowUpDown size={16} aria-hidden="true" />
                  <span className="sr-only">Trier</span>
                  <select value={sort} onChange={(e) => setSort(e.target.value)}>
                    {Object.entries(SORTS).map(([k, s]) => <option key={k} value={k}>{s.label}</option>)}
                  </select>
                </label>
                <div className="toolbar__actions">
                  <button type="button" className="btn btn--small btn--ghost" onClick={load} disabled={loading}>
                    <RefreshCw size={16} className={loading ? 'spin' : ''} aria-hidden="true" /> Actualiser
                  </button>
                  <button type="button" className="btn btn--small btn--ghost" onClick={exportCsv} disabled={!visible.length}>
                    <Download size={16} aria-hidden="true" /> Excel
                  </button>
                  <button type="button" className="btn btn--small btn--ghost" onClick={() => window.print()} disabled={!visible.length}>
                    <Printer size={16} aria-hidden="true" /> Imprimer
                  </button>
                </div>
              </div>

              {filtered && (
                <div className="active-filters">
                  {activeClassLabel && (
                    <button type="button" className="tag" onClick={() => setClassFilter('')}>
                      Classe : {activeClassLabel} <X size={14} aria-label="Retirer le filtre" />
                    </button>
                  )}
                  {category === 'football' && footballSubTab !== 'all' && (
                    <button type="button" className="tag" onClick={() => setFootballSubTab('all')}>
                      Affichage : {footballSubTab === 'teams' ? 'Équipes' : 'Individuels'} <X size={14} aria-label="Retirer le filtre" />
                    </button>
                  )}
                  {(category === 'jeux-societe' || category === 'echecs') && jeuxSocieteSubTab !== 'all' && (
                    <button type="button" className="tag" onClick={() => setJeuxSocieteSubTab('all')}>
                      Tournoi : {jeuxSocieteSubTab === 'chess' ? '♟️ Échecs' : '🔠 Scrabble'} <X size={14} aria-label="Retirer le filtre" />
                    </button>
                  )}
                  {search && (
                    <button type="button" className="tag" onClick={() => setSearch('')}>
                      « {search} » <X size={14} aria-label="Effacer la recherche" />
                    </button>
                  )}
                </div>
              )}

              {/* AFFICHAGE SPÉCIFIQUE : Équipes de Football en cartes dédiées */}
              {category === 'football' && (footballSubTab === 'teams' || (footballSubTab === 'all' && !search && !classFilter)) && footballTeams.length > 0 && (
                <div className="football-teams-section">
                  <h3 className="section__subtitle" style={{ margin: '16px 0 8px', fontSize: '1.1rem', color: 'var(--navy-900)' }}>
                    🏆 Liste des Équipes de Football ({footballTeams.length})
                  </h3>
                  <div className="teams-grid">
                    {footballTeams.map((team) => {
                      const membersList = team.equipeMembres ? team.equipeMembres.split(',').map((s) => s.trim()).filter(Boolean) : [];
                      const totalPlayers = membersList.length + 1;
                      return (
                        <article className="team-admin-card" key={team.id}>
                          <div className="team-admin-card__head">
                            <div className="team-admin-card__title-box">
                              <h4 className="team-admin-card__name">⚽ {team.equipeNom || 'Équipe sans nom'}</h4>
                              <span className="team-admin-card__count-badge">{totalPlayers} joueurs ({membersList.length >= 4 && totalPlayers <= 8 ? 'Complet' : `${totalPlayers}/8`})</span>
                            </div>
                            <button
                              type="button"
                              className="icon-btn"
                              onClick={() => setToDelete(team)}
                              title={`Supprimer l’équipe ${team.equipeNom}`}
                              aria-label={`Supprimer l’équipe ${team.equipeNom}`}
                            >
                              <Trash2 size={18} aria-hidden="true" />
                            </button>
                          </div>

                          <div className="team-captain-info">
                            <div className="team-captain-info__head">
                              <span className="team-captain-tag">Capitaine (déclarant)</span>
                              <a className="phone" href={`tel:${team.telephone.replace(/\s/g, '')}`}>{team.telephone}</a>
                            </div>
                            <span className="team-captain-name">{team.prenom} {team.nom}</span>
                            <div className="team-captain-details">
                              <span className="class-tag">{team.classe}</span>
                              {team.chambre ? <span className="room-tag"><BedDouble size={12} aria-hidden="true" /> {team.chambre}</span> : <span className="muted">Hors foyer</span>}
                            </div>
                          </div>

                          <div className="team-roster-box">
                            <span className="team-roster-box__title">Composition de l’équipe ({totalPlayers} joueurs) :</span>
                            <div className="team-roster-pills">
                              <span className="roster-pill roster-pill--captain" style={{ background: 'var(--gold-100)', borderColor: '#f6dc9a', fontWeight: '700' }}>
                                <span className="roster-pill__num">1</span> {team.prenom} {team.nom} (Capitaine)
                              </span>
                              {membersList.map((m, idx) => (
                                <span className="roster-pill" key={idx}>
                                  <span className="roster-pill__num">{idx + 2}</span> {m}
                                </span>
                              ))}
                            </div>
                          </div>

                          <div className="team-admin-card__foot">
                            <span>Inscrit le {formatDateTime(team.createdAt)}</span>
                            <a className="btn btn--small btn--ghost" href={`tel:${team.telephone.replace(/\s/g, '')}`}>
                              <Phone size={14} aria-hidden="true" /> Appeler
                            </a>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* TABLEAU / LISTE DES INSCRITS */}
              {visible.length === 0 ? (
                <div className="empty">
                  <Inbox size={34} aria-hidden="true" />
                  <p>{all.length === 0 ? 'Aucune inscription pour le moment.' : 'Aucun inscrit ne correspond à votre filtre.'}</p>
                  {filtered && (
                    <button type="button" className="btn btn--small btn--ghost" onClick={() => { setSearch(''); setClassFilter(''); setFootballSubTab('all'); }}>
                      Réinitialiser les filtres
                    </button>
                  )}
                </div>
              ) : (
                <>
                  {category === 'football' && footballSubTab === 'teams' ? null : (
                    <>
                      {category === 'football' && (
                        <h3 className="section__subtitle" style={{ margin: '20px 0 10px', fontSize: '1.1rem', color: 'var(--navy-900)' }}>
                          {footballSubTab === 'indiv' ? `👤 Joueurs de Football en Individuel (${visible.length})` : `📋 Vue globale du Football (${visible.length})`}
                        </h3>
                      )}

                      <div className="table-wrap">
                        <table className="table">
                          <thead>
                            <tr>
                              <th scope="col">N°</th>
                              <th scope="col">Nom</th>
                              <th scope="col">Prénom</th>
                              <th scope="col">Téléphone</th>
                              <th scope="col">Classe / Établissement</th>
                              <th scope="col">Chambre</th>
                              {category === 'all' && <th scope="col">Discipline(s)</th>}
                              <th scope="col">{(category === 'jeux-societe' || category === 'echecs') ? 'Tournoi (Échecs / Scrabble)' : 'Football / Équipe'}</th>
                              <th scope="col">Inscription</th>
                              <th scope="col"><span className="sr-only">Actions</span></th>
                            </tr>
                          </thead>
                          <tbody>
                            {visible.map((r, i) => (
                              <tr key={r.id}>
                                <td className="num">{i + 1}</td>
                                <td className="strong">{r.nom}</td>
                                <td>{r.prenom}</td>
                                <td><a className="phone" href={`tel:${r.telephone.replace(/\s/g, '')}`}>{r.telephone}</a></td>
                                <td>
                                  <span className={`class-tag ${r.isIpest === false ? 'class-tag--external' : ''}`}>
                                    {r.classe}
                                    {r.isIpest === false && <small style={{ marginLeft: 4, opacity: 0.8 }}>(Ext.)</small>}
                                  </span>
                                </td>
                                <td>
                                  {r.isIpest === false ? (
                                    <span className="muted">Non IPEST</span>
                                  ) : r.chambre ? (
                                    <span className="room-tag">{r.chambre}</span>
                                  ) : (
                                    <span className="muted">Hors foyer</span>
                                  )}
                                </td>
                                {category === 'all' && <td><SportTag sport={r.sport} jeuSociete={r.jeuSociete} /></td>}
                                <td>
                                  {(category === 'jeux-societe' || category === 'echecs') ? (
                                    <span className="badge-game" style={{ fontWeight: 600, color: 'var(--navy-900)' }}>
                                      {r.jeuSociete === 'scrabble' ? '🔠 Scrabble' : '♟️ Échecs'}
                                    </span>
                                  ) : parseSports(r.sport).includes('football') ? (
                                    r.footballType === 'equipe' ? (
                                      <div className="team-cell">
                                        <strong className="team-cell__name">⚽ {r.equipeNom || 'Équipe'}</strong>
                                        {r.equipeMembres && (
                                          <small className="team-cell__members" title={r.equipeMembres}>
                                            Membres : {r.equipeMembres}
                                          </small>
                                        )}
                                      </div>
                                    ) : (
                                      <span className="badge-indiv">👤 Solo (sans équipe)</span>
                                    )
                                  ) : (
                                    <span className="muted">—</span>
                                  )}
                                </td>
                                <td className="muted">{formatDateTime(r.createdAt)}</td>
                                <td className="actions">
                                  <button type="button" className="icon-btn" onClick={() => setToDelete(r)} aria-label={`Supprimer l’inscription de ${r.prenom} ${r.nom}`}>
                                    <Trash2 size={17} aria-hidden="true" />
                                  </button>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>

                      <ul className="cards">
                        {visible.map((r, i) => (
                          <li className="reg-card" key={r.id}>
                            <div className="reg-card__top">
                              <span className="reg-card__rank">#{i + 1}</span>
                              <div className="reg-card__name">
                                <strong>{r.nom}</strong> {r.prenom}
                              </div>
                              <button type="button" className="icon-btn" onClick={() => setToDelete(r)} aria-label={`Supprimer l’inscription de ${r.prenom} ${r.nom}`}>
                                <Trash2 size={18} aria-hidden="true" />
                              </button>
                            </div>
                            <div className="reg-card__meta">
                              <span className={`class-tag ${r.isIpest === false ? 'class-tag--external' : ''}`}>
                                {r.classe}
                                {r.isIpest === false && <small style={{ marginLeft: 4 }}>(Ext.)</small>}
                              </span>
                              {r.isIpest === false ? (
                                <span className="muted">Non IPEST</span>
                              ) : r.chambre ? (
                                <span className="room-tag"><BedDouble size={13} aria-hidden="true" /> {r.chambre}</span>
                              ) : (
                                <span className="muted">Hors foyer</span>
                              )}
                              {category === 'all' && <SportTag sport={r.sport} jeuSociete={r.jeuSociete} />}
                              {(parseSports(r.sport).includes('jeux-societe') || parseSports(r.sport).includes('echecs')) && (
                                <span className="reg-card__game" style={{ fontWeight: 600, color: 'var(--navy-900)' }}>
                                  {r.jeuSociete === 'scrabble' ? '🔠 Scrabble' : '♟️ Échecs'}
                                </span>
                              )}
                              {parseSports(r.sport).includes('football') && (
                                <span className="reg-card__football">
                                  {r.footballType === 'equipe' ? `⚽ Équipe : ${r.equipeNom || ''}` : '⚽ Solo (sans équipe)'}
                                </span>
                              )}
                              <span className="muted">{formatDateTime(r.createdAt)}</span>
                            </div>
                            {r.footballType === 'equipe' && r.equipeMembres && (
                              <p className="reg-card__teammates">
                                <strong>Membres :</strong> {r.equipeMembres}
                              </p>
                            )}
                            <a className="reg-card__call" href={`tel:${r.telephone.replace(/\s/g, '')}`}>
                              <Phone size={16} aria-hidden="true" /> {r.telephone}
                            </a>
                          </li>
                        ))}
                      </ul>
                    </>
                  )}
                </>
              )}
            </section>
          </>
        )}
      </main>

      <PrintSheet rows={[...visible].sort(SORTS.nom.fn)} classLabel={activeClassLabel} sportLabel={activeSportObj?.label} />
      <ConfirmDelete row={toDelete} onClose={() => setToDelete(null)} onDeleted={removed} onExpired={onExpired} />
      <ConfirmClearAll
        open={showClearModal}
        count={all.length}
        onClose={() => setShowClearModal(false)}
        onCleared={clearedAll}
        onExpired={onExpired}
      />
      {toast && <div className="toast" role="status">{toast}</div>}
    </>
  );
}

function Stat({ icon: Icon, label, value, tone, note }) {
  return (
    <div className={`stat card ${tone ? `stat--${tone}` : ''}`}>
      <span className="stat__icon" aria-hidden="true"><Icon size={18} /></span>
      <span className="stat__label">{label}</span>
      <span className="stat__value">{value}</span>
      {note && <span className="stat__note">{note}</span>}
    </div>
  );
}

function SportTag({ sport, jeuSociete }) {
  const sports = parseSports(sport);
  if (!sports.length) return <span className="muted">Non précisé</span>;
  return (
    <span className="sport-tags">
      {sports.map((s) => {
        const isGame = s === 'jeux-societe' || s === 'echecs';
        const sub = isGame && jeuSociete ? (jeuSociete === 'chess' || jeuSociete === 'Échecs' ? '♟️ Échecs' : '🔠 Scrabble') : null;
        const label = SPORT_OPTIONS.find((o) => o.value === s)?.label || (s === 'echecs' ? 'Jeux de société' : s);
        return (
          <span key={s} className={`sport-tag sport-tag--${s}`}>
            {isGame && sub ? sub : label}
          </span>
        );
      })}
    </span>
  );
}

function ConfirmDelete({ row, onClose, onDeleted, onExpired }) {
  const ref = useRef(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (row && !dialog.open) {
      setError(null);
      dialog.showModal();
    } else if (!row && dialog.open) {
      dialog.close();
    }
  }, [row]);

  const confirm = async () => {
    setBusy(true);
    setError(null);
    try {
      await api.remove(row.id);
      onDeleted(row.id);
      onClose();
    } catch (err) {
      if (err.status === 401) {
        onClose();
        return onExpired(err.message);
      }
      if (err.status === 404) {
        onDeleted(row.id);
        return onClose();
      }
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <dialog ref={ref} className="dialog" onClose={onClose} onCancel={(e) => busy && e.preventDefault()} aria-labelledby="dialog-title">
      {row && (
        <div className="dialog__body">
          <span className="dialog__icon" aria-hidden="true"><Trash2 size={24} /></span>
          <h2 id="dialog-title">Supprimer cette inscription ?</h2>
          <p>
            <strong>{row.prenom} {row.nom}</strong> — {row.classe}
            <br />
            {row.telephone}
            {row.footballType === 'equipe' && (
              <>
                <br />
                <strong style={{ color: 'var(--navy-800)' }}>Équipe : {row.equipeNom}</strong>
              </>
            )}
          </p>
          <p className="muted">Cette action est définitive.</p>
          {error && <p className="field__error" role="alert"><CircleAlert size={15} aria-hidden="true" /> {error}</p>}
          <div className="dialog__actions">
            <button type="button" className="btn btn--ghost" onClick={onClose} disabled={busy} autoFocus>Annuler</button>
            <button type="button" className="btn btn--danger" onClick={confirm} disabled={busy}>
              {busy ? <LoaderCircle className="spin" size={18} aria-hidden="true" /> : <Trash2 size={18} aria-hidden="true" />} Supprimer
            </button>
          </div>
        </div>
      )}
    </dialog>
  );
}

function ConfirmClearAll({ open, count, onClose, onCleared, onExpired }) {
  const ref = useRef(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      setError(null);
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  const confirm = async () => {
    setBusy(true);
    setError(null);
    try {
      await api.clearAll();
      onCleared();
      onClose();
    } catch (err) {
      if (err.status === 401) {
        onClose();
        return onExpired(err.message);
      }
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <dialog ref={ref} className="dialog" onClose={onClose} onCancel={(e) => busy && e.preventDefault()} aria-labelledby="clear-dialog-title">
      {open && (
        <div className="dialog__body">
          <span className="dialog__icon" aria-hidden="true"><Trash2 size={24} /></span>
          <h2 id="clear-dialog-title">Vider la base de données ?</h2>
          <p>
            Vous êtes sur le point de supprimer <strong>l’intégralité des {count} inscriptions</strong> (participants et équipes).
          </p>
          <div className="field__error-notice">
            ⚠️ <strong>Attention :</strong> Cette action est irréversible. Toutes les équipes et inscriptions seront définitivement effacées.
          </div>
          {error && <p className="field__error" role="alert"><CircleAlert size={15} aria-hidden="true" /> {error}</p>}
          <div className="dialog__actions">
            <button type="button" className="btn btn--ghost" onClick={onClose} disabled={busy} autoFocus>Annuler</button>
            <button type="button" className="btn btn--danger" onClick={confirm} disabled={busy}>
              {busy ? <LoaderCircle className="spin" size={18} aria-hidden="true" /> : <Trash2 size={18} aria-hidden="true" />} Tout supprimer
            </button>
          </div>
        </div>
      )}
    </dialog>
  );
}

/** Version imprimable : liste d'appel avec colonne « Présent ». */
function PrintSheet({ rows, classLabel, sportLabel }) {
  return (
    <section className="print-sheet" aria-hidden="true">
      <h1>{EVENT.title} — {EVENT.dateLabel}</h1>
      <p>
        {EVENT.organizer} · Liste des inscrits{sportLabel ? ` — ${sportLabel}` : ''}{classLabel ? ` — Classe ${classLabel}` : ''} · {rows.length} participant
        {rows.length > 1 ? 's' : ''} · Imprimé le {formatDateTime(new Date().toISOString())}
      </p>
      <table>
        <thead>
          <tr><th>N°</th><th>Nom</th><th>Prénom</th><th>Téléphone</th><th>Classe</th><th>Chambre</th><th>Discipline(s)</th><th>Football</th><th>Présent</th></tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={r.id}>
              <td>{i + 1}</td>
              <td>{r.nom}</td>
              <td>{r.prenom}</td>
              <td>{r.telephone}</td>
              <td>{r.classe}</td>
              <td>{r.chambre || '—'}</td>
              <td>{sportText(r)}</td>
              <td>
                {r.footballType === 'equipe'
                  ? `Équipe ${r.equipeNom || ''} (${r.equipeMembres || ''})`
                  : r.footballType === 'indiv'
                    ? 'Individuel'
                    : '—'}
              </td>
              <td className="box">☐</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
