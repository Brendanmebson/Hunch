import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';
import type { GAMES } from './catalogue';

export type GameIconId = (typeof GAMES)[number]['id'];

const INK = '#101418';
const YELLOW = '#ffd23f';
const SKIN = '#b57c56';

/** A small ball with one panel and its seams, for use inside the icons. */
const Ball = ({ x, y, r }: { readonly x: number; readonly y: number; readonly r: number }) => (
  <g transform={`translate(${x} ${y}) scale(${r / 10})`}>
    <circle r="10" fill="#fff" stroke={INK} strokeWidth="1.6" />
    <path d="M0-4.2 4 -1.3 2.5 3.4H-2.5L-4-1.3Z" fill={INK} />
    <path
      d="M0-4.2V-9M4-1.3 8.6-2.8M2.5 3.4 5.3 7.3M-2.5 3.4-5.3 7.3M-4-1.3-8.6-2.8"
      stroke={INK}
      strokeWidth="1.1"
    />
  </g>
);

const FRAME = 'M10 46V16h44v30';

const Net = () => (
  <path
    d="M19 16v26M28 16v26M37 16v26M46 16v26M10 24h44M10 33h44M10 42h44"
    stroke="#fff"
    strokeOpacity="0.3"
  />
);

const ICONS: Readonly<
  Record<GameIconId, { readonly from: string; readonly to: string; readonly art: ReactNode }>
