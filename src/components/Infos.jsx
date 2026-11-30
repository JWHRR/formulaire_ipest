import { Award, CalendarDays, ClipboardCheck, KeyRound, MapPin, Phone, Trophy, Users } from 'lucide-react';
import { DEADLINE_LABEL, EVENT, PERKS, POSTER_SRC } from '../config.js';
import Reveal from './Reveal.jsx';

const PERK_ICONS = { trophy: Trophy, users: Users, key: KeyRound, award: Award };

const FACTS = [
  { icon: CalendarDays, label: 'Dates du festival', value: EVENT.dateLabel, detail: EVENT.datesArabic },
  { icon: MapPin, label: 'Lieu de l’événement', value: EVENT.venue, detail: 'Ouvert à l’IPEST et aux institutions voisines' },
  { icon: Award, label: 'Récompenses aux lauréats', value: EVENT.equipment, detail: 'Certificats officiels, trophées et médailles' },
  { icon: Phone, label: 'Contacts & Renseignements', value: EVENT.contacts, detail: 'Direction de l’IPEST ou service du foyer' },
];

export default function Infos() {
  return (
    <>
      <div className="ribbon" aria-hidden="true">
        <span>Football • Tennis de table • Jeux de société • Musique • Arts & Dessin • Badminton</span>
      </div>

      <section className="section infos" id="infos" aria-labelledby="infos-title">
        <div className="container">
          <Reveal className="section__head">
            <p className="eyebrow">L’essentiel</p>
            <h2 id="infos-title" className="section__title">Tout savoir sur le Festival — Édition 2027</h2>
            <p className="section__lead">
              L’Institut Préparatoire aux Études Scientifiques et Techniques (IPEST) organise l’édition 2027
              du grand Festival Culturel et Sportif (المهرجان الثقافي والرياضي). Au programme : tournois sportifs,
              compétitions culturelles et artistiques, avec remise de prix et médailles aux vainqueurs !
            </p>
          </Reveal>

          <div className="infos__grid">
            <div className="facts">
              {FACTS.map(({ icon: Icon, label, value, detail }, i) => (
                <Reveal as="article" className="card fact" key={label} delay={i * 70}>
                  <span className="fact__icon" aria-hidden="true"><Icon size={22} /></span>
                  <h3 className="fact__label">{label}</h3>
                  <p className="fact__value">{value}</p>
                  {detail && <p className="fact__detail">{detail}</p>}
                </Reveal>
              ))}
            </div>

            <Reveal as="figure" className="poster" delay={120}>
              <a href={POSTER_SRC} target="_blank" rel="noopener" className="poster__link">
                <img
                  src={POSTER_SRC} width="900" height="1272" loading="lazy" decoding="async"
                  alt={`Affiche officielle : ${EVENT.title}, ${EVENT.dateLabel}, ${EVENT.venue}`}
                />
              </a>
              <figcaption>Affiche officielle de l’événement — touchez pour agrandir</figcaption>
            </Reveal>
          </div>

          <Reveal as="ul" className="perks" aria-label="Points clés">
            {PERKS.map(({ icon, label, detail }) => {
              const Icon = PERK_ICONS[icon] || Trophy;
              return (
                <li className="perk" key={label}>
                  <span className="perk__icon" aria-hidden="true"><Icon size={24} /></span>
                  <span className="perk__label">{label}</span>
                  {detail && <span className="perk__detail">{detail}</span>}
                </li>
              );
            })}
          </Reveal>
        </div>
      </section>
    </>
  );
}
