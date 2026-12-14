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
    | 'diamond'
    | 'zip'
    | 'hoodie'
    | 'galaxy'
    | 'tux'
    | 'agbada'
    | 'legend';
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
    case 'top-track':
      return {
        base: '#14532d',
        trim: '#f6f6f6',
        longSleeves: true,
        collar: 'high',
        pattern: 'zip',
        isKit: false,
      };
    case 'top-hoodie':
      return {
        base: '#6b7280',
        trim: '#4b5563',
        longSleeves: true,
        collar: 'high',
        pattern: 'hoodie',
        isKit: false,
      };
    case 'top-galaxy':
      return {
        base: '#1b1145',
        trim: '#8b5cf6',
        longSleeves: false,
        collar: 'v',
        pattern: 'galaxy',
        isKit: false,
      };
    case 'top-tux':
      return {
        base: '#121216',
        trim: '#2c2c34',
        longSleeves: true,
        collar: 'v',
        pattern: 'tux',
        isKit: false,
      };
    case 'top-royal':
      return {
        base: '#4c1d95',
        trim: '#ffd23f',
        longSleeves: true,
        collar: 'crew',
        pattern: 'agbada',
        isKit: false,
      };
    case 'top-legend':
      return {
        base: '#101014',
        trim: '#ffd23f',
        longSleeves: false,
        collar: 'v',
        pattern: 'legend',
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
  'boot-flame': { base: '#d62828', sole: '#5c0b0b', flash: '#ffd23f' },
  'boot-galaxy': { base: '#1b1145', sole: '#8b5cf6', flash: '#33e1ff' },
  'boot-wings': { base: '#ffd23f', sole: '#8a6a00', flash: '#ffffff' },
};