> = {
  // A goal, the spot, and the ball waiting on it.
  penalties: {
    from: '#1f8a53',
    to: '#0a4a2e',
    art: (
      <>
        <Net />
        <path d={FRAME} fill="none" stroke="#fff" strokeWidth="3.5" strokeLinejoin="round" />
        <ellipse cx="32" cy="55" rx="9" ry="2.6" fill="#fff" />
        <Ball x={32} y={46} r={9} />
      </>
    ),
  },
  // A boot under a bouncing ball.
  'keepy-ups': {
    from: '#f4a017',
    to: '#b45309',
    art: (
      <>
        <path d="M13 38v9q0 7 8 7h27q8 0 7-6-1-4-9-5l-11-2-5-6-8 1Z" fill={INK} />
        <path d="M31 40l-3 5M36 42l-3 5" stroke={YELLOW} strokeWidth="2.2" strokeLinecap="round" />
        <path d="M18 54v4M26 54v4M42 54v4M50 54v4" stroke={INK} strokeWidth="3" strokeLinecap="round" />
        <Ball x={40} y={18} r={10} />
        <path
          d="M27 14q-4 5-2 11M53 12q5 5 3 12M40 31v5"
          fill="none"
          stroke="#fff"
          strokeWidth="2.6"
          strokeLinecap="round"
        />
      </>
    ),
  },
  // Two gloves round a ball.
  saves: {
    from: '#3b82f6',
    to: '#1e3a8a',
    art: (
      <>
        {[1, -1].map((side) => (
          <g key={side} transform={`translate(32 0) scale(${side} 1)`}>
            <path
              d="M-24 40-26 22q1-4 4-1l2 9-1-16q3-4 5 0l2 14V12q3-4 5 0l1 17 2-8q4-3 4 2l-3 18q-2 6-8 7l-9-2Z"
              fill="#fff"
              stroke={INK}
              strokeWidth="2"
              strokeLinejoin="round"
            />
            <path
              d="M-23 45-10 49-12 57-24 53Z"
              fill={YELLOW}
              stroke={INK}
              strokeWidth="2"
              strokeLinejoin="round"
            />
          </g>
        ))}
        <Ball x={32} y={16} r={9} />
      </>
    ),
  },
  // A wall of three, and the ball bending over it.
  'free-kick': {
    from: '#8b5cf6',
    to: '#4c1d95',
    art: (
      <>
        {[20, 32, 44].map((x) => (
          <g key={x}>
            <circle cx={x} cy="28" r="4.5" fill={SKIN} />
            <path d={`M${x - 6} 52V37q6-5 12 0v15Z`} fill={YELLOW} stroke={INK} strokeWidth="1.6" />
          </g>
        ))}
        <path
          d="M8 54Q6 4 44 12"
          fill="none"
          stroke="#fff"
          strokeWidth="3"
          strokeDasharray="4 4"
          strokeLinecap="round"
        />
        <Ball x={50} y={15} r={8} />
      </>
    ),
  },
  // Cones with a weaving line through them.
  dribble: {
    from: '#14b8a6',
    to: '#115e59',
    art: (
      <>
        <path
          d="M32 56C8 48 56 36 32 28S18 16 36 9"
          fill="none"
          stroke="#fff"
          strokeWidth="3"
          strokeDasharray="4 4"
          strokeLinecap="round"
        />
        {(
          [
            [18, 47],
            [45, 33],
            [18, 19],
          ] as const
        ).map(([x, y]) => (
          <g key={y}>
            <path
              d={`M${x} ${y - 10}l6 14h-12Z`}
              fill="#fb7c1c"
              stroke={INK}
              strokeWidth="1.6"
              strokeLinejoin="round"
            />
            <path d={`M${x - 8} ${y + 5}h16`} stroke={INK} strokeWidth="2.6" strokeLinecap="round" />
          </g>
        ))}
        <Ball x={43} y={10} r={8} />
      </>
    ),
  },
  // The ball cracking against the bar.
  crossbar: {
    from: '#ef4444',
    to: '#7f1d1d',
    art: (
      <>
        <path d="M9 56V28h46v28" fill="none" stroke="#fff" strokeWidth="5" strokeLinejoin="round" />
        <Ball x={32} y={18} r={9} />
        <path
          d="M17 18h-8M47 18h8M20 8l-5-4M44 8l5-4M32 6V3"
          stroke={YELLOW}
          strokeWidth="3"
          strokeLinecap="round"
        />
      </>
    ),
  },
  // A shadowed player and a question mark.
  'mystery-player': {
    from: '#0ea5e9',
    to: '#0c4a6e',
    art: (
      <>
        <circle cx="32" cy="22" r="9" fill={INK} />
        <path d="M13 56q0-17 19-17t19 17Z" fill={INK} />
        <path
          d="M27 21q0-6 5-6t5 5q0 3-5 5v3"
          fill="none"
          stroke={YELLOW}
          strokeWidth="3.4"
          strokeLinecap="round"
        />
        <circle cx="32" cy="31" r="2" fill={YELLOW} />
      </>
    ),
  },
  // Letter tiles: one right, one in the wrong place, one missing.
  'football-word': {
    from: '#16a34a',
    to: '#14532d',
    art: (
      <>
        {(
          [
            [8, '#1f9d55', 'G'],
            [24, YELLOW, 'O'],
            [40, '#fff', 'L'],
          ] as const
        ).map(([x, fill, letter]) => (
          <g key={letter}>
            <rect x={x} y="20" width="16" height="22" rx="3" fill={fill} stroke={INK} strokeWidth="1.6" />
            <text x={x + 8} y="36" textAnchor="middle" fontSize="13" fontWeight="800" fill={INK}>
              {letter}
            </text>
          </g>
        ))}
        <rect x="8" y="46" width="48" height="5" rx="2.5" fill="#fff" opacity="0.4" />
      </>
    ),
  },
  // An up arrow over a down arrow.
  'higher-lower': {
    from: '#ec4899',
    to: '#831843',
    art: (
      <>
        <path d="M32 8 49 28H38v6H26v-6H15Z" fill="#fff" />
        <path d="M32 56 15 36h11v-6h12v6h11Z" fill={YELLOW} />
      </>
    ),
  },
  // Clubs joined by a path.
  'career-path': {
    from: '#f97316',
    to: '#7c2d12',
    art: (
      <>
        <path
          d="M14 48Q26 48 28 36T40 24 52 14"
          fill="none"
          stroke="#fff"
          strokeWidth="3"
          strokeDasharray="4 4"
          strokeLinecap="round"
        />
        {(
          [
            [14, 48],
            [30, 34],
            [52, 14],
          ] as const
        ).map(([x, y]) => (
          <circle key={x} cx={x} cy={y} r="7" fill={YELLOW} stroke={INK} strokeWidth="2" />
        ))}
      </>
    ),
  },
  // Two matching badges.
  'crest-match': {
    from: '#6366f1',
    to: '#312e81',
    art: (
      <>
        {[10, 34].map((x) => (
          <g key={x}>
            <path
              d={`M${x} 14h20v18q0 11-10 15-10-4-10-15Z`}
              fill="#fff"
              stroke={INK}
              strokeWidth="2"
              strokeLinejoin="round"
            />
            <path d={`M${x + 10} 20l4 3-1.5 5h-5L${x + 6} 23Z`} fill={INK} />
          </g>
        ))}
        <path d="M31 52h2" stroke="#fff" strokeWidth="3" strokeLinecap="round" />
      </>
    ),
  },
  // A referee's whistle.
  whistle: {
    from: '#eab308',
    to: '#854d0e',
    art: (
      <>
        <path d="M12 30h28l14 8v10q0 6-6 6H22q-10 0-10-12Z" fill="#fff" stroke={INK} strokeWidth="2" strokeLinejoin="round" />
        <circle cx="26" cy="42" r="6" fill={INK} />
        <rect x="14" y="24" width="24" height="6" rx="2" fill={INK} />
        <path d="M44 22l6-8M50 28l8-4M38 18l2-9" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" />
      </>
    ),
  },
  // Players on the line and the flag.
  offside: {
    from: '#dc2626',
    to: '#7f1d1d',
    art: (
      <>
        <path d="M44 6v52" stroke={YELLOW} strokeWidth="2.6" strokeDasharray="4 3" />
        <circle cx="52" cy="22" r="5" fill="#fff" stroke={INK} strokeWidth="1.6" />
        <circle cx="52" cy="44" r="5" fill="#1f4fd8" stroke="#fff" strokeWidth="1.6" />
        <circle cx="30" cy="30" r="5" fill="#1f4fd8" stroke="#fff" strokeWidth="1.6" />
        <circle cx="38" cy="50" r="5" fill="#fff" stroke={INK} strokeWidth="1.6" />
        <path d="M10 56V14" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" />
        <path d="M10 14h14l-4 6 4 6H10Z" fill={YELLOW} stroke={INK} strokeWidth="1.4" strokeLinejoin="round" />
      </>
    ),
  },
  // A screen with the VAR box drawn on it.
  var: {
    from: '#0f766e',
    to: '#042f2e',
    art: (
      <>
        <rect x="9" y="14" width="46" height="32" rx="4" fill="#0b1218" stroke="#fff" strokeWidth="2.4" />
        <path d="M14 34h36M20 20v20" stroke="#1f8a53" strokeWidth="2" />
        <circle cx="30" cy="30" r="3.4" fill={YELLOW} />
        <circle cx="42" cy="26" r="3.4" fill="#fff" />
        <path d="M24 54h16M32 46v8" stroke="#fff" strokeWidth="3" strokeLinecap="round" />
        <text x="46" y="42" textAnchor="middle" fontSize="8" fontWeight="800" fill={YELLOW}>VAR</text>
      </>
    ),
  },
  // Jumbled letter tiles.
  scrambled: {
    from: '#a855f7',
    to: '#581c87',
    art: (
      <>
        {(
          [
            [8, 30, -12, 'S'],
            [24, 20, 8, 'K'],
            [38, 32, -6, 'A'],
          ] as const
        ).map(([x, y, turn, letter]) => (
          <g key={letter} transform={`rotate(${turn} ${x + 9} ${y + 11})`}>
            <rect x={x} y={y} width="18" height="22" rx="3.5" fill="#fff" stroke={INK} strokeWidth="1.6" />
            <text x={x + 9} y={y + 16} textAnchor="middle" fontSize="14" fontWeight="800" fill={INK}>
              {letter}
            </text>
          </g>
        ))}
        <path d="M12 18q4-8 12-6M52 14q4 6 0 12" fill="none" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" />
      </>
    ),
  },
  // A question card.
  quiz: {
    from: '#475569',
    to: '#0f172a',
    art: (
      <>
        <rect x="14" y="10" width="36" height="44" rx="6" fill="#fff" transform="rotate(-6 32 32)" />
        <path
          d="M25 24q1-8 8-7t6 7q-1 4-6 6v5"
          fill="none"
          stroke="#0d5c3a"
          strokeWidth="5"
          strokeLinecap="round"
        />
        <circle cx="33" cy="44" r="3.4" fill="#0d5c3a" />
      </>
    ),
  },
};

/** Each game's own badge, so they can be told apart at a glance. */
export const GameIcon = ({ game, className }: { readonly game: GameIconId; readonly className?: string }) => {
  const { from, to, art } = ICONS[game];
  return (
    <svg viewBox="0 0 64 64" className={cn('shrink-0', className)} aria-hidden="true">
      <linearGradient id={`game-icon-${game}`} x1="0" y1="0" x2="0.4" y2="1">
        <stop offset="0" stopColor={from} />
        <stop offset="1" stopColor={to} />
      </linearGradient>
      <rect width="64" height="64" rx="15" fill={`url(#game-icon-${game})`} />
      <path d="M0 15Q0 0 15 0h34q15 0 15 15v6Q32 34 0 21Z" fill="#fff" opacity="0.12" />
      {art}
    </svg>
  );
};
