'use client';

import { extraById, HAIR_COLOURS, SKIN_TONES, type ExtraZone, type Outfit } from '@hunch/scoring';
import { useId, type ReactNode } from 'react';
import { cn } from '@/lib/cn';

/**
 * The player's character, drawn from their outfit. A chunky footballer on a
 * 160 × 200 canvas: the backdrop fills it, and crops zoom in on one part so a
 * wardrobe tile shows the piece on the player's own character.
 */

export type AvatarCrop = 'full' | 'head' | 'upper' | 'top' | 'bottom' | 'feet';

const VIEW_BOXES: Readonly<Record<AvatarCrop, string>> = {
  full: '0 0 160 200',
  head: '36 2 88 88',
  upper: '22 0 116 116',
  top: '26 64 108 96',
  bottom: '36 120 88 80',
  feet: '44 150 72 50',
};

// Colour helpers ------------------------------------------------------------------

const channels = (hex: string): readonly [number, number, number] => {
  const value = Number.parseInt(hex.slice(1), 16);
  return [(value >> 16) & 255, (value >> 8) & 255, value & 255];
};

/** Darkens (negative) or lightens (positive) a hex colour by a share between -1 and 1. */
const shade = (hex: string, amount: number): string => {
  const adjust = (channel: number) =>
    Math.round(amount < 0 ? channel * (1 + amount) : channel + (255 - channel) * amount);
  const [red, green, blue] = channels(hex).map(adjust) as [number, number, number];
  return `#${((1 << 24) | (red << 16) | (green << 8) | blue).toString(16).slice(1)}`;
};

const isLight = (hex: string): boolean => {
  const [red, green, blue] = channels(hex);
  return (0.299 * red + 0.587 * green + 0.114 * blue) / 255 > 0.62;
};

// Pieces ----------------------------------------------------------------------------

type TopStyle = {
  readonly base: string;
  readonly trim: string;
  readonly longSleeves: boolean;
  readonly collar: 'v' | 'crew' | 'high';
  readonly pattern:
    | 'none'
    | 'stripes'
    | 'ankara'
    | 'quilt'
    | 'bib'
    | 'sheen'
    | 'keeper'
    | 'hoops'
    | 'denim'
    | 'flame'
    | 'diamond';
  readonly isKit: boolean;
};

const topStyle = (id: string, club: string): TopStyle => {
  const clubTrim = isLight(club) ? '#1f2a44' : '#ffffff';
  switch (id) {
    case 'top-tee':
      return {
        base: '#f4f1ea',
        trim: '#d8d2c4',
        longSleeves: false,
        collar: 'crew',
        pattern: 'none',
        isKit: false,
      };
    case 'top-bib':
      return {
        base: '#f4f1ea',
        trim: '#d8d2c4',
        longSleeves: false,
        collar: 'crew',
        pattern: 'bib',
        isKit: false,
      };
    case 'top-stripes':
      return { base: club, trim: clubTrim, longSleeves: false, collar: 'v', pattern: 'stripes', isKit: true };
    case 'top-keeper':
      return {
        base: '#ff3d8b',
        trim: '#1b1b1b',
        longSleeves: true,
        collar: 'v',
        pattern: 'keeper',
        isKit: false,
      };
    case 'top-ankara':
      return {
        base: '#e85d04',
        trim: '#1d3557',
        longSleeves: false,
        collar: 'v',
        pattern: 'ankara',
        isKit: false,
      };
    case 'top-puffer':
      return {
        base: '#1c1c1e',
        trim: '#3a3a3e',
        longSleeves: true,
        collar: 'high',
        pattern: 'quilt',
        isKit: false,
      };
    case 'top-gold':
      return {
        base: '#e0b100',
        trim: '#7a5c00',
        longSleeves: false,
        collar: 'v',
        pattern: 'sheen',
        isKit: true,
      };
    case 'top-hoops':
      return {
        base: '#f7f7f2',
        trim: club,
        longSleeves: false,
        collar: 'crew',
        pattern: 'hoops',
        isKit: false,
      };
    case 'top-denim':
      return {
        base: '#3f6e9a',
        trim: '#2a4d73',
        longSleeves: true,
        collar: 'crew',
        pattern: 'denim',
        isKit: false,
      };
    case 'top-flame':
      return {
        base: '#1c1c1e',
        trim: '#ff6a00',
        longSleeves: false,
        collar: 'v',
        pattern: 'flame',
        isKit: false,
      };
    case 'top-diamond':
      return {
        base: '#e8f4ff',
        trim: '#60a5fa',
        longSleeves: false,
        collar: 'v',
        pattern: 'diamond',
        isKit: false,
      };
    default:
      return { base: club, trim: clubTrim, longSleeves: false, collar: 'v', pattern: 'none', isKit: true };
  }
};

