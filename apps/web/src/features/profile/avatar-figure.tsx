'use client';

import { clubByName, extraById, HAIR_COLOURS, SKIN_TONES, type ExtraZone, type Outfit } from '@hunch/scoring';
import { useId, type CSSProperties, type ReactNode } from 'react';
import { cn } from '@/lib/cn';
import { clubLogoFor } from '@/lib/football-logos';
import { kitLogoFor } from '@/lib/kit-logos';
import { Earrings, Ears, Face, headPath, jawProfile, type FacePart } from './avatar-face';
import { HAIR_TOP, HairBack, HairFront } from './avatar-hair';
import { INK, isLight, shade } from './avatar-paint';

/**
 * The player's character, drawn from their outfit: an outlined, softly shaded
 * cartoon person on a 160 × 200 canvas. The backdrop fills it, and crops zoom in
 * on one part so a wardrobe tile shows the piece on the player's own character.
 *
 * The head and the upper body are drawn on their own, larger grids and scaled into
 * place (HEAD_PLACE, BODY_PLACE), so hair, hats and shirt details share one set of
 * coordinates. Legs and feet are drawn straight onto the canvas.
 */

export type AvatarCrop = 'full' | 'face' | 'head' | 'upper' | 'top' | 'bottom' | 'feet';

const VIEW_BOXES: Readonly<Record<AvatarCrop, string>> = {
  full: '0 0 160 200',
  face: '55 22 50 50',
  head: '42 2 76 76',
  upper: '30 0 100 100',
  top: '36 54 88 78',
  bottom: '37 108 86 86',
  feet: '44 150 72 50',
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

/** Puts the head grid (chin at 80,76) and the upper-body grid (collar at 80,79) on the canvas. */
const HEAD_PLACE = 'translate(80 64) scale(0.9) translate(-80 -76)';
const BODY_PLACE = 'translate(80 68.5) scale(0.86 0.84) translate(-80 -79)';
/** A woman's shoulders and ribcage are narrower than a man's; only her hips flare out to match. */
const FEMALE_BODY_PLACE = 'translate(80 68.5) scale(0.78 0.84) translate(-80 -79)';
/** Her arms hang closer in to the body. */
const FEMALE_ARMS = 'translate(80 0) scale(0.9 1) translate(-80 0)';

const TORSO =
  'M56 90 C58 83 65 80.5 72 78 L88 78 C95 80.5 102 83 104 90 C102.5 104 101 112 101.5 122 L103 140 Q103 143 100 143 L60 143 Q57 143 57 140 L58.5 122 C59 112 57.5 104 56 90 Z';

/** The female shape: slimmer shoulders and a waist. Hips line up with the same bottoms. */
const FEMALE_TORSO =
  'M59 90 C60.5 83 66 80.5 72 78 L88 78 C94 80.5 99.5 83 101 90 C101.5 97 100.5 102 99 106 C97 111 96 115 96 119 C96 128 103.5 134 105.5 141 Q105.5 143 102.5 143 L57.5 143 Q54.5 143 54.5 141 C56.5 134 64 128 64 119 C64 115 63 111 61 106 C59.5 102 58.5 97 59 90 Z';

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

/** The left arm's outlines on the body grid; the right arm is the same drawing mirrored. */
const SLEEVE_SHORT =
  'M73 77.4 C65 78.6 56 80 50.6 85.4 C46.2 89.6 45 95 44.8 100 L43.8 107.5 Q50 111 56.6 108.5 L59 96 L66 84 Z';
const SLEEVE_LONG =
  'M73 77.4 C65 78.6 56 80 50.6 85.4 C46.2 89.6 45 95 44.8 100 L45.6 130 Q50 132.5 55.4 130 L59 96 L66 84 Z';
type HandKind = 'relaxed' | 'fist' | 'open';

/**
 * The hands, each drawn as a left hand hanging down from the wrist; the right arm mirrors it, so
 * thumbs sit towards the body. The relaxed one is open side on, curled as if round a cup, traced
 * from a reference picture. A raised arm turns the open hand to point up.
 */
const HANDS: Readonly<
  Record<
    HandKind,
    {
      /** From one side of the wrist round the hand to the other. */
      readonly outline: string;
      /** Finger parts, joints and the ball of the thumb. */
      readonly creases: string;
      /** Shaded hollow, or nothing. */
      readonly hollow: string;
      /** Light catching the back of the hand. */
      readonly light: string;
      /** Fingernails: centre, half width, half height and tilt. */
      readonly nails: readonly (readonly [number, number, number, number, number])[];
    }
  >
> = {
  relaxed: {
    outline:
      'C46 132.2 44.6 135.4 44.6 139 C44.6 144 46.6 148.6 50 151.2 C51 152 53 151.6 53.4 150 C55 150.2 56 149 55.6 147.6 C57 147.2 57.2 145.2 55.8 144.4 C54.6 143.8 52.6 144 51 143.2 C49.4 142.2 48.8 140.6 49.2 138.8 C49.8 136.8 50.8 135.8 51.8 135.8 C53 136 53.4 138.4 54 140.8 C54.4 142.6 55.8 143 56.8 142.2 C58 141 57.8 138.4 57 136.2 C56.2 133.8 55 132 54.2 129.4',
    creases:
      'M55.6 147.6 C53.4 147.6 50.8 146.6 48.6 144.6 M53.4 150 C51.6 149.8 49.6 148.8 48.2 147.4 M54.4 138.6 Q55.6 139.4 57.3 138.4 M49.6 133.2 C48 135.6 47.6 138.6 48.2 141.2',
    hollow:
      'M51.8 135.8 C49.8 135.2 47.8 137.6 47.8 140.4 C47.8 142.4 49.2 143.4 51 143.2 C49.4 142.2 48.8 140.6 49.2 138.8 C49.8 136.8 50.8 135.8 51.8 135.8 Z',
    light: 'M46.4 135 C45.6 137.8 45.6 141.4 46.8 144.6',
    nails: [
      [56.2, 141, 0.7, 1.05, -30],
      [55, 146, 1.1, 0.6, 15],
    ],
  },
  fist: {
    outline:
      'C46 132 44.6 135 44.8 138.6 C45 142.6 47.6 145.8 51.2 146 C54.6 146.2 57.4 144 57.6 140.6 C57.8 137.2 56.4 133.6 54.2 129.4',
    creases: 'M45.4 140.2 Q50.6 142.4 57.4 140.2 M46.4 143.4 Q51 145 56.8 143 M52 133 Q56.6 134.6 57 139.6',
    hollow: '',
    light: 'M46 134.5 C45.4 137.4 45.6 140 46.6 142.4',
    nails: [],
  },
  open: {
    outline:
      'C46.2 131.4 44.8 133.4 44.8 136.2 L44.1 145.4 Q44.5 148 46.4 145.2 L47 138.4 L47.3 148.2 Q47.8 150.6 49.4 148 L49.7 138.8 L51 149.4 Q51.6 151.8 53 149.2 L52.4 138.8 L56 147.8 Q56.9 150 58 147.4 L55.4 137.8 L60.4 141 Q62 142.4 61 139.8 L57.6 133.6 C56.2 131.8 54.8 130.6 54.2 129.4',
    creases: 'M48 133.6 Q51.2 135.6 54.4 133.2 M47 138.4 V141.4 M49.7 138.8 V141.8 M52.4 138.8 V141.8',
    hollow: '',
    light: 'M46.2 133.4 C45.6 135 45.8 136.6 46.2 137.4',
    nails: [],
  },
};

/** The forearm, narrowing to the wrist. */
const WRIST_IN = 'M44.8 104 C44.4 113 46.4 121 47.4 129.4';
const WRIST_OUT = 'C54.8 121 56.6 113 56.2 104 Z';
/** Forearm and hand as one shape, so no line crosses the wrist. */
const bareArm = (kind: HandKind): string => `${WRIST_IN} ${HANDS[kind].outline} ${WRIST_OUT}`;
/** The forearm with no hand, for an arm that goes behind the back. */
const ARM_ONLY = `${WRIST_IN} L54.2 129.4 ${WRIST_OUT}`;
/** The hand alone, to come out of a long sleeve. */
const bareHand = (kind: HandKind): string => `M47.2 126 L47.4 129.4 ${HANDS[kind].outline} L54.4 126 Z`;

/** The shading and lines on a hand. Gloves get no nails. */
const HandDetails = ({
  kind,
  colour,
  hasNails,
}: {
  readonly kind: HandKind;
  readonly colour: string;
  readonly hasNails: boolean;
}) => {
  const hand = HANDS[kind];
  return (
    <>
      {hand.hollow ? <path d={hand.hollow} fill={shade(colour, -0.3)} stroke="none" opacity="0.5" /> : null}
      <path
        d={hand.light}
        fill="none"
        stroke="#ffffff"
        strokeWidth="1.1"
        strokeLinecap="round"
        opacity="0.25"
      />
      <path d={hand.creases} fill="none" strokeWidth="0.55" strokeLinecap="round" opacity="0.65" />
      {hasNails
        ? hand.nails.map(([x, y, rx, ry, tilt]) => (
            <ellipse
              key={`${x}-${y}`}
              cx={x}
              cy={y}
              rx={rx}
              ry={ry}
              transform={`rotate(${tilt} ${x} ${y})`}
              fill={shade(colour, 0.38)}
              strokeWidth="0.3"
            />
          ))
        : null}
    </>
  );
};

/** Where an arm turns on the body grid (the left arm; the right mirrors it), and how round the joint is. */
const SHOULDER_X = 54.6;
const SHOULDER_Y = 88;
/** Where the sleeve is cut for the swinging part: lower than the joint, where its edge runs straight down. */
const RAISED_CUT = { y: 94, x: 52.7, r: 7.5 } as const;
/** What one arm does: how far it swings out from the shoulder, in degrees, and its hand. */
type ArmPose = { readonly angle: number; readonly hand: HandKind | 'hidden' };

const RELAXED: ArmPose = { angle: 8, hand: 'relaxed' };
const FIST: ArmPose = { angle: 8, hand: 'fist' };
/** Arms pulled in behind the back, as a defender in a free-kick wall keeps them. */
const BEHIND: ArmPose = { angle: -18, hand: 'hidden' };
const RAISED: ArmPose = { angle: 155, hand: 'open' };

/** The left and right arm, as the viewer sees them, for each pose. */
const POSES: Readonly<Record<string, { readonly left: ArmPose; readonly right: ArmPose }>> = {
  'ps-relaxed': { left: RELAXED, right: RELAXED },
  'ps-fist': { left: FIST, right: FIST },
  'ps-wall': { left: BEHIND, right: BEHIND },
  'ps-wave': { left: RELAXED, right: RAISED },
  'ps-cheer': { left: RAISED, right: RAISED },
};

const poseFor = (id: string) => POSES[id] ?? { left: RELAXED, right: RELAXED };

/** The turn that puts an arm in its pose, about the shoulder. */
const armTurn = (side: 'left' | 'right', pose: ArmPose): string =>
  side === 'left'
    ? `rotate(${pose.angle} ${SHOULDER_X} ${SHOULDER_Y})`
    : `rotate(${-pose.angle} ${160 - SHOULDER_X} ${SHOULDER_Y})`;

/**
 * The same turn as a CSS transform, so an arm that changes pose swings there instead of
 * jumping: keepers lift their arms, kickers throw them up.
 */
const swing = (side: 'left' | 'right', pose: ArmPose, isSleeveOnly = false): CSSProperties => {
  const angle = isSleeveOnly && pose.hand === 'hidden' ? 0 : pose.angle;
  const x = side === 'left' ? SHOULDER_X : 160 - SHOULDER_X;
  const degrees = side === 'left' ? angle : -angle;
  return {
    transform: `translate(${x}px, ${SHOULDER_Y}px) rotate(${degrees}deg) translate(${-x}px, ${-SHOULDER_Y}px)`,
    transformOrigin: '0 0',
    transition: 'transform var(--arm-ms, 320ms) cubic-bezier(0.3, 0.8, 0.3, 1)',
  };
};

const Arm = ({
  side,
  pose,
  top,
  skin,
  hand,
  uid,
}: {
  readonly side: 'left' | 'right';
  readonly pose: ArmPose;
  readonly top: TopStyle;
  readonly skin: string;
  readonly hand: string;
  readonly uid: string;
}) => {
  const isLeft = side === 'left';
  const isRaised = pose.angle >= 90;
  const cut = RAISED_CUT;
  const mirror = isLeft ? undefined : 'matrix(-1 0 0 1 160 0)';
  const sleeve = top.longSleeves ? SLEEVE_LONG : SLEEVE_SHORT;
  const round = `url(#${uid}-round)`;
  const kind = pose.hand === 'hidden' ? null : pose.hand;
  const isGloved = hand !== skin;
  return (
    <>
      <clipPath id={`${uid}-${side}-below-shoulder`}>
        <path
          d={`M${cut.x - cut.r} 200 L${cut.x - cut.r} ${cut.y} A${cut.r} ${cut.r} 0 0 1 ${cut.x + cut.r} ${cut.y} L${cut.x + cut.r} 200 Z`}
        />
      </clipPath>
      <g style={swing(side, pose)}>
        <g transform={mirror} stroke={INK} strokeWidth="0.9" strokeLinejoin="round">
          {top.longSleeves || isGloved ? null : (
            <>
              <path d={kind ? bareArm(kind) : ARM_ONLY} fill={skin} />
              <path d={kind ? bareArm(kind) : ARM_ONLY} fill={round} stroke="none" />
            </>
          )}
          {/* Gloves are their own piece, worn over the forearm. */}
          {isGloved && !top.longSleeves ? <path d={ARM_ONLY} fill={skin} /> : null}
          {kind && (top.longSleeves || isGloved) ? <path d={bareHand(kind)} fill={hand} /> : null}
          {kind ? <HandDetails kind={kind} colour={hand} hasNails={!isGloved} /> : null}
        </g>
      </g>
      {/* A raised arm swings only the sleeve below the shoulder, ending in a round joint, so the
          sleeve's inner corners never poke out past the torso. */}
      <g style={swing(side, pose, !isRaised)}>
        <g transform={mirror} stroke={INK} strokeWidth="0.9" strokeLinejoin="round">
          <g clipPath={isRaised ? `url(#${uid}-${side}-below-shoulder)` : undefined}>
            <path d={sleeve} fill={top.base} />
            <path d={sleeve} fill={`url(#${uid}-sleeve)`} stroke="none" />
          </g>
          {isRaised ? (
            <path
              d={`M${cut.x - cut.r} ${cut.y} A${cut.r} ${cut.r} 0 0 1 ${cut.x + cut.r} ${cut.y}`}
              fill="none"
              strokeLinecap="round"
            />
          ) : null}
          {top.isKit && !top.longSleeves ? (
            <path d="M44.2 103.5 Q50 107 57.2 104.5" stroke={top.trim} strokeWidth="2.6" fill="none" />
          ) : null}
          {top.longSleeves ? (
            <path d="M45.5 128 Q50 130.5 55.5 128" stroke={top.trim} strokeWidth="3.6" fill="none" />
          ) : null}
        </g>
      </g>
    </>
  );
};

const LEG =
  'M62 140 C61 154 64.5 160 63.8 168 C63 176 65.5 182 66 190 L73 190 C74 180 76.6 174 76 166 C75.4 158 77.8 150 77.6 140 Z';

/** A woman's legs are drawn narrower, round the middle of each leg. */
const SLIM_LEG = 'translate(69.5 0) scale(0.8 1) translate(-69.5 0)';
/** And her feet are smaller, anchored to the ground between them. */
const SLIM_FEET = 'translate(80 196) scale(0.86 0.93) translate(-80 -196)';

const Legs = ({
  outfit,
  skin,
  socks,
  uid,
  isFemale,
}: {
  readonly outfit: Outfit;
  readonly skin: string;
  readonly socks: string;
  readonly uid: string;
  readonly isFemale: boolean;
}) => {
  const longBottoms = LONG_BOTTOMS[outfit.bottom] !== undefined;
  const showSocks = !longBottoms || outfit.boots === 'boot-slides';
  const sides = [undefined, 'matrix(-1 0 0 1 160 0)'];
  return (
    <g stroke={INK} strokeWidth="0.9" strokeLinejoin="round">
      {sides.map((transform) => (
        <g key={transform ?? 'left'} transform={transform}>
          <g transform={isFemale ? SLIM_LEG : undefined}>
            {longBottoms ? null : (
              <>
                <path d={LEG} fill={skin} />
                <path d={LEG} fill={`url(#${uid}-round)`} stroke="none" />
                <path d="M67 163 Q70 165 73 163" fill="none" stroke={shade(skin, -0.3)} />
              </>
            )}
            {showSocks ? <path d="M64.2 172 L75.2 172 L74 190 L65 190 Z" fill={socks} /> : null}
          </g>
        </g>
      ))}
    </g>
  );
};

const Boots = ({
  id,
  socks,
  isFemale,
}: {
  readonly id: string;
  readonly socks: string;
  readonly isFemale: boolean;
}) => {
  const boot = BOOTS[id] ?? BOOTS['boot-black'];
  if (!boot) return null;
  const left =
    'M75.5 185 L76.5 192 Q76.5 196 72 196 L57 196 Q52 196 53 192 Q54.5 187.5 63 186 Q69 182.5 75.5 185 Z';
  const right =
    'M84.5 185 L83.5 192 Q83.5 196 88 196 L103 196 Q108 196 107 192 Q105.5 187.5 97 186 Q91 182.5 84.5 185 Z';
  const Fit = ({ children }: { readonly children: ReactNode }) => (
    <g transform={isFemale ? SLIM_FEET : undefined}>{children}</g>
  );
  if (id === 'boot-slides') {
    return (
      <Fit>
        <path d={left} fill={socks} />
        <path d={right} fill={socks} />
        <rect x="58" y="187" width="17" height="5" rx="2" fill={boot.base} />
        <rect x="85" y="187" width="17" height="5" rx="2" fill={boot.base} />
        <rect x="52" y="195" width="25" height="2.6" rx="1.3" fill={boot.sole} />
        <rect x="83" y="195" width="25" height="2.6" rx="1.3" fill={boot.sole} />
        <path d="M64 189.5 h5 M91 189.5 h5" stroke={boot.flash} strokeWidth="1.2" strokeLinecap="round" />
      </Fit>
    );
  }
  return (
    <Fit>
      <path d={left} fill={boot.base} stroke={INK} strokeWidth="1" />
      <path d={right} fill={boot.base} stroke={INK} strokeWidth="1" />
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
    </Fit>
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

const LONG_LEGS =
  'M60.5 117 L99.5 117 C102 134 101 150 103 166 C104 174 104.5 180 104 187 Q94 191.5 83.5 188 C83 172 81.5 152 80 137 C78.5 152 77 172 76.5 188 Q66 191.5 56 187 C55.5 180 56 174 57 166 C59 150 58 134 60.5 117 Z';
/** The same trousers and shorts, with slimmer legs. The waist and hips stay where they are. */
const SLIM_LONG_LEGS =
  'M60.5 117 L99.5 117 C101.5 134 100 150 101.5 166 C102.5 174 102.5 180 102 187 Q94 190.5 84.5 188 C84 172 82.5 152 80 137 C77.5 152 76 172 75.5 188 Q66 190.5 58 187 C57.5 180 57.5 174 58.5 166 C60 150 58.5 134 60.5 117 Z';
const SLIM_SHORT_LEGS =
  'M60.5 117 L99.5 117 C100.8 128 101.5 140 102 152 Q93 155 83 152.5 L80 135 L77 152.5 Q67 155 58 152 C58.5 140 59.3 128 60.5 117 Z';
const SHORT_LEGS =
  'M60.5 117 L99.5 117 C101 128 102 140 103 152 Q93 156 83 153 L80 135 L77 153 Q67 156 57 152 C58 140 59 128 60.5 117 Z';

const bottomColour = (id: string, club: string): string =>
  LONG_BOTTOMS[id] ?? SHORT_BOTTOMS[id] ?? (isLight(club) ? '#1f2a44' : '#ffffff');

type BottomsProps = {
  readonly id: string;
  readonly club: string;
  readonly uid: string;
  readonly kitNumber: number | null;
  readonly crest: string | undefined;
  readonly isFemale: boolean;
  /** Tucked in: the waist is under a belt, so the crease just below it is left out. */
  readonly isTucked?: boolean;
};

/** The club crest over the heart. Without a crest file, a plain dot. */
const ChestBadge = ({ trim, crest }: { readonly trim: string; readonly crest: string | undefined }) =>
  crest ? (
    <g>
      <image href={crest} x="85" y="90" width="12.5" height="12.5" preserveAspectRatio="xMidYMid meet" />
    </g>
  ) : (
    <circle cx="91.5" cy="96" r="4.2" fill={trim} opacity="0.92" />
  );

type BrandMarkProps = {
  readonly brand: string;
  /** The box the mark fits into. */
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
  /** The kit colour it's printed on, which decides white or dark ink. */
  readonly base: string;
  readonly uid: string;
  /** A second, smaller line under the name when there is no logo. */
  readonly tagline?: string | undefined;
  /** Makers print in capitals; sponsors keep their own spelling. */
  readonly isMaker?: boolean;
};

/** A brand printed on the kit: its logo in one ink colour, or its name when we hold no logo file. */
const BrandMark = ({ brand, x, y, width, height, base, uid, tagline, isMaker = false }: BrandMarkProps) => {
  const logo = kitLogoFor(brand);
  const isDark = isLight(base);
  const ink = isDark ? '#1f2a44' : '#ffffff';
  if (logo) {
    const filter = `url(#${uid}-${isDark ? 'ink-dark' : 'ink-light'})`;
    if (!logo.label) {
      return (
        <image
          href={logo.src}
          x={x}
          y={y}
          width={width}
          height={height}
          preserveAspectRatio="xMidYMid meet"
          filter={filter}
          opacity="0.95"
        />
      );
    }
    // An icon-only logo gets the brand's name beside it, like the printed lockup.
    const gap = height * 0.1;
    const fontSize = height * 0.56;
    const textWidth = Math.min(width - height - gap, logo.label.length * fontSize * 0.6);
    const left = x + (width - (height + gap + textWidth)) / 2;
    const iconX = logo.labelFirst ? left + textWidth + gap : left;
    const textX = logo.labelFirst ? left : left + height + gap;
    return (
      <g opacity="0.95">
        <image
          href={logo.src}
          x={iconX}
          y={y}
          width={height}
          height={height}
          preserveAspectRatio="xMidYMid meet"
          filter={filter}
        />
        <text
          x={textX}
          y={y + height * 0.66}
          fontFamily="var(--font-hero), Arial Black, sans-serif"
          fontSize={fontSize}
          fontWeight="800"
          fill={ink}
          textLength={textWidth}
          lengthAdjust="spacingAndGlyphs"
        >
          {logo.label}
        </text>
      </g>
    );
  }
  const label = brand === 'New Balance' ? 'NB' : isMaker ? brand.toUpperCase() : brand;
  if (tagline) {
    // The name over a smaller line, like "Emirates / FLY BETTER", with no logo.
    return (
      <g fill={ink} fontFamily="var(--font-hero), Arial Black, sans-serif" fontWeight="800">
        <text
          x={x + width / 2}
          y={y + height * 0.56}
          textAnchor="middle"
          fontSize={height * 0.6}
          textLength={Math.min(width, label.length * height * 0.36)}
          lengthAdjust="spacingAndGlyphs"
        >
          {label}
        </text>
        <text
          x={x + width / 2}
          y={y + height * 0.98}
          textAnchor="middle"
          fontSize={height * 0.34}
          letterSpacing="0.4"
          textLength={Math.min(width * 0.7, tagline.length * height * 0.24)}
          lengthAdjust="spacingAndGlyphs"
        >
          {tagline.toUpperCase()}
        </text>
      </g>
    );
  }
  return (
    <text
      x={x + width / 2}
      y={y + height * 0.72}
      textAnchor="middle"
      fontFamily="var(--font-hero), Arial Black, sans-serif"
      fontSize={height * 0.7}
      fontWeight="800"
      fill={ink}
      textLength={Math.min(width, label.length * height * 0.5)}
      lengthAdjust="spacingAndGlyphs"
    >
      {label}
    </text>
  );
};

/** Their favourite number, printed on the front of the club shorts like a real kit. */
const ShortsNumber = ({ value, base }: { readonly value: number; readonly base: string }) => (
  <text
    x="68"
    y="149"
    textAnchor="middle"
    fontFamily="var(--font-hero), Arial Black, sans-serif"
    fontSize={value > 9 ? 12 : 14}
    fontWeight="800"
    fill={isLight(base) ? '#1f2a44' : '#ffffff'}
    stroke={isLight(base) ? '#ffffff' : '#1f2a44'}
    strokeWidth="0.35"
    paintOrder="stroke"
  >
    {value}
  </text>
);

const Bottoms = ({ id, club, uid, kitNumber, crest, isFemale, isTucked = false }: BottomsProps) => {
  const long = LONG_BOTTOMS[id];
  const base = bottomColour(id, club);
  const outline = long ? (isFemale ? SLIM_LONG_LEGS : LONG_LEGS) : isFemale ? SLIM_SHORT_LEGS : SHORT_LEGS;
  const fold = shade(base, isLight(base) ? -0.2 : -0.35);
  return (
    <>
      <path d={outline} fill={base} stroke={INK} strokeWidth="1" strokeLinejoin="round" />
      <path d={outline} fill={`url(#${uid}-round)`} />
      <path
        d={isTucked ? 'M80 123 V135' : 'M61 121.5 Q80 124 99 121.5 M80 123 V135'}
        stroke={fold}
        strokeWidth="1"
        fill="none"
      />
      {long ? (
        <path
          d="M61 160 Q68 163 72 158 M99 160 Q92 163 88 158 M58.5 180 Q66 184 74 181 M101.5 180 Q94 184 86 181 M66 130 Q68 140 65 148 M94 130 Q92 140 95 148"
          stroke={fold}
          strokeWidth="1.1"
          strokeLinecap="round"
          fill="none"
        />
      ) : (
        <path d="M64 136 Q68 140 74 138 M96 136 Q92 140 86 138" stroke={fold} strokeWidth="1" fill="none" />
      )}
      {id === 'bot-track' ? (
        <path
          d="M63 121 C61 140 61 160 59.5 186 M97 121 C99 140 99 160 100.5 186"
          stroke="#ffffff"
          strokeWidth="2"
          fill="none"
        />
      ) : null}
      {id === 'bot-tailored' ? (
        <path d="M68 126 L66.5 187 M92 126 L93.5 187" stroke="#5a5a5a" strokeWidth="1.2" />
      ) : null}
      {id === 'bot-galaxy'
        ? [
            [66, 133],
            [71, 158],
            [92, 143],
            [97, 170],
            [64, 176],
          ].map(([x, y]) => <circle key={`${x}-${y}`} cx={x} cy={y} r="1.4" fill="#33e1ff" />)
        : null}
      {id === 'bot-royal' ? (
        <path
          d="M57 183 Q66 187 76 184 M84 184 Q94 187 103 183"
          stroke="#ffd23f"
          strokeWidth="4"
          strokeDasharray="4 1.5"
          fill="none"
        />
      ) : null}
      {id === 'bot-joggers' ? (
        <>
          <path
            d="M57 183 Q66 188 76.3 184.5 M83.7 184.5 Q94 188 103 183"
            stroke={shade(base, -0.2)}
            strokeWidth="6"
            fill="none"
          />
          <path
            d="M77 122 L76 131 M83 122 L84 131"
            stroke="#e5e7eb"
            strokeWidth="1.2"
            strokeLinecap="round"
          />
        </>
      ) : null}
      {id === 'bot-cargo' ? (
        <g fill={shade(base, -0.18)} stroke={INK} strokeWidth="0.6">
          <rect x="59" y="136" width="10" height="11" rx="1.5" />
          <rect x="91" y="136" width="10" height="11" rx="1.5" />
        </g>
      ) : null}
      {id === 'bot-camo' ? (
        <g fill="#2f3b1c">
          <ellipse cx="68" cy="129" rx="6" ry="3.5" />
          <ellipse cx="92" cy="126" rx="7" ry="3" />
          <ellipse cx="70" cy="147" rx="5" ry="3" />
          <ellipse cx="92" cy="143" rx="6" ry="4" />
        </g>
      ) : null}
      {id === 'bot-denim' ? (
        <path
          d="M64 124 L62 150 M96 124 L98 150"
          stroke="#2a4d73"
          strokeWidth="1.2"
          strokeDasharray="2 1.6"
        />
      ) : null}
      {long || SHORT_BOTTOMS[id] ? null : (
        <path d="M61.5 121 L59 151 M98.5 121 L101 151" stroke={club} strokeWidth="2.4" />
      )}
      {id === 'bot-club' && crest ? (
        <image href={crest} x="88" y="140.5" width="9.5" height="9.5" preserveAspectRatio="xMidYMid meet" />
      ) : null}
      {id === 'bot-club' && kitNumber !== null ? <ShortsNumber value={kitNumber} base={base} /> : null}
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
          <path d="M86 88 L95 88 L97 111 L88 113 Z" fill={club} stroke={INK} strokeWidth="1" />
          <path d="M64 78 Q80 92 96 78 L98 87 Q80 99 62 87 Z" fill={club} stroke={INK} strokeWidth="1" />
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
    <path d="M45 93.5 Q50 96.8 58 93.2 L57.6 99.2 Q50 102.8 44.4 99.6 Z" fill="#ffd23f" />
    {/* Squeezed, as it's on the side of the arm. */}
    <text
      transform="translate(48 99.7) scale(0.6 1)"
      textAnchor="middle"
      fontSize="5.6"
      fontWeight="800"
      fill="#1c1600"
    >
      C
    </text>
  </g>
);

/** Left wrist: a sweatband, curving round the arm. */
const SweatbandPiece = ({ club }: { readonly club: string }) => (
  <g>
    <path
      d="M46.4 123.4 Q50.7 125.8 55 123.4 L54.7 127.8 Q50.7 130.2 46.9 127.8 Z"
      fill="#ffffff"
      stroke={club}
      strokeWidth="0.9"
      strokeLinejoin="round"
    />
    <path d="M46.7 125.7 Q50.7 128 54.8 125.7" fill="none" stroke={club} strokeWidth="1" />
  </g>
);

/** Right hand: a golden trophy. */
const TrophyPiece = () => (
  <g fill="#ffd23f" stroke="#a87f00" strokeWidth="1.2" strokeLinejoin="round">
    <path d="M98 111 H120 Q120 127 111 130 V150 H116 V155 H102 V150 H107 V130 Q98 127 98 111 Z" />
    <path d="M98 114 Q91 115 93 121 Q95 125 100 124 M120 114 Q127 115 125 121 Q123 125 118 124" fill="none" />
  </g>
);

/**
 * Where the trophy goes, on top of the hand. Held at the side it stays as drawn; in a raised hand
 * it stands upright on the palm, smaller so it fits above the head.
 */
const trophyPlace = (pose: ArmPose): string | undefined =>
  pose.angle > 90 ? 'translate(119.4 49) scale(0.55) translate(-109 -155)' : armTurn('right', pose);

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

/**
 * Right wrist: a match watch seen side on, like the hand. The strap curves round the arm and the
 * case stands out from the back of the wrist, its face turned away from the viewer.
 */
const WatchPiece = ({ isDiamond }: { readonly isDiamond: boolean }) => (
  <g strokeLinejoin="round">
    <path
      d="M105.2 123.4 Q109.3 125.6 113.4 123.4 L113.1 127.4 Q109.3 129.6 105.6 127.4 Z"
      fill={isDiamond ? '#dbeafe' : '#1b1b1b'}
      stroke={INK}
      strokeWidth="0.5"
    />
    <rect
      x="112.4"
      y="121.6"
      width="3.2"
      height="8"
      rx="1.5"
      fill={isDiamond ? '#7dd3fc' : '#c0c6cf'}
      stroke={INK}
      strokeWidth="0.6"
    />
    {/* The edge of the glass and the winder. */}
    <path d="M114.7 123.2 V128" stroke="#ffffff" strokeWidth="0.7" strokeLinecap="round" />
    <rect x="115.4" y="124.7" width="1.3" height="1.8" rx="0.5" fill={isDiamond ? '#dbeafe' : '#8b929c'} />
    {isDiamond ? (
      <g fill="#ffffff">
        <circle cx="107.4" cy="126.2" r="0.6" />
        <circle cx="109.6" cy="126.8" r="0.6" />
        <circle cx="111.6" cy="126" r="0.6" />
      </g>
    ) : null}
  </g>
);

/** A woman's shape under the shirt: a soft curve beneath each side of the chest. */
const Chest = ({ base }: { readonly base: string }) => (
  <path
    d="M64 100 C64.5 106 72.5 109 78.5 104.5 M96 100 C95.5 106 87.5 109 81.5 104.5"
    stroke={shade(base, isLight(base) ? -0.35 : -0.55)}
    strokeWidth="1.3"
    strokeLinecap="round"
    fill="none"
    opacity="0.5"
  />
);

/**
 * The bottoms carried up to the waist over a tucked-in shirt, with a belt. The real bottoms are
 * drawn again over the shirt, down to the hips, so their sides, stripes and shading are exactly
 * the ones below; only the short stretch from the hip to the belt is added, in a straight line.
 */
const Waistband = ({ isFemale, uid, ...bottoms }: Omit<BottomsProps, 'isTucked'>) => {
  const colour = bottomColour(bottoms.id, bottoms.club);
  const hasStripes = !(LONG_BOTTOMS[bottoms.id] ?? SHORT_BOTTOMS[bottoms.id]);
  const x = isFemale ? 65.6 : 61.5;
  const right = 160 - x;
  const band = `M${x} 110 L60.5 117 L99.5 117 L${right} 110 Q80 112.5 ${x} 110 Z`;
  return (
    <>
      <defs>
        <clipPath id={`${uid}-waist`}>
          <rect x="40" y="100" width="80" height="38" />
        </clipPath>
      </defs>
      <g clipPath={`url(#${uid}-waist)`}>
        <Bottoms {...bottoms} isFemale={isFemale} uid={uid} isTucked />
      </g>
      <path d={band} fill={colour} />
      <path d={band} fill={`url(#${uid}-round)`} />
      <path d={`M${x} 110 L60.5 117 M${right} 110 L99.5 117`} fill="none" stroke={INK} strokeWidth="1" />
      {hasStripes ? (
        <path d="M62.4 111 L61.5 121 M97.6 111 L98.5 121" stroke={bottoms.club} strokeWidth="2.4" fill="none" />
      ) : null}
      <path d={`M${x} 111.5 Q80 114 ${right} 111.5`} stroke="#2a1a10" strokeWidth="3.4" fill="none" />
      <rect x="76.5" y="110.4" width="7" height="4.8" rx="1" fill="#ffd23f" stroke="#a87f00" strokeWidth="0.8" />
    </>
  );
};

/** Hair is stretched a little for a wider jaw, so it never sits inside the face. */
const hairFit = (shape: string, isFemale: boolean): string | undefined => {
  const jaw = jawProfile(shape, isFemale);
  const spread = Math.min(1.12, Math.max(1, jaw.halfWidth(62) / jaw.reference.halfWidth(62)));
  return spread > 1.005 ? `translate(80 0) scale(${spread.toFixed(3)} 1) translate(-80 0)` : undefined;
};

const MANNEQUIN_SKIN = '#ececec';
const MANNEQUIN_HAIR = '#2b2b2d';

// Figure ----------------------------------------------------------------------------

type AvatarFigureProps = {
  readonly outfit: Outfit;
  /** The supported club's kit colour, worn by the club kit and on trims. */
  readonly clubColour: string;
  /** The supported club. Its crest goes on the chest of the club kit. */
  readonly clubName?: string | null | undefined;
  readonly crop?: AvatarCrop;
  /** From behind, for a player facing the goal: hair over the head, the number across the back. */
  readonly view?: 'front' | 'back';
  /** A description for screen readers; without one the drawing is decorative. */
  readonly label?: string;
  /** A plain grey model with no backdrop, so one part (a hairstyle, a nose) is easy to compare. */
  readonly isMannequin?: boolean;
  /** On the grey model, the facial features to draw. None by default, so the face is blank. */
  readonly modelFeatures?: readonly FacePart[];
  /** No backdrop or floor shadow, so the character sits on whatever is behind the picture. */
  readonly isBare?: boolean;
  /** Show the backdrop even on the grey model, for the backdrop picker. */
  readonly hasBackdrop?: boolean;
  readonly className?: string;
};

export const AvatarFigure = ({
  outfit,
  clubColour,
  clubName = null,
  crop = 'full',
  view = 'front',
  label,
  isMannequin = false,
  modelFeatures = [],
  isBare = false,
  hasBackdrop = false,
  className,
}: AvatarFigureProps) => {
  const isBack = view === 'back';
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '');
  const isFemale = outfit.body === 'bd-female';
  const arms = poseFor(outfit.pose);
  const torso = isFemale ? FEMALE_TORSO : TORSO;
  const headShape = headPath(outfit.face, isFemale);
  const fit = hairFit(outfit.face, isFemale);
  const skin = isMannequin
    ? MANNEQUIN_SKIN
    : (SKIN_TONES.find((tone) => tone.id === outfit.skin)?.colour ?? '#c98a5e');
  const skinShade = shade(skin, -0.16);
  const hair = isMannequin
    ? MANNEQUIN_HAIR
    : (HAIR_COLOURS.find((colour) => colour.id === outfit.hairColour)?.colour ?? '#1a1412');
  const styled = topStyle(outfit.top, clubColour);
  const club = clubName ? clubByName(clubName) : undefined;
  const sponsor = club?.sponsor;
  const maker = club?.kitMaker;
  const top = {
    ...styled,
    longSleeves: outfit.sleeves === 'sl-auto' ? styled.longSleeves : outfit.sleeves === 'sl-long',
  };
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
          <path d={torso} />
        </clipPath>
        {/* Darker at the edges, lighter just off centre: makes flat shapes look round. */}
        {/* Brand logos are printed in a single ink colour, whatever colour the file is. */}
        <filter id={`${uid}-ink-light`} colorInterpolationFilters="sRGB">
          <feColorMatrix type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 1 0" />
        </filter>
        <filter id={`${uid}-ink-dark`} colorInterpolationFilters="sRGB">
          <feColorMatrix type="matrix" values="0 0 0 0 0.12  0 0 0 0 0.16  0 0 0 0 0.27  0 0 0 1 0" />
        </filter>
        <linearGradient id={`${uid}-round`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#000000" stopOpacity="0.24" />
          <stop offset="0.24" stopColor="#000000" stopOpacity="0" />
          <stop offset="0.42" stopColor="#ffffff" stopOpacity="0.12" />
          <stop offset="0.68" stopColor="#000000" stopOpacity="0" />
          <stop offset="1" stopColor="#000000" stopOpacity="0.28" />
        </linearGradient>
        <linearGradient id={`${uid}-sleeve`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#000000" stopOpacity="0.24" />
          <stop offset="0.45" stopColor="#000000" stopOpacity="0" />
        </linearGradient>
        {/* The shirt has no dark sides, so no seam shows where the sleeves meet it. */}
        <linearGradient id={`${uid}-chest`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0.2" stopColor="#ffffff" stopOpacity="0" />
          <stop offset="0.42" stopColor="#ffffff" stopOpacity="0.12" />
          <stop offset="0.7" stopColor="#ffffff" stopOpacity="0" />
        </linearGradient>
        {/* Hair catches the light on top and darkens toward the ends. */}
        <linearGradient id={`${uid}-hair`} x1="0" y1="12" x2="0" y2="104" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0.14" />
          <stop offset="0.3" stopColor="#ffffff" stopOpacity="0" />
          <stop offset="1" stopColor="#000000" stopOpacity="0.34" />
        </linearGradient>
        <radialGradient id={`${uid}-face`} cx="0.45" cy="0.4" r="0.62">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0.12" />
          <stop offset="0.6" stopColor="#ffffff" stopOpacity="0" />
          <stop offset="1" stopColor="#5a1e00" stopOpacity="0.22" />
        </radialGradient>
      </defs>
      {(isMannequin || isBare) && !hasBackdrop ? null : <Backdrop id={outfit.backdrop} uid={uid} />}
      {isMannequin || isBare ? null : (
        <ellipse cx="80" cy="196" rx="34" ry="4" fill="#000000" opacity="0.22" />
      )}

      {/* The cape hangs from the shoulders to the calves. */}
      <g transform={back === 'ex-cape' ? 'translate(0 -13)' : BODY_PLACE}>
        <BackExtra id={back} />
      </g>
      <g transform={HEAD_PLACE}>
        <g transform={fit}>
          <HairBack style={outfit.hair} colour={hair} uid={uid} />
        </g>
      </g>
      <Legs outfit={outfit} skin={skin} socks={socks} uid={uid} isFemale={isFemale} />
      <Boots id={outfit.boots} socks={socks} isFemale={isFemale} />
      <Bottoms
        id={outfit.bottom}
        club={clubColour}
        uid={uid}
        kitNumber={outfit.kitNumber}
        crest={clubName ? clubLogoFor(clubName) : undefined}
        isFemale={isFemale}
      />

      <path
        d="M73.6 54 L73.4 64 C73.2 68 71 70.4 65 72.6 L95 72.6 C89 70.4 86.8 68 86.6 64 L86.4 54 Z"
        fill={skin}
      />
      <path
        d="M73.6 54 L73.4 64 C73.2 68 71 70.4 65 72.6 M86.4 54 L86.6 64 C86.8 68 89 70.4 95 72.6"
        fill="none"
        stroke={INK}
        strokeWidth="0.9"
      />
      {/* Shade under the chin, and where the neck meets the shoulders. */}
      <path d="M73.5 60 Q80 70 86.5 60 L86.5 54 H73.5 Z" fill="#3a1500" opacity="0.2" />
      <path d="M66 72 Q80 68 94 72 L94 73 H66 Z" fill="#3a1500" opacity="0.14" />

      <g transform={isFemale ? FEMALE_BODY_PLACE : BODY_PLACE}>
        {/* Outline first and fill after the arms: a line round the whole, none at the armpits. */}
        {/* No line across the neck: the shirt's top edge is left open there. */}
        <path
          d={torso.replace('L88 78', 'M88 78').replace(' Z', '')}
          fill="none"
          stroke={INK}
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
        <g transform={isFemale ? FEMALE_ARMS : undefined}>
          <Arm side="left" pose={arms.left} top={top} skin={skin} hand={hand} uid={uid} />
          <Arm side="right" pose={arms.right} top={top} skin={skin} hand={hand} uid={uid} />
        </g>

        <path d={torso} fill={top.base} />
        <g clipPath={`url(#${uid}-torso)`}>
          <TorsoPattern top={top} />
        </g>
        <path d={torso} fill={`url(#${uid}-chest)`} />
        {isFemale ? <Chest base={top.base} /> : null}
        {!isBack && top.collar === 'v' ? (
          <path
            d="M71 77.2 L80 90 L89 77.2"
            stroke={top.trim}
            strokeWidth="3"
            strokeLinejoin="round"
            fill={shade(skin, -0.06)}
          />
        ) : null}
        {!isBack && top.collar === 'v' ? (
          <path
            d="M73 81 Q76 82.6 79 82 M87 81 Q84 82.6 81 82"
            stroke={shade(skin, -0.32)}
            strokeWidth="0.9"
            strokeLinecap="round"
            fill="none"
            opacity="0.4"
          />
        ) : null}
        {top.collar === 'crew' ? (
          <path
            d="M70.5 77.2 Q80 88 89.5 77.2"
            stroke={top.trim}
            strokeWidth="3"
            strokeLinecap="round"
            fill={skinShade}
          />
        ) : null}
        {top.collar === 'high' ? (
          <rect x="69" y="73" width="22" height="10" rx="5" fill={top.base} stroke={INK} strokeWidth="0.9" />
        ) : null}
        {!isBack && top.isKit && outfit.top !== 'top-gold' && maker ? (
          <BrandMark
            brand={maker}
            x={62.5}
            y={91.5}
            width={15}
            height={9}
            base={top.base}
            uid={uid}
            isMaker
          />
        ) : null}
        {!isBack && top.isKit && outfit.top !== 'top-gold' && sponsor ? (
          <BrandMark
            brand={sponsor}
            x={61}
            y={103}
            width={38}
            height={12.5}
            base={top.base}
            uid={uid}
            tagline={club?.sponsorTagline}
          />
        ) : null}
        {isBack ? (
          <text
            x="80"
            y="112"
            textAnchor="middle"
            fontSize="28"
            fontWeight="800"
            fill={top.trim}
            stroke={INK}
            strokeWidth="0.8"
            paintOrder="stroke"
          >
            {outfit.kitNumber ?? 10}
          </text>
        ) : null}
        {!isBack && top.isKit ? (
          <ChestBadge trim={top.trim} crest={clubName ? clubLogoFor(clubName) : undefined} />
        ) : null}
        <NeckExtra id={neck} club={clubColour} />
        <g transform={isFemale ? FEMALE_ARMS : undefined}>
          {arm === 'ex-armband' ? (
            <g style={swing('left', arms.left, true)}>
              <ArmBandPiece />
            </g>
          ) : null}
          <g style={swing('left', arms.left)}>
            {arms.left.hand !== 'hidden' && wrist === 'ex-wristband' ? (
              <SweatbandPiece club={clubColour} />
            ) : null}
          </g>
          <g style={swing('right', arms.right)}>
            {arms.right.hand !== 'hidden' && (wrist === 'ex-watch' || wrist === 'ex-goldwatch') ? (
              <WatchPiece isDiamond={wrist === 'ex-goldwatch'} />
            ) : null}
          </g>
          {held === 'ex-trophy' && arms.right.hand !== 'hidden' ? (
            <g transform={trophyPlace(arms.right)}>
              <TrophyPiece />
            </g>
          ) : null}
        </g>
      </g>

      {outfit.tuck === 'tk-in' ? (
        <Waistband
          id={outfit.bottom}
          club={clubColour}
          uid={uid}
          kitNumber={outfit.kitNumber}
          crest={clubName ? clubLogoFor(clubName) : undefined}
          isFemale={isFemale}
        />
      ) : null}

      <g transform={HEAD_PLACE}>
        <Ears id={outfit.ears} skin={skin} />
        <path d={headShape} fill={isBack && outfit.hair !== 'hs-bald' ? hair : skin} />
        <path d={headShape} fill={`url(#${uid}-face)`} stroke={INK} strokeWidth="1.2" />
        {isFemale ? <Earrings id={outfit.earrings} ears={outfit.ears} /> : null}
        {isBack ? null : (
          <Face
            outfit={outfit}
            skin={skin}
            brow={brow}
            hair={hair}
            isFemale={isFemale}
            uid={uid}
            {...(isMannequin ? { only: modelFeatures } : {})}
          />
        )}
        {isBack ? null : <FaceExtra id={face} />}
        {/* A soft shadow under the hairline, so hair grows from the head. */}
        {outfit.hair === 'hs-bald' || outfit.hair === 'hs-tuft' ? null : (
          <path
            d="M99 49 C99 43 98 40 95 38.5 C91 35.5 87 37 80 36 C73 35 68 36 65 39 C62 41 61 44 61 49"
            stroke="#4a1c00"
            strokeOpacity="0.16"
            strokeWidth="2.6"
            strokeLinecap="round"
            fill="none"
          />
        )}
        <g transform={fit}>
          <HairFront style={outfit.hair} colour={hair} uid={uid} />
        </g>
        <HeadExtra id={head} hairTop={hairTop} club={clubColour} />
      </g>
    </svg>
  );
};
