// Illustrations vectorielles pour les disciplines du festival et le décor.
import { useId } from 'react';

/** Ballon de football stylisé */
export function SoccerBall({ className, ...rest }) {
  const uid = useId().replace(/:/g, '');
  const id = (n) => `${n}-${uid}`;
  return (
    <svg className={className} viewBox="0 0 100 100" aria-hidden="true" focusable="false" {...rest}>
      <defs>
        <radialGradient id={id('sb-grad')} cx="0.35" cy="0.3" r="0.75">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="70%" stopColor="#e2e8f0" />
          <stop offset="100%" stopColor="#94a3b8" />
        </radialGradient>
        <linearGradient id={id('sb-patch')} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#1e293b" />
          <stop offset="100%" stopColor="#090d16" />
        </linearGradient>
      </defs>
      {/* Cercle principal */}
      <circle cx="50" cy="50" r="46" fill={`url(#${id('sb-grad')})`} stroke="#0f172a" strokeWidth="2.5" />
      {/* Pentagone central */}
      <polygon points="50,33 64,43 59,59 41,59 36,43" fill={`url(#${id('sb-patch')})`} stroke="#0f172a" strokeWidth="2" />
      {/* Coutures vers les bords et patchs périphériques */}
      {/* Haut */}
      <line x1="50" y1="33" x2="50" y2="12" stroke="#0f172a" strokeWidth="2.5" strokeLinecap="round" />
      <polygon points="41,4 59,4 50,12" fill={`url(#${id('sb-patch')})`} stroke="#0f172a" strokeWidth="2" />
      {/* Haut Droite */}
      <line x1="64" y1="43" x2="82" y2="34" stroke="#0f172a" strokeWidth="2.5" strokeLinecap="round" />
      <polygon points="82,34 94,44 88,22" fill={`url(#${id('sb-patch')})`} stroke="#0f172a" strokeWidth="2" />
      {/* Bas Droite */}
      <line x1="59" y1="59" x2="74" y2="76" stroke="#0f172a" strokeWidth="2.5" strokeLinecap="round" />
      <polygon points="74,76 89,70 78,90" fill={`url(#${id('sb-patch')})`} stroke="#0f172a" strokeWidth="2" />
      {/* Bas Gauche */}
      <line x1="41" y1="59" x2="26" y2="76" stroke="#0f172a" strokeWidth="2.5" strokeLinecap="round" />
      <polygon points="26,76 11,70 22,90" fill={`url(#${id('sb-patch')})`} stroke="#0f172a" strokeWidth="2" />
      {/* Haut Gauche */}
      <line x1="36" y1="43" x2="18" y2="34" stroke="#0f172a" strokeWidth="2.5" strokeLinecap="round" />
      <polygon points="18,34 6,44 12,22" fill={`url(#${id('sb-patch')})`} stroke="#0f172a" strokeWidth="2" />
      {/* Reflet brillant */}
      <ellipse cx="38" cy="24" rx="14" ry="7" fill="#ffffff" opacity="0.6" transform="rotate(-30 38 24)" />
    </svg>
  );
}

/** Pièce d'échecs (Cavalier / Knight) */
export function ChessKnight({ className, ...rest }) {
  const uid = useId().replace(/:/g, '');
  const id = (n) => `${n}-${uid}`;
  return (
    <svg className={className} viewBox="0 0 100 100" aria-hidden="true" focusable="false" {...rest}>
      <defs>
        <linearGradient id={id('ck-grad')} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#f59e0b" />
          <stop offset="100%" stopColor="#b45309" />
        </linearGradient>
      </defs>
      {/* Socle */}
      <rect x="24" y="82" width="52" height="10" rx="3" fill={`url(#${id('ck-grad')})`} stroke="#78350f" strokeWidth="2" />
      <rect x="30" y="75" width="40" height="7" rx="2" fill={`url(#${id('ck-grad')})`} stroke="#78350f" strokeWidth="1.5" />
      {/* Corps du chevalier */}
      <path
        d="M34,75 C34,65 30,58 35,45 C37,40 34,34 31,30 C28,26 30,22 36,22 C37,17 42,12 48,11 C55,10 63,16 66,22 C73,20 78,25 74,32 C70,39 74,52 72,62 C70,68 67,73 66,75 Z"
        fill={`url(#${id('ck-grad')})`}
        stroke="#78350f"
        strokeWidth="2.5"
      />
      {/* Oeil & crinière */}
      <circle cx="61" cy="26" r="3" fill="#ffffff" />
      <circle cx="62" cy="26" r="1.5" fill="#78350f" />
      <path d="M48,18 C46,24 45,32 40,36" stroke="#78350f" strokeWidth="2" strokeLinecap="round" fill="none" />
      <path d="M54,20 C53,28 50,38 43,44" stroke="#78350f" strokeWidth="2" strokeLinecap="round" fill="none" />
      <path d="M59,28 C57,36 53,46 45,52" stroke="#78350f" strokeWidth="2" strokeLinecap="round" fill="none" />
      {/* Museau */}
      <path d="M68,34 Q76,36 73,42 Q66,42 62,38" fill="#b45309" stroke="#78350f" strokeWidth="1.5" />
    </svg>
  );
}