/** Where the top of each hairstyle sits, so hats and the crown rest on it. */
const HAIR_TOP: Readonly<Record<string, number>> = {
  'hs-buzz': 26,
  'hs-fade': 16,
  'hs-afro': 12,
  'hs-locs': 26,
  'hs-braids': 26,
  'hs-bun': 12,
  'hs-bald': 28,
  'hs-waves': 26,
  'hs-twists': 21,
  'hs-curly': 20,
  'hs-mohawk': 8,
  'hs-flame': 7,
  'hs-goldtips': 16,
  'hs-boxbraids': 26,
  'hs-puffs': 15,
  'hs-long': 26,
  'hs-quiff': 13,
  'hs-spikes': 12,
  'hs-ponytail': 26,
  'hs-flattop': 18,
  'hs-sidepart': 22,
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
    case 'bg-champions':
      return (
        <>
          <rect width="160" height="200" fill="#0a1030" />
          {[
            [32, 40, '#ffd23f'],
            [128, 32, '#ff6b6b'],
            [138, 100, '#33e1ff'],
            [22, 108, '#5fd38d'],
          ].map(([x, y, colour]) => (
            <g key={`${x}-${y}`} stroke={String(colour)} strokeWidth="2" strokeLinecap="round">
              {[0, 45, 90, 135, 180, 225, 270, 315].map((angle) => (
                <path key={angle} d={`M${Number(x) + 7} ${y} h12`} transform={`rotate(${angle} ${x} ${y})`} />
              ))}
            </g>
          ))}
          <rect y="168" width="160" height="32" fill="#167a45" />
        </>
      );
    case 'bg-space':
      return (
        <>
          <rect width="160" height="200" fill="#0b0620" />
          <ellipse
            cx="80"
            cy="90"
            rx="96"
            ry="34"
            transform="rotate(-24 80 90)"
            fill="#8b5cf6"
            opacity="0.25"
          />
          {CONFETTI.map(([x, y]) => (
            <circle key={`${x}-${y}`} cx={x} cy={y} r="1.6" fill="#ffffff" />
          ))}
          <circle cx="130" cy="38" r="17" fill="#ff8a4c" />
          <ellipse
            cx="130"
            cy="38"
            rx="28"
            ry="6"
            fill="none"
            stroke="#ffd23f"
            strokeWidth="2.5"
            transform="rotate(-18 130 38)"
          />
        </>
      );
    case 'bg-gold':
      return (
        <>
          <rect width="160" height="200" fill="#5c4300" />
          {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((angle) => (
            <path
              key={angle}
              d="M80 92 L230 74 L230 110 Z"
              fill="#ffd23f"
              opacity="0.28"
              transform={`rotate(${angle} 80 92)`}
            />
          ))}
          <circle cx="80" cy="92" r="54" fill="#ffe98a" opacity="0.3" />
          <rect y="172" width="160" height="28" fill="#2e2100" />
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

/** The hairline every style shares: squared temples, then sideburns down to the ears. */
const HAIRLINE =
  'C99.6 45 99 41 96.5 39 Q95 37.5 94 35.5 Q80 32.5 66 35.5 Q65 37.5 63.5 39 C61 41 60.4 45 60 50 Z';
/** Short hair hugging the head, a touch outside its edge so no skin shows round it. */
const CAP = `M57.6 50 C56.6 34 66 26.5 80 26.5 C94 26.5 103.4 34 102.4 50 L100 50 ${HAIRLINE}`;
/** Shaved or cropped close: stays inside the head's outline, so a see-through fill leaves no halo. */
const SCALP = `M58 50 C58 37.4 67.4 28 79 28 L81 28 C92.6 28 102 37.4 102 50 L100 50 ${HAIRLINE}`;
const AFRO = `M60 50 C52 49 50 40 54 33 C52 22 65 12 80 12 C95 12 108 22 106 33 C110 40 108 49 100 50 ${HAIRLINE}`;

/** Twists stick out from the crown: angles in degrees, clockwise from the right ear. */
const TWIST_ANGLES = [188, 208, 229, 250, 270, 290, 311, 332, 352];

const CURLS: readonly (readonly [number, number])[] = [
  [61, 43],
  [63, 35],
  [69, 29],
  [76, 26],
  [84, 26],
  [91, 29],
  [97, 35],
  [99, 43],
  [70, 34],
  [80, 32],
  [90, 34],
];

/** Each loc's left edge and the y it hangs down to. */
const LOCS: readonly (readonly [number, number])[] = [
  [52, 74],
  [56.5, 82],
  [61, 78],
  [93, 78],
  [97.5, 82],
  [102, 74],
];

const HairBack = ({ style, colour }: { readonly style: string; readonly colour: string }) => {
  if (style === 'hs-long') return <rect x="52" y="30" width="56" height="66" rx="24" fill={colour} />;
  if (style === 'hs-ponytail')
    return <path d="M96 30 Q126 30 120 80 Q108 72 106 56 Q104 44 94 40 Z" fill={colour} />;
  if (style === 'hs-boxbraids')
    return (
      <g fill={colour}>
        <rect x="54" y="30" width="52" height="36" rx="20" />
        {[50, 56, 62, 92, 98, 104].map((x, index) => (
          <rect key={x} x={x} y="40" width="5.5" height={index % 2 ? 62 : 54} rx="2.7" />
        ))}
      </g>
    );
  if (style !== 'hs-locs') return null;
  return (
    <g fill={colour}>
      <rect x="55" y="30" width="50" height="40" rx="20" />
      {LOCS.map(([x, end]) => (
        <rect key={x} x={x} y="38" width="6" height={end - 38} rx="3" />
      ))}
    </g>
  );
};

const HairFront = ({ style, colour }: { readonly style: string; readonly colour: string }) => {
  const sheen = shade(colour, 0.22);
  switch (style) {
    case 'hs-buzz':
      return <path d={SCALP} fill={colour} opacity="0.88" />;
    case 'hs-fade':
      return (
        <>
          <path d={SCALP} fill={colour} opacity="0.5" />
          <path d="M62 36 L61.5 23 Q62 16 70 16 L90 16 Q98 16 98.5 23 L98 36 Q80 31.5 62 36Z" fill={colour} />
        </>
      );
    case 'hs-afro':
      return <path d={AFRO} fill={colour} />;
    case 'hs-locs':
      return (
        <>
          <path d={CAP} fill={colour} />
          <path
            d="M66 34 Q65 30 69 28 M73 33 Q72 29 75 27 M80 32.5 L80 27 M87 33 Q88 29 85 27 M94 34 Q95 30 91 28"
            stroke={sheen}
            strokeWidth="1.2"
            strokeLinecap="round"
            fill="none"
          />
        </>
      );
    case 'hs-braids':
      return (
        <>
          <path d={CAP} fill={colour} />
          <path
            d="M65 35 Q64 31 68 29 M72.5 33.5 Q72 29.5 75 27.5 M80 33 L80 27.5 M87.5 33.5 Q88 29.5 85 27.5 M95 35 Q96 31 92 29"
            stroke={sheen}
            strokeWidth="1.3"
            strokeLinecap="round"
            strokeDasharray="1.6 2.2"
            fill="none"
          />
        </>
      );
    case 'hs-bun':
      return (
        <>
          <circle cx="80" cy="21" r="8" fill={colour} />
          <path d={CAP} fill={colour} />
          <path
            d="M74.5 27.5 Q80 25.5 85.5 27.5"
            stroke={sheen}
            strokeWidth="2"
            strokeLinecap="round"
            fill="none"
          />
        </>
      );
    case 'hs-mohawk':
      return (
        <>
          <path d={SCALP} fill={colour} opacity="0.35" />
          <path d="M70 35 Q68 17 80 9 Q92 17 90 35 Q80 32.5 70 35Z" fill={colour} />
        </>
      );
    case 'hs-twists':
      return (
        <>
          <g stroke={colour} strokeWidth="7" strokeLinecap="round">
            {TWIST_ANGLES.map((angle) => {
              const x = Math.cos((angle * Math.PI) / 180);
              const y = Math.sin((angle * Math.PI) / 180);
              return (
                <line key={angle} x1={80 + 18 * x} y1={46 + 16 * y} x2={80 + 23.5 * x} y2={46 + 21.5 * y} />
              );
            })}
          </g>
          <path d={CAP} fill={colour} />
          <path
            d="M67 33 L65 29 M73.5 31 L72.5 27.5 M80 30.5 L80 27 M86.5 31 L87.5 27.5 M93 33 L95 29"
            stroke={sheen}
            strokeWidth="1.3"
            strokeLinecap="round"
          />
        </>
      );
    case 'hs-curly':
      return (
        <g fill={colour}>
          <path d={CAP} />
          {CURLS.map(([x, y]) => (
            <circle key={`${x}-${y}`} cx={x} cy={y} r="5.6" />
          ))}
        </g>
      );
    case 'hs-long':
    case 'hs-boxbraids':
    case 'hs-ponytail':
      return (
        <>
          <path d={CAP} fill={colour} />
          <path d="M66 33 Q76 27 90 31" stroke={sheen} strokeWidth="1.4" fill="none" strokeLinecap="round" />
          {style === 'hs-ponytail' ? <circle cx="99" cy="33" r="3.5" fill="#d62828" /> : null}
        </>
      );
    case 'hs-sidepart':
      return (
        <>
          <path d={CAP} fill={colour} />
          <path d="M59 42 Q60 22 82 22 Q102 23 101 42 Q94 30 76 32 Q66 34 59 42Z" fill={colour} />
          <path d="M70 33 Q70 27 74 23" stroke={sheen} strokeWidth="1.6" fill="none" strokeLinecap="round" />
        </>
      );
    case 'hs-flattop':
      return (
        <>
          <path d={SCALP} fill={colour} opacity="0.7" />
          <path d="M61 37 L60 19 H100 L99 37 Q80 31.5 61 37Z" fill={colour} />
        </>
      );
    case 'hs-quiff':
      return (
        <>
          <path d={CAP} fill={colour} />
          <path d="M62 34 Q62 10 86 14 Q104 18 98 34 Q86 24 62 34Z" fill={colour} />
          <path d="M70 24 Q80 16 92 20" stroke={sheen} strokeWidth="1.6" fill="none" strokeLinecap="round" />
        </>
      );
    case 'hs-spikes':
      return (
        <>
          <path d={CAP} fill={colour} />
          <path
            d="M59 40 L56 22 L67 29 L69 13 L78 26 L85 11 L90 26 L101 16 L98 31 L106 28 L101 42 Q80 26 59 40Z"
            fill={colour}
          />
        </>
      );
    case 'hs-puffs':
      return (
        <>
          <circle cx="60" cy="28" r="13" fill={colour} />
          <circle cx="100" cy="28" r="13" fill={colour} />
          <path d={CAP} fill={colour} />
        </>
      );
    case 'hs-goldtips':
      return (
        <>
          <path d={SCALP} fill={colour} opacity="0.5" />
          <path d="M62 36 L61.5 23 Q62 16 70 16 L90 16 Q98 16 98.5 23 L98 36 Q80 31.5 62 36Z" fill={colour} />
          <path
            d="M61.5 24 Q62 15 70 15 L90 15 Q98 15 98.5 24 L93 20 L88 26 L83 19 L77 26 L72 19 L67 25 Z"
            fill="#ffd23f"
          />
        </>
      );
    case 'hs-flame':
      return (
        <>
          <path d={SCALP} fill={colour} opacity="0.35" />
          <path
            d="M68 36 Q60 20 70 12 Q70 22 76 20 Q72 10 82 3 Q82 14 90 14 Q88 20 94 20 Q96 28 90 36 Q80 32.5 68 36Z"
            fill="#ff5a1f"
          />
          <path d="M73 34 Q72 22 80 16 Q80 24 86 23 Q88 29 85 34 Q80 32 73 34Z" fill="#ffd23f" />
        </>
      );
    case 'hs-waves':
      return (
        <>
          <path d={CAP} fill={colour} />
          <path
            d="M68 33 Q71 31 74 33 T80 33 T86 33 T92 33 M71 29.5 Q74 27.5 77 29.5 T83 29.5 T89 29.5"
            stroke={sheen}
            strokeWidth="1.1"
            strokeLinecap="round"
            fill="none"
          />
        </>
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
    case 'zip':
      return (
        <g>
          <path d="M80 82 V143" stroke={top.trim} strokeWidth="2.2" />
          <path d="M55 96 Q62 84 72 81 M105 96 Q98 84 88 81" stroke={top.trim} strokeWidth="3" fill="none" />
        </g>
      );
    case 'hoodie':
      return (
        <g stroke={top.trim} fill="none">
          <path d="M75 86 V106 M85 86 V106" strokeWidth="1.6" />
          <path d="M64 138 L68 120 H92 L96 138" strokeWidth="2.2" />
        </g>
      );
    case 'galaxy':
      return (
        <g>
          <ellipse
            cx="80"
            cy="112"
            rx="34"
            ry="13"
            transform="rotate(-28 80 112)"
            fill="#8b5cf6"
            opacity="0.55"
          />
          <ellipse
            cx="88"
            cy="122"
            rx="20"
            ry="7"
            transform="rotate(-28 88 122)"
            fill="#33e1ff"
            opacity="0.45"
          />
          {[
            [62, 90],
            [96, 94],
            [70, 104],
            [90, 110],
            [64, 126],
            [100, 130],
            [78, 134],
            [84, 92],
          ].map(([x, y]) => (
            <circle key={`${x}-${y}`} cx={x} cy={y} r="1.2" fill="#ffffff" />
          ))}
        </g>
      );
    case 'tux':
      return (
        <g>
          <path d="M70 80 L80 122 L90 80 Z" fill="#ffffff" />
          <path d="M70 80 L77 112 L66 98 Z M90 80 L83 112 L94 98 Z" fill={top.trim} />
          <path d="M74 84 L80 88 L74 92 Z M86 84 L80 88 L86 92 Z" fill="#d62828" />
          <circle cx="80" cy="100" r="1.3" fill="#121216" />
          <circle cx="80" cy="109" r="1.3" fill="#121216" />
        </g>
      );
    case 'agbada':
      return (
        <g fill="none" stroke={top.trim}>
          <path d="M66 80 Q68 112 80 118 Q92 112 94 80" strokeWidth="3" />
          <path d="M71 82 Q73 104 80 108 Q87 104 89 82" strokeWidth="1.4" strokeDasharray="2 1.6" />
          <path d="M80 118 V143 M58 134 H102" strokeWidth="2" strokeDasharray="4 2" />
        </g>
      );
    case 'legend':
      return (
        <g fill={top.trim}>
          <path d="M54 130 L98 78 L104 86 L64 142 Z" opacity="0.9" />
          <path d="M69 98 l2.4 5 5.6 .8 -4 3.9 1 5.5 -5 -2.6 -5 2.6 1 -5.5 -4 -3.9 5.6 -.8 Z" />
          <path d="M56 137 H104" stroke={top.trim} strokeWidth="3" />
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
      {id === 'boot-wings' ? (
        <g fill="#ffffff" stroke="#e0b100" strokeWidth="0.8" strokeLinejoin="round">
          <path d="M57 188 Q46 186 44 174 Q50 180 53 178 Q52 183 60 184 Z" />
          <path d="M103 188 Q114 186 116 174 Q110 180 107 178 Q108 183 100 184 Z" />
        </g>
      ) : null}
      {id === 'boot-flame' ? (
        <path
          d="M54 194 L48 188 L56 190 L52 182 L64 190 Z M106 194 L112 188 L104 190 L108 182 L96 190 Z"
          fill="#ff8a00"
        />
      ) : null}
    </>
  );
};

/** Trousers that reach the ankle, with their colour. */
const LONG_BOTTOMS: Readonly<Record<string, string>> = {
  'bot-joggers': '#6b7280',
  'bot-track': '#14213d',
  'bot-tailored': '#2b2b2b',
  'bot-galaxy': '#1b1145',
  'bot-royal': '#4c1d95',
};

/** Shorts, with their colour. The club's shorts take the club's colour instead. */
const SHORT_BOTTOMS: Readonly<Record<string, string>> = {
  'bot-cargo': '#b08d57',
  'bot-denim': '#3f6e9a',
  'bot-gold': '#e0b100',
  'bot-camo': '#5b6b3a',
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
        {id === 'bot-galaxy'
          ? [
              [64, 150],
              [72, 170],
              [92, 158],
              [98, 178],
              [66, 184],
            ].map(([x, y]) => <circle key={`${x}-${y}`} cx={x} cy={y} r="1.4" fill="#33e1ff" />)
          : null}
        {id === 'bot-royal' ? (
          <path d="M58 183 H75 M85 183 H102" stroke="#ffd23f" strokeWidth="4" strokeDasharray="4 1.5" />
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
      {id === 'bot-camo' ? (
        <g fill="#2f3b1c">
          <ellipse cx="65" cy="146" rx="6" ry="3.5" />
          <ellipse cx="94" cy="142" rx="7" ry="3" />
          <ellipse cx="71" cy="162" rx="5" ry="3" />
          <ellipse cx="92" cy="159" rx="6" ry="4" />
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
    case 'ex-beanie': {
      const brow = Math.max(hairTop + 14, 30);
      return (
        <g>
          <path
            d={`M59 ${brow} Q59 ${brow - 22} 80 ${brow - 22} Q101 ${brow - 22} 101 ${brow} Z`}
            fill="#b8282b"
          />
          <rect x="58" y={brow - 5} width="44" height="7" rx="3" fill="#8f1d20" />
        </g>
      );
    }
    case 'ex-headphones':
      return (
        <g>
          <path
            d={`M55 52 Q52 ${hairTop - 4} 80 ${hairTop - 4} Q108 ${hairTop - 4} 105 52`}
            fill="none"
            stroke="#1b1b1f"
            strokeWidth="4.5"
          />
          <rect x="49" y="44" width="11" height="19" rx="5" fill="#d62828" />
          <rect x="100" y="44" width="11" height="19" rx="5" fill="#d62828" />
        </g>
      );
    case 'ex-halo':
      return (
        <g fill="none">
          <ellipse
            cx="80"
            cy={Math.max(hairTop - 8, 6)}
            rx="23"
            ry="5.5"
            stroke="#ffe98a"
            strokeWidth="7"
            opacity="0.35"
          />
          <ellipse cx="80" cy={Math.max(hairTop - 8, 6)} rx="23" ry="5.5" stroke="#ffd23f" strokeWidth="3" />
        </g>
      );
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
    case 'ex-goldshades':
      return (
        <g stroke="#e0b100" strokeWidth="1.8">
          <path d="M57.5 49 L63 49 M97 49 L102.5 49 M77 49 Q80 47 83 49" fill="none" />
          <path
            d="M62 47 H78 Q77 58 70 58 Q63 58 62 47 Z M82 47 H98 Q97 58 90 58 Q83 58 82 47 Z"
            fill="#7a5200"
          />
          <path d="M66 50 L70 49 M86 50 L90 49" stroke="#fff3b0" strokeLinecap="round" />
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
    case 'ex-medal':
      return (
        <g>
          <path d="M70 80 L80 104 L90 80" stroke="#1d4ed8" strokeWidth="5" fill="none" />
          <circle cx="80" cy="108" r="8" fill="#ffd23f" stroke="#b38f00" strokeWidth="1.6" />
          <text x="80" y="111" textAnchor="middle" fontSize="8" fontWeight="800" fill="#6b5200">
            1
          </text>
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

/** Right hand: a golden trophy. */
const TrophyPiece = () => (
  <g fill="#ffd23f" stroke="#a87f00" strokeWidth="1.2" strokeLinejoin="round">
    <path d="M99 112 H121 Q121 128 113 131 V137 H118 V143 H102 V137 H107 V131 Q99 128 99 112 Z" />
    <path d="M99 115 Q92 116 94 122 Q96 126 101 125 M121 115 Q128 116 126 122 Q124 126 119 125" fill="none" />
    <circle cx="109" cy="136" r="5" stroke="none" opacity="0" />
  </g>
);

/** Behind the body: a cape or a pair of wings. */
const BackExtra = ({ id }: { readonly id: string }) => {
  switch (id) {
    case 'ex-cape':
      return (
        <g>
          <path d="M60 84 L100 84 L134 184 Q108 172 80 182 Q52 172 26 184 Z" fill="#b8282b" />
          <path d="M26 184 Q52 172 80 182 Q108 172 134 184" stroke="#ffd23f" strokeWidth="4" fill="none" />
        </g>
      );
    case 'ex-wings':
      return (
        <g fill="#ffd23f" stroke="#a87f00" strokeWidth="1.4" strokeLinejoin="round">
          <path d="M62 96 Q30 56 6 62 Q18 72 14 80 Q24 82 20 94 Q32 94 30 108 Q42 104 44 120 Q54 108 62 118 Z" />
          <path d="M98 96 Q130 56 154 62 Q142 72 146 80 Q136 82 140 94 Q128 94 130 108 Q118 104 116 120 Q106 108 98 118 Z" />
        </g>
      );
    default:
      return null;
  }
};

/** Right wrist: a match watch. */
const WatchPiece = ({ isDiamond }: { readonly isDiamond: boolean }) => (
  <g>
    <rect x="103" y="123.5" width="12" height="5.5" rx="1.5" fill={isDiamond ? '#dbeafe' : '#1b1b1b'} />
    <circle
      cx="109"
      cy="126.25"
      r={isDiamond ? 4.4 : 3.4}
      fill="#0b0b0b"
      stroke={isDiamond ? '#7dd3fc' : '#c0c6cf'}
      strokeWidth={isDiamond ? 2 : 1}
    />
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
  const held = wornIn(outfit.extras, 'hand');
  const back = wornIn(outfit.extras, 'back');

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

      <BackExtra id={back} />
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
        {wrist === 'ex-watch' || wrist === 'ex-goldwatch' ? (
          <WatchPiece isDiamond={wrist === 'ex-goldwatch'} />
        ) : null}
        {held === 'ex-trophy' ? <TrophyPiece /> : null}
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