type BootStyle = { readonly base: string; readonly sole: string; readonly flash: string };

const BOOTS: Readonly<Record<string, BootStyle>> = {
  'boot-black': { base: '#1b1b1b', sole: '#000000', flash: '#ffffff' },
  'boot-white': { base: '#f6f6f6', sole: '#c4c4c4', flash: '#1f2a44' },
  'boot-neon': { base: '#c6f432', sole: '#5b7310', flash: '#ff3d8b' },
  'boot-gold': { base: '#e0b100', sole: '#7a5c00', flash: '#fff3b0' },
  'boot-slides': { base: '#1b1b1b', sole: '#1b1b1b', flash: '#ffffff' },
  'boot-red': { base: '#d62828', sole: '#1b1b1b', flash: '#ffffff' },
  'boot-blaze': { base: '#ff6a00', sole: '#7a3300', flash: '#ffe066' },
  'boot-studs': { base: '#4a4a4a', sole: '#1b1b1b', flash: '#ffd23f' },
  'boot-diamond': { base: '#dbeafe', sole: '#93c5fd', flash: '#3b82f6' },
};

/** Where the top of each hairstyle sits, so hats and the crown rest on it. */
const HAIR_TOP: Readonly<Record<string, number>> = {
  'hs-buzz': 26,
  'hs-fade': 16,
  'hs-afro': 12,
  'hs-locs': 23,
  'hs-braids': 26,
  'hs-bun': 12,
  'hs-bald': 28,
  'hs-waves': 20,
  'hs-twists': 22,
  'hs-curly': 15,
  'hs-mohawk': 8,
};

const TORSO =
  'M58 84 Q62 80 72 79 L88 79 Q98 80 102 84 L106 98 L104 140 Q104 143 101 143 L59 143 Q56 143 56 140 L54 98 Z';

const CONFETTI: readonly (readonly [number, number, number, string])[] = [
  [18, 22, 20, '#ffd23f'],
  [40, 60, -30, '#ffffff'],
  [132, 30, 45, '#ffd23f'],
  [146, 74, -15, '#ff6b6b'],
  [22, 104, 60, '#5fd38d'],
  [120, 118, -50, '#ffffff'],
  [12, 150, 10, '#ffd23f'],
  [148, 140, 35, '#5fd38d'],
  [60, 14, -60, '#ff6b6b'],
  [102, 10, 25, '#ffffff'],
  [34, 178, -20, '#ffd23f'],
  [128, 176, 50, '#ff6b6b'],
];

// Parts -----------------------------------------------------------------------------