/** Tuile Scrabble avec lettre et score */
export function ScrabbleArt({ className, ...rest }) {
  const uid = useId().replace(/:/g, '');
  const id = (n) => `${n}-${uid}`;
  return (
    <svg className={className} viewBox="0 0 100 100" aria-hidden="true" focusable="false" {...rest}>
      <defs>
        {/* Dégradé bois chaleureux avec relief */}
        <linearGradient id={id('wood-top')} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#fffbeb" />
          <stop offset="35%" stopColor="#fde68a" />
          <stop offset="100%" stopColor="#f59e0b" />
        </linearGradient>
        <linearGradient id={id('wood-back')} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#fef3c7" />
          <stop offset="100%" stopColor="#d97706" />
        </linearGradient>
        <filter id={id('shadow')} x="-10%" y="-10%" width="130%" height="130%">
          <feDropShadow dx="2" dy="4" stdDeviation="3" floodOpacity="0.25" floodColor="#78350f" />
        </filter>
      </defs>

      {/* Tuile d'arrière-plan inclinée (Lettre A) */}
      <g transform="rotate(-12 35 48)" filter={`url(#${id('shadow')})`}>
        <rect x="14" y="20" width="46" height="52" rx="6" fill={`url(#${id('wood-back')})`} stroke="#b45309" strokeWidth="1.5" />
        <rect x="17" y="23" width="40" height="46" rx="4" fill="none" stroke="#fef3c7" strokeWidth="1" opacity="0.6" />
        <text x="35" y="55" fontFamily="'Barlow Condensed', 'Plus Jakarta Sans', sans-serif" fontWeight="800" fontSize="28" fill="#78350f" textAnchor="middle">A</text>
        <text x="52" y="66" fontFamily="'Plus Jakarta Sans', sans-serif" fontWeight="800" fontSize="10" fill="#92400e" textAnchor="end">1</text>
      </g>

      {/* Tuile principale au premier plan (Lettre S) */}
      <g transform="rotate(6 60 52)" filter={`url(#${id('shadow')})`}>
        <rect x="36" y="16" width="50" height="58" rx="7" fill={`url(#${id('wood-top')})`} stroke="#92400e" strokeWidth="2" />
        {/* Biseau lumineux intérieur */}
        <rect x="39" y="19" width="44" height="52" rx="5" fill="none" stroke="#ffffff" strokeWidth="1.5" opacity="0.8" />
        {/* Lettre S en relief */}
        <text x="59" y="55" fontFamily="'Barlow Condensed', 'Plus Jakarta Sans', sans-serif" fontWeight="800" fontSize="34" fill="#78350f" textAnchor="middle">S</text>
        {/* Valeur de la lettre Scrabble (1 point) */}
        <text x="79" y="67" fontFamily="'Plus Jakarta Sans', sans-serif" fontWeight="800" fontSize="12" fill="#92400e" textAnchor="end">1</text>
      </g>
    </svg>
  );
}

