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