const Backdrop = ({ id, uid }: { readonly id: string; readonly uid: string }) => {
  switch (id) {
    // For a character drawn over a scene of its own.
    case 'bg-none':
      return null;
    case 'bg-plain':
      return (
        <>
          <rect width="160" height="200" fill="#e7ede8" />
          <circle cx="80" cy="92" r="70" fill="#dbe5de" />
        </>
      );
    case 'bg-sunset':
      return (
        <>
          <linearGradient id={`${uid}-sky`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#ffb36b" />
            <stop offset="0.55" stopColor="#ff6b6b" />
            <stop offset="1" stopColor="#6b3d8c" />
          </linearGradient>
          <rect width="160" height="200" fill={`url(#${uid}-sky)`} />
          <circle cx="80" cy="118" r="36" fill="#ffe08a" opacity="0.85" />
          <path
            d="M0 200 V160 h14 v-18 h10 v24 h12 v-34 h8 v10 h10 v-6 h14 v30 h16 v-22 h12 v14 h10 v-40 h10 v30 h14 v-12 h10 v24 h10 V200 Z"
            fill="#3b1d4a"
          />
        </>
      );
    case 'bg-floodlights':
      return (
        <>
          <rect width="160" height="200" fill="#0b1a44" />
          <path d="M14 8 L84 200 L0 200 L0 30 Z" fill="#ffffff" opacity="0.07" />
          <path d="M146 8 L76 200 L160 200 L160 30 Z" fill="#ffffff" opacity="0.07" />
          {[6, 12, 18].map((x) => (
            <circle key={`l${x}`} cx={x + 2} cy="8" r="2.4" fill="#fffbe0" />
          ))}
          {[136, 142, 148].map((x) => (
            <circle key={`r${x}`} cx={x + 2} cy="8" r="2.4" fill="#fffbe0" />
          ))}
          <rect y="176" width="160" height="24" fill="#167a45" />
          <path d="M0 176 H160" stroke="#ffffff" strokeOpacity="0.5" strokeWidth="1.5" />
        </>
      );
    case 'bg-stadium':
      return (
        <>
          <rect width="160" height="200" fill="#1d2b4f" />
          <rect y="0" width="160" height="70" fill="#27396a" />
          <path d="M0 66 H160 V84 H0 Z" fill="#4b5563" />
          {[0, 1, 2, 3, 4, 5, 6, 7].map((index) => (
            <rect key={index} x={index * 22} y="60" width="18" height="6" fill="#ffd23f" opacity="0.25" />
          ))}
          <rect y="84" width="160" height="116" fill="#167a45" />
          <path d="M0 110 H160 M0 140 H160" stroke="#ffffff" strokeOpacity="0.2" strokeWidth="2" />
          {[16, 40, 120, 144].map((x) => (
            <circle key={x} cx={x} cy="18" r="2.6" fill="#fffbe0" />
          ))}
        </>
      );
    case 'bg-neon':
      return (
        <>
          <rect width="160" height="200" fill="#12051f" />
          {[30, 60, 90, 120, 150].map((x) => (
            <path key={x} d={`M${x} 0 V200`} stroke="#ff3dcb" strokeOpacity="0.25" strokeWidth="1.5" />
          ))}
          {[40, 80, 120, 160].map((y) => (
            <path key={y} d={`M0 ${y} H160`} stroke="#33e1ff" strokeOpacity="0.2" strokeWidth="1.5" />
          ))}
          <path d="M-10 150 L170 90" stroke="#33e1ff" strokeWidth="3" strokeOpacity="0.8" />
          <path d="M-10 170 L170 110" stroke="#ff3dcb" strokeWidth="3" strokeOpacity="0.8" />
        </>
      );
    case 'bg-confetti':
      return (
        <>
          <rect width="160" height="200" fill="#1a1407" />
          <circle cx="80" cy="96" r="84" fill="#ffd23f" opacity="0.16" />
          <circle cx="80" cy="96" r="52" fill="#ffd23f" opacity="0.12" />
          {CONFETTI.map(([x, y, angle, colour]) => (
            <rect
              key={`${x}-${y}`}
              x={x}
              y={y}
              width="7"
              height="3.4"
              rx="1"
              fill={colour}
              transform={`rotate(${angle} ${x + 3.5} ${y + 1.7})`}
            />
          ))}
        </>
      );
    default:
      return (
        <>
          <rect width="160" height="200" fill="#167a45" />
          {[0, 40, 80, 120].map((x) => (
            <rect key={x} x={x} width="20" height="200" fill="#1b8a4f" />
          ))}
          <circle cx="80" cy="206" r="44" fill="none" stroke="#ffffff" strokeOpacity="0.55" strokeWidth="2" />
          <path d="M0 162 H160" stroke="#ffffff" strokeOpacity="0.35" strokeWidth="2" />
        </>
      );
  }
};

const HairBack = ({ style, colour }: { readonly style: string; readonly colour: string }) => {
  if (style === 'hs-afro') return <circle cx="80" cy="40" r="28" fill={colour} />;
  if (style === 'hs-twists') {
    return (
      <g fill={colour}>
        {[54, 100].map((x) => (
          <rect key={x} x={x} y="36" width="7" height="40" rx="3.5" />
        ))}
      </g>
    );
  }
  if (style === 'hs-locs') {
    return (
      <g fill={colour}>
        <circle cx="80" cy="42" r="25" />
        {[50, 56, 98, 104].map((x) => (
          <rect key={x} x={x} y="34" width="6" height={x === 50 || x === 104 ? 46 : 52} rx="3" />
        ))}
      </g>
    );
  }
  return null;
};

const HairFront = ({ style, colour }: { readonly style: string; readonly colour: string }) => {
  switch (style) {
    case 'hs-buzz':
      return (
        <path
          d="M58.5 46 Q57 27 80 26 Q103 27 101.5 46 Q100 36 92 34 Q80 31 68 34 Q60 36 58.5 46Z"
          fill={colour}
          opacity="0.92"
        />
      );
    case 'hs-fade':
      return (
        <>
          <path
            d="M59 44 L59 22 Q59 16 66 16 L94 16 Q101 16 101 22 L101 44 Q100 34 92 33 Q80 31 68 33 Q60 34 59 44Z"
            fill={colour}
          />
          <path
            d="M58.5 46 Q58 38 60 34 L60 46 Z M101.5 46 Q102 38 100 34 L100 46 Z"
            fill={colour}
            opacity="0.45"
          />
        </>
      );
    case 'hs-afro':
      return <path d="M58.5 46 Q58 30 80 29 Q102 30 101.5 46 Q98 37 80 36 Q62 37 58.5 46Z" fill={colour} />;
    case 'hs-locs':
      return (
        <path
          d="M57 50 Q55 24 80 23 Q105 24 103 50 Q101 36 93 33 L89 41 L85 33 L80 41 L75 33 L71 41 L67 33 Q59 36 57 50Z"
          fill={colour}
        />
      );
    case 'hs-braids':
      return (
        <>
          <path
            d="M58.5 46 Q57 26 80 25 Q103 26 101.5 46 Q100 36 92 34 Q80 31 68 34 Q60 36 58.5 46Z"
            fill={colour}
          />
          {[66, 73, 80, 87, 94].map((x) => (
            <path
              key={x}
              d={`M${x} 27.5 L${x + (x - 80) * 0.12} 34`}
              stroke={shade(colour, 0.35)}
              strokeWidth="1.4"
              strokeLinecap="round"
            />
          ))}
        </>
      );
    case 'hs-bun':
      return (
        <>
          <circle cx="80" cy="20" r="8.5" fill={colour} />
          <path
            d="M58.5 46 Q57 27 80 26 Q103 27 101.5 46 Q100 36 92 34 Q80 31 68 34 Q60 36 58.5 46Z"
            fill={colour}
          />
          <rect x="74" y="26" width="12" height="3" rx="1.5" fill={shade(colour, 0.3)} />
        </>
      );
    case 'hs-mohawk':
      return <path d="M71 44 Q69 16 80 9 Q91 16 89 44 L86 36 Q80 30 74 36 Z" fill={colour} />;
    case 'hs-twists':
      return (
        <>
          <path
            d="M58.5 46 Q57 27 80 26 Q103 27 101.5 46 Q100 36 92 34 Q80 31 68 34 Q60 36 58.5 46Z"
            fill={colour}
          />
          {[64, 72, 80, 88, 96].map((x) => (
            <circle
              key={x}
              cx={x}
              cy={x % 16 === 0 ? 28 : 26}
              r="3.2"
              fill={colour}
              stroke={shade(colour, -0.3)}
              strokeWidth="0.8"
            />
          ))}
        </>
      );
    case 'hs-curly':
      return (
        <>
          {[
            [63, 40],
            [67, 29],
            [76, 24],
            [86, 24],
            [95, 29],
            [99, 40],
          ].map(([x, y]) => (
            <circle key={`${x}-${y}`} cx={x} cy={y} r="6.2" fill={colour} />
          ))}
          <path d="M60 46 Q68 34 80 34 Q92 34 100 46 Z" fill={colour} />
        </>
      );
    case 'hs-waves':
      return (
        <path
          d="M57 48 Q56 24 80 22 Q104 24 103 48 Q99 40 95 44 Q91 36 86 42 Q80 34 74 42 Q69 36 65 44 Q61 40 57 48Z"
          fill={colour}
        />
      );
    default:
      return <ellipse cx="72" cy="34" rx="6" ry="2.4" fill="#ffffff" opacity="0.18" />;
  }
};

const Face = ({ skinShade, brow }: { readonly skinShade: string; readonly brow: string }) => (
  <>
    <path d="M66.5 45.5 Q71 43.5 75 45" stroke={brow} strokeWidth="2" strokeLinecap="round" fill="none" />
    <path d="M85 45 Q89 43.5 93.5 45.5" stroke={brow} strokeWidth="2" strokeLinecap="round" fill="none" />
    <ellipse cx="71" cy="52" rx="2.6" ry="3.3" fill="#1d1410" />
    <ellipse cx="89" cy="52" rx="2.6" ry="3.3" fill="#1d1410" />
    <circle cx="71.9" cy="51" r="0.85" fill="#ffffff" />
    <circle cx="89.9" cy="51" r="0.85" fill="#ffffff" />
    <path
      d="M80 54 Q78.4 58 80.6 58.6"
      stroke={skinShade}
      strokeWidth="1.6"
      strokeLinecap="round"
      fill="none"
    />
    <path d="M73 62.5 Q80 68 87 62.5" stroke="#5a2a1a" strokeWidth="2.2" strokeLinecap="round" fill="none" />
    <circle cx="66.5" cy="60" r="3.4" fill="#ff7a6b" opacity="0.22" />
    <circle cx="93.5" cy="60" r="3.4" fill="#ff7a6b" opacity="0.22" />
  </>
);

const TorsoPattern = ({ top }: { readonly top: TopStyle }) => {
  switch (top.pattern) {
    case 'stripes':
      return (
        <g fill={top.trim === '#ffffff' ? '#ffffff' : '#1f2a44'} opacity="0.9">
          {[62, 72, 82, 92, 102].map((x) => (
            <rect key={x} x={x - 2.5} y="78" width="5" height="66" />
          ))}
        </g>
      );
    case 'ankara':
      return (
        <g>
          {[84, 94, 104, 114, 124, 134].flatMap((y, row) =>
            [56, 66, 76, 86, 96, 106].map((x) => (
              <g key={`${x}-${y}`}>
                <circle cx={x + (row % 2) * 5} cy={y} r="3.4" fill="#1d3557" />
                <circle cx={x + (row % 2) * 5} cy={y} r="1.4" fill="#ffd166" />
              </g>
            )),
          )}
        </g>
      );
    case 'quilt':
      return (
        <g stroke={top.trim} strokeWidth="2">
          {[92, 104, 116, 128].map((y) => (
            <path key={y} d={`M50 ${y} H110`} />
          ))}
          <path d="M80 80 V143" stroke="#5a5a5e" strokeWidth="1.4" />
        </g>
      );
    case 'bib':
      return (
        <>
          <path d="M61 82 L99 82 L101 138 L59 138 Z" fill="#c6f432" />
          <path d="M70 82 Q80 92 90 82" fill={top.base} />
          <path d="M59 132 H101" stroke="#9fc21f" strokeWidth="1.5" />
        </>
      );
    case 'sheen':
      return <path d="M54 120 L86 78 L98 78 L58 132 Z" fill="#ffffff" opacity="0.22" />;
    case 'hoops':
      return (
        <g fill={top.trim}>
          {[84, 98, 112, 126].map((y) => (
            <rect key={y} x="50" y={y} width="60" height="6" />
          ))}
        </g>
      );
    case 'denim':
      return (
        <g fill="none" stroke={top.trim} strokeWidth="1.4" strokeDasharray="2.4 1.6">
          <path d="M72 82 V140" />
          <path d="M88 82 V140" />
          <rect x="62" y="102" width="12" height="11" rx="1" />
          <rect x="86" y="102" width="12" height="11" rx="1" />
        </g>
      );
    case 'flame':
      return (
        <g fill={top.trim}>
          {[56, 64, 72, 80, 88, 96, 104].map((x, index) => (
            <path key={x} d={`M${x} 146 L${x + 4} ${index % 2 ? 126 : 132} L${x + 8} 146 Z`} />
          ))}
        </g>
      );
    case 'diamond':
      return (
        <g fill={top.trim} opacity="0.8">
          {[88, 100, 112, 124].flatMap((y, row) =>
            [60, 75, 90].map((x) => (
              <path
                key={`${x}-${y}`}
                d={`M${x + (row % 2) * 6} ${y - 5} L${x + 5 + (row % 2) * 6} ${y} L${x + (row % 2) * 6} ${y + 5} L${x - 5 + (row % 2) * 6} ${y} Z`}
              />
            )),
          )}
        </g>
      );
    case 'keeper':
      return (
        <g fill="#1b1b1b" opacity="0.18">
          <path d="M54 110 L106 92 L106 100 L54 118 Z" />
          <path d="M54 126 L106 108 L106 116 L54 134 Z" />
        </g>
      );
    default:
      return null;
  }
};

const Arm = ({
  side,
  top,
  skin,
  hand,
  children,
}: {
  readonly side: 'left' | 'right';
  readonly top: TopStyle;
  readonly skin: string;
  readonly hand: string;
  readonly children?: ReactNode;
}) => {
  const isLeft = side === 'left';
  const x = (left: number, width: number) => (isLeft ? left : 160 - left - width);
  return (
    <g transform={isLeft ? 'rotate(10 56 88)' : 'rotate(-10 104 88)'}>
      <rect
        x={x(45.5, 11)}
        y="100"
        width="11"
        height="34"
        rx="5.5"
        fill={top.longSleeves ? top.base : skin}
      />
      <rect x={x(44, 14)} y="84" width="14" height={top.longSleeves ? 50 : 22} rx="6" fill={top.base} />
      {top.isKit && !top.longSleeves ? (
        <rect x={x(44, 14)} y="102" width="14" height="3" fill={top.trim} />
      ) : null}
      {top.longSleeves ? <rect x={x(45, 12)} y="128" width="12" height="4" rx="2" fill={top.trim} /> : null}
      <circle cx={isLeft ? 51 : 109} cy="136" r="6.5" fill={hand} />
      {children}
    </g>
  );
};

const Legs = ({
  outfit,
  skin,
  socks,
}: {
  readonly outfit: Outfit;
  readonly skin: string;
  readonly socks: string;
}) => {
  const longBottoms = LONG_BOTTOMS[outfit.bottom] !== undefined;
  const showSocks = !longBottoms || outfit.boots === 'boot-slides';
  return (
    <>
      {longBottoms ? null : (
        <>
          <rect x="62" y="158" width="13" height="30" rx="5" fill={skin} />
          <rect x="85" y="158" width="13" height="30" rx="5" fill={skin} />
        </>
      )}
      {showSocks ? (
        <g fill={socks}>
          <rect x="61" y="172" width="15" height="18" rx="3" />
          <rect x="84" y="172" width="15" height="18" rx="3" />
        </g>
      ) : null}
    </>
  );
};

const Boots = ({ id, socks }: { readonly id: string; readonly socks: string }) => {
  const boot = BOOTS[id] ?? BOOTS['boot-black'];
  if (!boot) return null;
  const left = 'M76 186 L76 192 Q76 196 72 196 L56 196 Q52 196 53 192 Q54 188 60 186 Z';
  const right = 'M84 186 L84 192 Q84 196 88 196 L104 196 Q108 196 107 192 Q106 188 100 186 Z';
  if (id === 'boot-slides') {
    return (
      <>
        <path d={left} fill={socks} />
        <path d={right} fill={socks} />
        <rect x="58" y="187" width="17" height="5" rx="2" fill={boot.base} />
        <rect x="85" y="187" width="17" height="5" rx="2" fill={boot.base} />
        <rect x="52" y="195" width="25" height="2.6" rx="1.3" fill={boot.sole} />
        <rect x="83" y="195" width="25" height="2.6" rx="1.3" fill={boot.sole} />
        <path d="M64 189.5 h5 M91 189.5 h5" stroke={boot.flash} strokeWidth="1.2" strokeLinecap="round" />
      </>
    );
  }
  return (
    <>
      <path d={left} fill={boot.base} />
      <path d={right} fill={boot.base} />
      <rect x="53" y="194" width="23" height="2.6" rx="1.3" fill={boot.sole} />
      <rect x="84" y="194" width="23" height="2.6" rx="1.3" fill={boot.sole} />
      <path
        d="M62 188.5 L67 193 M66 187.5 L71 192 M98 188.5 L93 193 M94 187.5 L89 192"
        stroke={boot.flash}
        strokeWidth="1.4"
        strokeLinecap="round"
      />
    </>
  );
};

/** Trousers that reach the ankle, with their colour. */
const LONG_BOTTOMS: Readonly<Record<string, string>> = {
  'bot-joggers': '#6b7280',
  'bot-track': '#14213d',
  'bot-tailored': '#2b2b2b',
};

/** Shorts, with their colour. The club's shorts take the club's colour instead. */
const SHORT_BOTTOMS: Readonly<Record<string, string>> = {
  'bot-cargo': '#b08d57',
  'bot-denim': '#3f6e9a',
  'bot-gold': '#e0b100',
};

const Bottoms = ({ id, club }: { readonly id: string; readonly club: string }) => {
  const long = LONG_BOTTOMS[id];
  if (long) {
    return (
      <>
        <path
          d="M57 136 L103 136 L104 188 Q104 190 102 190 L84 190 L80 152 L76 190 L58 190 Q56 190 56 188 Z"
          fill={long}
        />
        {id === 'bot-track' ? (
          <path d="M58 140 L57.5 187 M102 140 L102.5 187" stroke="#ffffff" strokeWidth="2" />
        ) : null}
        {id === 'bot-tailored' ? (
          <path d="M68 140 L67.5 188 M92 140 L92.5 188" stroke="#4a4a4a" strokeWidth="1.4" />
        ) : null}
        {id === 'bot-joggers' ? (
          <>
            <rect x="56" y="183" width="20" height="7" rx="2" fill={shade(long, -0.2)} />
            <rect x="84" y="183" width="20" height="7" rx="2" fill={shade(long, -0.2)} />
          </>
        ) : null}
      </>
    );
  }
  const base = SHORT_BOTTOMS[id] ?? (isLight(club) ? '#1f2a44' : '#ffffff');
  return (
    <>
      <path
        d="M57 136 L103 136 L105 166 Q105 168 103 168 L83 168 L80 150 L77 168 L57 168 Q55 168 55 166 Z"
        fill={base}
      />
      {id === 'bot-cargo' ? (
        <g fill={shade(base, -0.18)}>
          <rect x="56.5" y="150" width="9" height="10" rx="1.5" />
          <rect x="94.5" y="150" width="9" height="10" rx="1.5" />
        </g>
      ) : null}
      {id === 'bot-denim' ? (
        <path d="M62 142 V162 M98 142 V162" stroke="#2a4d73" strokeWidth="1.2" strokeDasharray="2 1.6" />
      ) : null}
      {SHORT_BOTTOMS[id] ? null : (
        <path d="M56.5 140 L55.6 166 M103.5 140 L104.4 166" stroke={club} strokeWidth="2.4" />
      )}
    </>
  );
};

/** The accessory in each zone, or an empty string. Only one accessory can be worn per zone. */
const wornIn = (extras: readonly string[], zone: ExtraZone): string =>
  extras.find((id) => extraById(id)?.zone === zone) ?? '';

/** Headwear: a headband, a cap, a bucket hat or a crown. Sits on the hair. */
const HeadExtra = ({
  id,
  hairTop,
  club,
}: {
  readonly id: string;
  readonly hairTop: number;
  readonly club: string;
}) => {
  switch (id) {
    case 'ex-headband':
      return (
        <>
          <rect x="57" y="36" width="46" height="6" rx="3" fill="#ffffff" />
          <rect x="57" y="38" width="46" height="2" fill={club} />
        </>
      );
    case 'ex-cap': {
      const brow = Math.max(hairTop + 12, 26);
      return (
        <g>
          <path
            d={`M58 ${brow} Q58 ${brow - 17} 80 ${brow - 17} Q102 ${brow - 17} 102 ${brow} Z`}
            fill="#1f2a44"
          />
          <rect x="58" y={brow - 3} width="44" height="3" fill={club} />
          <path d={`M54 ${brow} Q80 ${brow + 9} 106 ${brow} Q80 ${brow + 4} 54 ${brow} Z`} fill="#16203a" />
        </g>
      );
    }
    case 'ex-bucket': {
      const brim = Math.max(hairTop + 16, 30);
      return (
        <g>
          <path
            d={`M62 ${brim} Q62 ${brim - 19} 80 ${brim - 19} Q98 ${brim - 19} 98 ${brim} Z`}
            fill="#d9c7a1"
          />
          <rect x="62" y={brim - 6} width="36" height="4" fill="#a8946b" />
          <ellipse cx="80" cy={brim} rx="29" ry="5.5" fill="#c9b68d" />
        </g>
      );
    }
    case 'ex-crown': {
      const base = hairTop + 6;
      return (
        <g>
          <path
            d={`M64 ${base} L63 ${base - 14} L71.5 ${base - 7} L80 ${base - 18} L88.5 ${base - 7} L97 ${base - 14} L96 ${base} Z`}
            fill="#ffd23f"
            stroke="#b38f00"
            strokeWidth="1.2"
            strokeLinejoin="round"
          />
          <circle cx="80" cy={base - 5} r="2.2" fill="#ff3d5a" />
          <circle cx="70" cy={base - 4} r="1.6" fill="#3d7bff" />
          <circle cx="90" cy={base - 4} r="1.6" fill="#3d7bff" />
        </g>
      );
    }
    default:
      return null;
  }
};

/** Face: sunglasses or glasses, over the eyes. */
const FaceExtra = ({ id }: { readonly id: string }) => {
  switch (id) {
    case 'ex-shades':
      return (
        <g>
          <path d="M57.5 50 L63 50 M97 50 L102.5 50" stroke="#111111" strokeWidth="1.6" />
          <rect x="62.5" y="46.5" width="15" height="9.5" rx="4" fill="#111111" />
          <rect x="82.5" y="46.5" width="15" height="9.5" rx="4" fill="#111111" />
          <rect x="77" y="49" width="6" height="2" fill="#111111" />
          <path
            d="M65 49.5 L69 49.5 M85 49.5 L89 49.5"
            stroke="#ffffff"
            strokeOpacity="0.55"
            strokeWidth="1.4"
            strokeLinecap="round"
          />
        </g>
      );
    case 'ex-glasses':
      return (
        <g fill="none" stroke="#2b2b2b" strokeWidth="1.6">
          <circle cx="71" cy="52" r="5.4" fill="#ffffff" fillOpacity="0.14" />
          <circle cx="89" cy="52" r="5.4" fill="#ffffff" fillOpacity="0.14" />
          <path d="M76.4 51.5 Q80 49.6 83.6 51.5" />
          <path d="M65.6 51.5 L58 49.5 M94.4 51.5 L102 49.5" />
        </g>
      );
    default:
      return null;
  }
};

/** Neck: a gold chain or a club scarf, over the top of the shirt. */
const NeckExtra = ({ id, club }: { readonly id: string; readonly club: string }) => {
  switch (id) {
    case 'ex-chain':
      return (
        <g>
          <path
            d="M69 81 Q80 101 91 81"
            stroke="#e0b100"
            strokeWidth="2.4"
            strokeDasharray="2.6 1.2"
            fill="none"
          />
          <circle cx="80" cy="93" r="3.4" fill="#ffd23f" stroke="#b38f00" strokeWidth="1" />
        </g>
      );
    case 'ex-scarf':
      return (
        <g>
          <path d="M64 78 Q80 92 96 78 L98 87 Q80 99 62 87 Z" fill={club} />
          <path d="M86 88 L95 88 L97 111 L88 113 Z" fill={club} />
          <path d="M88 96 L95 96" stroke="#ffffff" strokeOpacity="0.5" strokeWidth="1.2" />
        </g>
      );
    default:
      return null;
  }
};

/** Left arm: the captain's armband. */
const ArmBandPiece = () => (
  <g>
    <rect x="44" y="93" width="14" height="6.5" rx="1" fill="#ffd23f" />
    <text x="51" y="98.6" textAnchor="middle" fontSize="5.6" fontWeight="800" fill="#1c1600">
      C
    </text>
  </g>
);

/** Left wrist: a sweatband. */
const SweatbandPiece = ({ club }: { readonly club: string }) => (
  <rect x="44" y="124" width="14" height="4.5" rx="1.5" fill="#ffffff" stroke={club} strokeWidth="1" />
);

/** Right wrist: a match watch. */
const WatchPiece = () => (
  <g>
    <rect x="103" y="123.5" width="12" height="5.5" rx="1.5" fill="#1b1b1b" />
    <circle cx="109" cy="126.25" r="3.4" fill="#0b0b0b" stroke="#c0c6cf" strokeWidth="1" />
    <path
      d="M109 124.6 V126.4 L110.3 127"
      stroke="#8ef0ff"
      strokeWidth="0.7"
      fill="none"
      strokeLinecap="round"
    />
  </g>
);

// Figure ----------------------------------------------------------------------------

type AvatarFigureProps = {
  readonly outfit: Outfit;
  /** The supported club's kit colour, worn by the club kit and on trims. */
  readonly clubColour: string;
  readonly crop?: AvatarCrop;
  /** A description for screen readers; without one the drawing is decorative. */
  readonly label?: string;
  readonly className?: string;
};

export const AvatarFigure = ({ outfit, clubColour, crop = 'full', label, className }: AvatarFigureProps) => {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '');
  const skin = SKIN_TONES.find((tone) => tone.id === outfit.skin)?.colour ?? '#c98a5e';
  const skinShade = shade(skin, -0.16);
  const hair = HAIR_COLOURS.find((colour) => colour.id === outfit.hairColour)?.colour ?? '#1a1412';
  const top = topStyle(outfit.top, clubColour);
  const socks = top.isKit && outfit.top !== 'top-gold' ? clubColour : '#f6f6f6';
  const hand = outfit.top === 'top-keeper' ? '#f6f6f6' : skin;
  const hairTop = HAIR_TOP[outfit.hair] ?? 26;
  const brow = outfit.hair === 'hs-bald' ? shade(skin, -0.55) : shade(hair, -0.1);
  const head = wornIn(outfit.extras, 'head');
  const face = wornIn(outfit.extras, 'face');
  const neck = wornIn(outfit.extras, 'neck');
  const arm = wornIn(outfit.extras, 'arm');
  const wrist = wornIn(outfit.extras, 'wrist');

  return (
    <svg
      viewBox={VIEW_BOXES[crop]}
      preserveAspectRatio="xMidYMid slice"
      className={cn('block', className)}
      {...(label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true })}
    >
      <defs>
        <clipPath id={`${uid}-torso`}>
          <path d={TORSO} />
        </clipPath>
      </defs>
      <Backdrop id={outfit.backdrop} uid={uid} />
      <ellipse cx="80" cy="197" rx="34" ry="4" fill="#000000" opacity="0.22" />

      <HairBack style={outfit.hair} colour={hair} />
      <Legs outfit={outfit} skin={skin} socks={socks} />
      <Boots id={outfit.boots} socks={socks} />
      <Bottoms id={outfit.bottom} club={clubColour} />

      <rect x="73" y="66" width="14" height="18" rx="4" fill={skinShade} />
      <Arm side="left" top={top} skin={skin} hand={hand}>
        {arm === 'ex-armband' ? <ArmBandPiece /> : null}
        {wrist === 'ex-wristband' ? <SweatbandPiece club={clubColour} /> : null}
      </Arm>
      <Arm side="right" top={top} skin={skin} hand={hand}>
        {wrist === 'ex-watch' ? <WatchPiece /> : null}
      </Arm>

      <path d={TORSO} fill={top.base} />
      <g clipPath={`url(#${uid}-torso)`}>
        <TorsoPattern top={top} />
      </g>
      {top.collar === 'v' ? (
        <path
          d="M71 79.5 L80 90 L89 79.5"
          stroke={top.trim}
          strokeWidth="3"
          strokeLinejoin="round"
          fill={skinShade}
        />
      ) : null}
      {top.collar === 'crew' ? (
        <path
          d="M70.5 80 Q80 87 89.5 80"
          stroke={top.trim}
          strokeWidth="3"
          strokeLinecap="round"
          fill={skinShade}
        />
      ) : null}
      {top.collar === 'high' ? <rect x="69" y="72" width="22" height="11" rx="5" fill={top.base} /> : null}
      {top.isKit ? <circle cx="91.5" cy="96" r="3.6" fill={top.trim} opacity="0.92" /> : null}
      <NeckExtra id={neck} club={clubColour} />

      <circle cx="57.5" cy="53" r="5" fill={skin} />
      <circle cx="102.5" cy="53" r="5" fill={skin} />
      <rect x="58" y="28" width="44" height="48" rx="21" fill={skin} />
      <Face skinShade={skinShade} brow={brow} />
      <FaceExtra id={face} />
      <HairFront style={outfit.hair} colour={hair} />
      <HeadExtra id={head} hairTop={hairTop} club={clubColour} />
    </svg>
  );
};