/** Illustration vectorielle Jeux de société (Dé 3D + Tuile Scrabble & Pion) */
export function BoardGamesArt({ className, ...rest }) {
  const uid = useId().replace(/:/g, '');
  const id = (n) => `${n}-${uid}`;
  return (
    <svg className={className} viewBox="0 0 100 100" aria-hidden="true" focusable="false" {...rest}>
      <defs>
        {/* Dégradés pour le dé 3D isométrique */}
        <linearGradient id={id('dice-top')} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#fef08a" />
          <stop offset="100%" stopColor="#f59e0b" />
        </linearGradient>
        <linearGradient id={id('dice-left')} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#f59e0b" />
          <stop offset="100%" stopColor="#d97706" />
        </linearGradient>
        <linearGradient id={id('dice-right')} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#d97706" />
          <stop offset="100%" stopColor="#b45309" />
        </linearGradient>

        {/* Dégradé pour la tuile Scrabble en arrière-plan */}
        <linearGradient id={id('tile-bg')} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="100%" stopColor="#fed7aa" />
        </linearGradient>

        {/* Ombre portée */}
        <radialGradient id={id('bg-shadow')} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0%" stopColor="#0f172a" stopOpacity="0.35" />
          <stop offset="100%" stopColor="#0f172a" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Ombre au sol */}
      <ellipse cx="50" cy="84" rx="38" ry="10" fill={`url(#${id('bg-shadow')})`} />

      {/* Tuile Scrabble inclinée à gauche */}
      <g transform="rotate(-15 28 42)">
        <rect x="8" y="18" width="36" height="42" rx="5" fill={`url(#${id('tile-bg')})`} stroke="#ea580c" strokeWidth="2" />
        <rect x="10" y="20" width="32" height="38" rx="3" fill="none" stroke="#fff" strokeWidth="1" />
        <text x="24" y="46" fontFamily="'Barlow Condensed', sans-serif" fontWeight="800" fontSize="24" fill="#9a3412" textAnchor="middle">S</text>
        <text x="38" y="56" fontFamily="sans-serif" fontWeight="700" fontSize="8" fill="#c2410c" textAnchor="end">1</text>
      </g>

      {/* Pion / Chevalier silhouette stylisé à droite */}
      <g transform="translate(62, 22)">
        {/* Socle */}
        <ellipse cx="14" cy="54" rx="14" ry="5" fill="#1e293b" />
        <path d="M6,52 C6,44 11,40 11,32 C11,26 8,24 10,20 C11,17 14,15 17,17 C19,16 22,19 21,23 C20,28 22,34 22,44 C22,48 20,52 20,52 Z" fill="#334155" stroke="#0f172a" strokeWidth="1.5" />
        <circle cx="16" cy="22" r="1.5" fill="#f8fafc" />
      </g>

      {/* Dé 3D isométrique central */}
      <g transform="translate(4, 8)">
        {/* Face supérieure (Top) */}
        <polygon points="46,16 72,28 46,40 20,28" fill={`url(#${id('dice-top')})`} stroke="#78350f" strokeWidth="1.8" strokeLinejoin="round" />
        {/* Points sur la face supérieure (1 point central) */}
        <circle cx="46" cy="28" r="3.2" fill="#78350f" />

        {/* Face gauche (Left) */}
        <polygon points="20,28 46,40 46,70 20,58" fill={`url(#${id('dice-left')})`} stroke="#78350f" strokeWidth="1.8" strokeLinejoin="round" />
        {/* Points sur face gauche (3 points en diagonale) */}
        <circle cx="28" cy="38" r="2.8" fill="#ffffff" />
        <circle cx="33" cy="49" r="2.8" fill="#ffffff" />
        <circle cx="38" cy="60" r="2.8" fill="#ffffff" />

        {/* Face droite (Right) */}
        <polygon points="46,40 72,28 72,58 46,70" fill={`url(#${id('dice-right')})`} stroke="#78350f" strokeWidth="1.8" strokeLinejoin="round" />
        {/* Points sur face droite (5 points) */}
        <circle cx="54" cy="45" r="2.6" fill="#fef3c7" />
        <circle cx="64" cy="40" r="2.6" fill="#fef3c7" />
        <circle cx="59" cy="55" r="2.6" fill="#fef3c7" />
        <circle cx="54" cy="65" r="2.6" fill="#fef3c7" />
        <circle cx="64" cy="60" r="2.6" fill="#fef3c7" />
      </g>
    </svg>
  );
}

