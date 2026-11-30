import { ArrowDown, CalendarDays, ClipboardCheck, MapPin, Trophy } from 'lucide-react';
import { EVENT } from '../config.js';
import Countdown from './Countdown.jsx';
import { BoardGamesArt, Court, MusicNotes, Paddle, PaletteArt, Shuttlecock, SoccerBall } from './SportArt.jsx';

export function scrollToForm(e) {
  e?.preventDefault();
  const target = document.getElementById('inscription');
  if (!target) return;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  target.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
  history.replaceState(null, '', '#inscription');
  // place le focus sur le premier champ pour la navigation clavier
  setTimeout(() => document.querySelector('input[name="sport"]')?.focus({ preventScroll: true }), reduce ? 0 : 650);
}

export default function Hero({ countdown }) {
  return (
    <section className="hero" id="top" aria-labelledby="hero-title">
      <Court className="hero__court" />
      <span className="hero__glow" aria-hidden="true" />

      <div className="container hero__grid">
        <div className="hero__content">
          <p className="hero__audience">
            <ClipboardCheck size={18} aria-hidden="true" /> Inscription aux compétitions • دورة 2027
          </p>

          <h1 id="hero-title" className="hero__title">
            <span className="hero__kicker" dir="rtl">{EVENT.kicker}</span>
            <span className="hero__sport">FESTIVAL</span>
            <span className="hero__sport hero__sport--alt">SPORTIF & CULTUREL</span>
          </h1>

          <p className="slash-banner"><span>{EVENT.slogan}</span></p>

          <ul className="hero__meta" aria-label="Informations pratiques">
            <li><CalendarDays size={18} aria-hidden="true" /> {EVENT.dateLabel}</li>
            <li><Trophy size={18} aria-hidden="true" /> {EVENT.timeLabel}</li>
            <li><MapPin size={18} aria-hidden="true" /> {EVENT.venue}</li>
          </ul>

          <div className="hero__actions">
            <a className="btn btn--primary btn--large" href="#inscription" onClick={scrollToForm}>
              Je m’inscris <ArrowDown size={18} aria-hidden="true" />
            </a>
            <a className="btn btn--outline btn--large" href="#infos">Découvrir l’affiche & infos</a>
          </div>

          <div className="hero__countdown">
            <Countdown countdown={countdown} />
          </div>
        </div>

        <div className="hero__art" aria-hidden="true">
          <span className="hero__ring" />
          <SoccerBall className="hero__soccer" />
          <Paddle className="hero__racket" />
          <Shuttlecock className="hero__shuttle" />
          <BoardGamesArt className="hero__boardgame" />
          <MusicNotes className="hero__music" />
          <PaletteArt className="hero__palette" />
        </div>
      </div>
    </section>
  );
}