/** Palette de peinture artistique */
export function PaletteArt({ className, ...rest }) {
  const uid = useId().replace(/:/g, '');
  const id = (n) => `${n}-${uid}`;
  return (
    <svg className={className} viewBox="0 0 100 100" aria-hidden="true" focusable="false" {...rest}>
      <defs>
        <radialGradient id={id('pa-wood')} cx="0.3" cy="0.3" r="0.8">
          <stop offset="0%" stopColor="#fef08a" />
          <stop offset="50%" stopColor="#facc15" />
          <stop offset="100%" stopColor="#ca8a04" />
        </radialGradient>
      </defs>
      {/* Forme palette */}
      <path
        d="M20,48 C15,70 32,88 56,88 C78,88 88,72 86,56 C84,40 76,44 72,36 C68,26 80,18 64,14 C40,8 24,24 20,48 Z"
        fill={`url(#${id('pa-wood')})`}
        stroke="#854d0e"
        strokeWidth="2.5"
      />
      {/* Trou pour le pouce */}
      <ellipse cx="72" cy="58" rx="7" ry="9" fill="#ffffff" stroke="#854d0e" strokeWidth="2" />
      {/* Taches de couleur */}
      <circle cx="34" cy="26" r="6" fill="#ef4444" />
      <circle cx="48" cy="22" r="6" fill="#3b82f6" />
      <circle cx="30" cy="42" r="6" fill="#10b981" />
      <circle cx="32" cy="62" r="6" fill="#8b5cf6" />
      <circle cx="48" cy="74" r="6" fill="#f97316" />
      {/* Pinceau */}
      <path d="M58,68 L88,28" stroke="#713f12" strokeWidth="5" strokeLinecap="round" />
      <path d="M85,32 L92,23 Q94,20 90,22 L82,28 Z" fill="#3b82f6" />
    </svg>
  );
}

/** Notes de musique stylisées */
export function MusicNotes({ className, ...rest }) {
  const uid = useId().replace(/:/g, '');
  const id = (n) => `${n}-${uid}`;
  return (
    <svg className={className} viewBox="0 0 100 100" aria-hidden="true" focusable="false" {...rest}>
      <defs>
        <linearGradient id={id('mn-grad')} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#ec4899" />
          <stop offset="100%" stopColor="#8b5cf6" />
        </linearGradient>
      </defs>
      {/* Double croche liée */}
      <g fill={`url(#${id('mn-grad')})`} stroke="#6b21a8" strokeWidth="1.5">
        {/* Note gauche */}
        <ellipse cx="28" cy="72" rx="10" ry="8" transform="rotate(-20 28 72)" />
        {/* Note droite */}
        <ellipse cx="68" cy="58" rx="10" ry="8" transform="rotate(-20 68 58)" />
        {/* Tiges */}
        <rect x="34" y="24" width="4" height="48" rx="2" />
        <rect x="74" y="10" width="4" height="48" rx="2" />
        {/* Barre de liaison */}
        <polygon points="34,24 78,10 78,20 34,34" />
        <polygon points="34,38 78,24 78,32 34,46" />
      </g>
      {/* Petite note étincelle */}
      <ellipse cx="80" cy="75" rx="6" ry="4.5" fill="#f43f5e" transform="rotate(-20 80 75)" />
      <rect x="84" y="52" width="2.5" height="23" rx="1" fill="#f43f5e" />
      <path d="M86.5,52 Q94,56 92,64" stroke="#f43f5e" strokeWidth="2.5" fill="none" strokeLinecap="round" />
    </svg>
  );
}

export function Paddle({ className, ...rest }) {
  const uid = useId().replace(/:/g, '');
  const id = (n) => `${n}-${uid}`;
  return (
    <svg className={className} viewBox="0 0 200 350" aria-hidden="true" focusable="false" {...rest}>
      <defs>
        <radialGradient id={id('pd-rubber')} cx="0.36" cy="0.3" r="0.8">
          <stop offset="0%" stopColor="#ff5a4f" />
          <stop offset="0.6%" stopColor="#d8232a" />
          <stop offset="100%" stopColor="#8f1018" />
        </radialGradient>
        <linearGradient id={id('pd-wood')} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#9a5b2a" />
          <stop offset="50%" stopColor="#e0a464" />
          <stop offset="100%" stopColor="#9a5b2a" />
        </linearGradient>
      </defs>
      <ellipse cx="100" cy="106" rx="94" ry="100" fill="#3a1d0b" />
      <ellipse cx="100" cy="104" rx="90" ry="96" fill={`url(#${id('pd-wood')})`} />
      <ellipse cx="100" cy="102" rx="84" ry="90" fill={`url(#${id('pd-rubber')})`} />
      <path d="M44 62c14-22 34-32 58-34" stroke="#fff" strokeOpacity="0.4" strokeWidth="7" strokeLinecap="round" fill="none" />
      <path d="M78 188h44l-6 34H84Z" fill={`url(#${id('pd-wood')})`} />
      <rect x="82" y="216" width="36" height="122" rx="14" fill={`url(#${id('pd-wood')})`} />
      <rect x="82" y="232" width="36" height="96" rx="10" fill="#0a1a4a" opacity="0.85" />
      <g stroke="#ffb81c" strokeWidth="3" opacity="0.9">
        <line x1="85" y1="248" x2="115" y2="240" />
        <line x1="85" y1="266" x2="115" y2="258" />
        <line x1="85" y1="284" x2="115" y2="276" />
        <line x1="85" y1="302" x2="115" y2="294" />
      </g>
    </svg>
  );
}

export function Shuttlecock({ className, ...rest }) {
  const uid = useId().replace(/:/g, '');
  const id = (n) => `${n}-${uid}`;
  return (
    <svg className={className} viewBox="0 0 120 160" aria-hidden="true" focusable="false" {...rest}>
      <defs>
        <linearGradient id={id('sc-skirt')} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="100%" stopColor="#d9e3f5" />
        </linearGradient>
        <radialGradient id={id('sc-cork')} cx="0.4" cy="0.35" r="0.75">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="100%" stopColor="#c9d2e4" />
        </radialGradient>
      </defs>
      <path d="M8 10 Q60 -2 112 10 L76 116 H44 Z" fill={`url(#${id('sc-skirt')})`} stroke="#b8c4dc" strokeWidth="2" strokeLinejoin="round" />
      <g stroke="#a9b6d2" strokeWidth="2">
        <line x1="26" y1="8" x2="50" y2="114" />
        <line x1="45" y1="5" x2="56" y2="114" />
        <line x1="65" y1="4" x2="62" y2="114" />
        <line x1="84" y1="6" x2="68" y2="114" />
        <line x1="101" y1="9" x2="73" y2="114" />
      </g>
      <path d="M22 52 Q60 44 98 52" stroke="#2f7df6" strokeWidth="4" fill="none" />
      <path d="M34 86 Q60 80 86 86" stroke="#2f7df6" strokeWidth="4" fill="none" />
      <rect x="42" y="110" width="36" height="12" rx="3" fill="#f26b1d" />
      <path d="M42 120 h36 v4 a18 18 0 0 1 -36 0 Z" fill={`url(#${id('sc-cork')})`} />
    </svg>
  );
}

export function Ball({ className }) {
  const id = `ball-${useId().replace(/:/g, '')}`;
  return (
    <svg className={className} viewBox="0 0 100 100" aria-hidden="true" focusable="false">
      <defs>
        <radialGradient id={id} cx="0.35" cy="0.3" r="0.75">
          <stop offset="0%" stopColor="#ffd9a1" />
          <stop offset="55%" stopColor="#ff9b2f" />
          <stop offset="100%" stopColor="#d2600f" />
        </radialGradient>
      </defs>
      <circle cx="50" cy="50" r="46" fill={`url(#${id})`} />
      <ellipse cx="36" cy="32" rx="12" ry="8" fill="#fff" opacity="0.55" />
    </svg>
  );
}

export function Court({ className }) {
  return (
    <svg className={className} viewBox="0 0 1200 420" preserveAspectRatio="xMidYMax slice" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="court-floor" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#1e3a8a" stopOpacity="0.35" />
          <stop offset="100%" stopColor="#0284c7" stopOpacity="0.85" />
        </linearGradient>
      </defs>
      <polygon points="330,60 870,60 1180,420 20,420" fill="url(#court-floor)" />
      <g stroke="#ffffff" strokeOpacity="0.4" strokeWidth="3" fill="none">
        <polygon points="330,60 870,60 1180,420 20,420" />
        <line x1="360" y1="60" x2="80" y2="420" />
        <line x1="840" y1="60" x2="1120" y2="420" />
        <line x1="300" y1="96" x2="900" y2="96" />
        <line x1="268" y1="164" x2="932" y2="164" />
        <line x1="150" y1="270" x2="1050" y2="270" />
        <line x1="600" y1="60" x2="600" y2="420" />
      </g>
    </svg>
  );
}
