/**
 * Hairstyles, on the head grid. Each has a part behind the body and a part over the
 * head. Masses of hair share a top-to-bottom shading, and lines of light follow the
 * way the hair grows, so it sits on the head instead of looking like a sticker.
 */

import type { ReactNode } from 'react';
import { INK, shade } from './avatar-paint';

/** Where the top of each hairstyle sits, so hats and the crown rest on it. */
export const HAIR_TOP: Readonly<Record<string, number>> = {
  'hs-buzz': 26,
  'hs-fade': 15,
  'hs-afro': 6,
  'hs-locs': 23,
  'hs-braids': 25,
  'hs-bun': 13,
  'hs-bob': 22,
  'hs-bald': 28,
  'hs-waves': 25,
  'hs-twists': 19,
  'hs-curly': 18,
  'hs-mohawk': 8,
  'hs-flame': 7,
  'hs-goldtips': 15,
  'hs-boxbraids': 24,
  'hs-puffs': 11,
  'hs-long': 23,
  'hs-quiff': 12,
  'hs-spikes': 10,
  'hs-ponytail': 24,
  'hs-flattop': 17,
  'hs-sidepart': 20,
  'hs-topknot': 11,
  'hs-lightning': 27,
  'hs-mullet': 22,
  'hs-spacebuns': 12,
  'hs-pineapple': 5,
  'hs-tuft': 28,
  'hs-half': 23,
  'hs-liberty': 6,
  'hs-rainbow': 8,
  'hs-candy': 6,
};

// Shapes ----------------------------------------------------------------------------

/** From the right temple, across the forehead, to the left temple. */
const HAIRLINE = 'C100 46 99.5 40.5 96 38 C93 34.5 87 36 80 34.5 C73 33.5 67 35 64 38 C60.5 40.5 60 46 60 51';
/** The outer edge of short hair, left to right, just outside the head. */
const CAP_EDGE = 'M57.8 51 C55.5 33 65.5 24.5 80 24.5 C94.5 24.5 104.5 33 102.2 51';
const CAP = `${CAP_EDGE} L100 51 ${HAIRLINE} Z`;
/** Cropped close: stays on the head's own outline. */
const SCALP_EDGE = 'M58.2 51 C57.5 36 66.5 28 80 28 C93.5 28 102.5 36 101.8 51';
const SCALP = `${SCALP_EDGE} L100 51 ${HAIRLINE} Z`;

/** Circles that together make a lumpy mass of hair: x, y, radius. */
type Puff = readonly [number, number, number];

const AFRO: readonly Puff[] = [
  [56, 55, 9],
  [53, 43, 11],
  [56, 30, 12],
  [66, 21, 12],
  [80, 18, 12],
  [94, 21, 12],
  [104, 30, 12],
  [107, 43, 11],
  [104, 55, 9],
  [70, 28, 11],
  [90, 28, 11],
  [80, 30, 14],
];

const CURLS: readonly Puff[] = [
  [60.5, 46, 5.5],
  [61, 37, 7],
  [68, 29, 7.5],
  [76, 25, 7.5],
  [85, 25, 7.5],
  [93, 29, 7.5],
  [99, 37, 7],
  [99.5, 46, 5.5],
  [70, 34, 6],
  [80, 31, 6.5],
  [90, 34, 6],
];

// Building blocks -------------------------------------------------------------------

type Paint = { readonly colour: string; readonly uid: string };

/** A shaped mass of hair, shaded, with a line along its outer edge only. */
const Mass = ({ d, colour, uid, edge = d }: Paint & { readonly d: string; readonly edge?: string }) => (
  <>
    <path d={d} fill={colour} />
    <path d={d} fill={`url(#${uid}-hair)`} />
    {edge ? <path d={edge} fill="none" stroke={INK} strokeWidth="1.1" strokeLinejoin="round" /> : null}
  </>
);

/** Flowing lines of light. */
const Strands = ({
  d,
  colour,
  width = 1.1,
}: {
  readonly d: string;
  readonly colour: string;
  readonly width?: number;
}) => (
  <path
    d={d}
    fill="none"
    stroke={shade(colour, 0.24)}
    strokeWidth={width}
    strokeLinecap="round"
    opacity="0.8"
  />
);

/** One outline round several circles: the lines go down first, then the fill covers the inner ones. */
const Cloud = ({ puffs, colour, uid }: Paint & { readonly puffs: readonly Puff[] }) => (
  <>
    <g fill={colour} stroke={INK} strokeWidth="2.2">
      {puffs.map(([x, y, r]) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r={r} />
      ))}
    </g>
    {puffs.map(([x, y, r]) => (
      <g key={`${x}-${y}`}>
        <circle cx={x} cy={y} r={r} fill={colour} />
        <circle cx={x} cy={y} r={r} fill={`url(#${uid}-hair)`} />
      </g>
    ))}
    <g fill="none" stroke={shade(colour, 0.24)} strokeWidth="1" strokeLinecap="round" opacity="0.75">
      {puffs.map(([x, y]) => (
        <path
          key={`${x}-${y}`}
          d={`M${x - 3} ${y + 1} q0.5 -4 3.5 -3 q2.5 1.5 0 3 M${x + 2} ${y + 5} q2 -2 3 0`}
        />
      ))}
    </g>
  </>
);

/** A lock, braid or twist: a round strand with its own outline and plaited light. */
const Rope = ({
  d,
  colour,
  width,
  dash = '1.6 2.4',
}: {
  readonly d: string;
  readonly colour: string;
  readonly width: number;
  readonly dash?: string;
}) => (
  <g fill="none" strokeLinecap="round">
    <path d={d} stroke={INK} strokeWidth={width + 1.3} />
    <path d={d} stroke={colour} strokeWidth={width} />
    <path
      d={d}
      stroke={shade(colour, 0.22)}
      strokeWidth={width * 0.55}
      strokeDasharray={dash}
      opacity="0.85"
    />
  </g>
);

const Ropes = ({
  paths,
  colour,
  width,
  dash,
}: {
  readonly paths: readonly string[];
  readonly colour: string;
  readonly width: number;
  readonly dash?: string;
}) => (
  <>
    {paths.map((d) => (
      <Rope key={d} d={d} colour={colour} width={width} {...(dash ? { dash } : {})} />
    ))}
  </>
);

/** Sides clipped down to the skin, fading out above the ears. */
const Fade = ({ colour, uid }: Paint) => (
  <>
    <linearGradient id={`${uid}-fade`} x1="0" y1="30" x2="0" y2="52" gradientUnits="userSpaceOnUse">
      <stop offset="0" stopColor={colour} stopOpacity="0.95" />
      <stop offset="1" stopColor={colour} stopOpacity="0.08" />
    </linearGradient>
    <path d={SCALP} fill={`url(#${uid}-fade)`} />
  </>
);

/** Keeps a pattern inside the short-hair shape. */
const InCap = ({ uid, children }: { readonly uid: string; readonly children: ReactNode }) => (
  <>
    <clipPath id={`${uid}-cap`}>
      <path d={CAP} />
    </clipPath>
    <g clipPath={`url(#${uid}-cap)`}>{children}</g>
  </>
);

// Styles ----------------------------------------------------------------------------

/** A sponged high top: a curly top edge over a solid block. */
const HighTop = ({ colour, uid }: Paint) => (
  <>
    <Fade colour={colour} uid={uid} />
    <Cloud
      colour={colour}
      uid={uid}
      puffs={[
        [65, 24, 5],
        [70, 19.5, 5],
        [77, 18, 5],
        [84, 18, 5],
        [91, 19.5, 5],
        [95.5, 24, 5],
      ]}
    />
    <Mass
      d="M61 38.5 C59.5 30 60 23 65 20 Q80 15 95 20 C100 23 100.5 30 99 38.5 Q90 34 80 35 Q70 34 61 38.5 Z"
      colour={colour}
      uid={uid}
      edge="M61 38.5 C59.5 31 60 26 61.5 23 M99 38.5 C100.5 31 100 26 98.5 23"
    />
    <g fill="none" stroke={shade(colour, 0.24)} strokeWidth="1" strokeLinecap="round" opacity="0.75">
      {[
        [68, 26],
        [76, 23],
        [84, 25],
        [92, 26],
        [72, 31],
        [80, 29.5],
        [88, 31],
      ].map(([x = 0, y = 0]) => (
        <path key={`${x}-${y}`} d={`M${x - 3} ${y + 1} q0.5 -4 3.5 -3 q2.5 1.5 0 3`} />
      ))}
    </g>
  </>
);

/** Rows from the front hairline back over the head, the scalp showing between them. */
const CORNROWS = [
  'M60.5 52 Q56.5 44 59 35',
  'M63 43 Q58.5 34 64 27',
  'M68 38 Q64.5 30 70 24',
  'M74 36 Q72.5 29 75.5 22',
  'M80 35.5 V22',
  'M86 36 Q87.5 29 84.5 22',
  'M92 38 Q95.5 30 90 24',
  'M97 43 Q101.5 34 96 27',
  'M99.5 52 Q103.5 44 101 35',
];

/** A ripple along an arc round the crown. */
const wave = (radius: number): string =>
  Array.from({ length: 57 }, (_, index) => {
    const angle = ((192 + index * 2.75) * Math.PI) / 180;
    const r = radius + Math.sin(index * 0.95) * 0.9;
    return `${index ? 'L' : 'M'}${(80 + r * 1.2 * Math.cos(angle)).toFixed(1)} ${(53 + r * Math.sin(angle)).toFixed(1)}`;
  }).join(' ');

const LOCS_BEHIND = [
  'M62 36 Q48 50 52 86',
  'M66 36 Q54 56 58 96',
  'M70 38 Q62 60 64 90',
  'M90 38 Q98 60 96 90',
  'M94 36 Q106 56 102 96',
  'M98 36 Q112 50 108 86',
];

const LOCS_OVER = [
  'M78 27 C68 24 57 32 56 46 C55 58 55 68 52.5 78',
  'M79 30 C70 28 63 33 61.5 44 C60.5 53 60 61 58.5 69',
  'M80 31 Q71 30 67 37',
  'M82 27 C92 24 103 32 104 46 C105 58 105 68 107.5 78',
  'M81 30 C90 28 97 33 98.5 44 C99.5 53 100 61 101.5 69',
  'M80 31 Q89 30 93 37',
  'M80 30 Q77 32 75 37',
  'M80 30 Q83 32 85 37',
  'M79 26 Q70 21 63 28',
  'M81 26 Q90 21 97 28',
];

/** Short two-strand twists, back row first so each row falls over the one behind: x, y, lean, drop. */
const TWISTS = [
  [69, 27, -2, -4],
  [76, 25, -1, -4],
  [84, 25, 1, -4],
  [91, 27, 2, -4],
  [64, 32, -3, 2],
  [72, 29, -1, 4],
  [80, 28, 0, 4],
  [88, 29, 1, 4],
  [96, 32, 3, 2],
  [62, 39, -2, 5],
  [68, 33, -1, 6],
  [76, 31, 0, 6],
  [84, 31, 0, 6],
  [92, 33, 1, 6],
  [98, 39, 2, 5],
  [61, 45, -1, 5],
  [99, 45, 1, 5],
] as const;

const BOX_BEHIND = [
  'M62 40 Q50 62 51 108',
  'M66 42 Q57 70 58 112',
  'M71 44 Q65 72 65 106',
  'M89 44 Q95 72 95 106',
  'M94 42 Q103 70 102 112',
  'M98 40 Q110 62 109 108',
];

const LONG_BACK =
  'M80 22 C62 22 52 34 53 52 C54 72 46 88 49 108 C55 116 66 114 72 106 L88 106 C94 114 105 116 111 108 C114 88 106 72 107 52 C108 34 98 22 80 22 Z';

const Long = ({ colour, uid }: Paint) => (
  <>
    <Mass
      d="M80 23.5 C65 23.5 56.5 32 56.5 48 C55.5 64 57 80 50 97 C62 96 66 84 64.5 70 C62 58 60.5 50 66 43.5 C73 40 79 35 80 27 Z"
      colour={colour}
      uid={uid}
    />
    <Mass
      d="M80 23.5 C95 23.5 103.5 32 103.5 48 C104.5 64 103 80 110 97 C98 96 94 84 95.5 70 C98 58 99.5 50 94 43.5 C87 40 81 35 80 27 Z"
      colour={colour}
      uid={uid}
    />
    <Strands
      colour={colour}
      d="M78 27 Q64 30 60 46 Q58 62 59 76 M76 33 Q67 37 63 46 M82 27 Q96 30 100 46 Q102 62 101 76 M84 33 Q93 37 97 46 M58 82 Q57 88 55 93 M102 82 Q103 88 105 93"
    />
  </>
);

const LongBehind = ({ colour, uid }: Paint) => (
  <>
    <Mass d={LONG_BACK} colour={colour} uid={uid} />
    <Strands
      colour={colour}
      d="M57 58 Q58 80 52 104 M63 72 Q65 90 60 108 M103 58 Q102 80 108 104 M97 72 Q95 90 100 108"
    />
  </>
);

const PINK = '#ff4fa3';

export const HairBack = ({ style, colour, uid }: Paint & { readonly style: string }) => {
  const paint = { colour, uid };
  switch (style) {
    case 'hs-afro':
      return <Cloud puffs={AFRO} {...paint} />;
    case 'hs-candy':
      return <Cloud puffs={AFRO} colour="#ff9ecf" uid={uid} />;
    case 'hs-long':
      return <LongBehind {...paint} />;
    case 'hs-half':
      return (
        <>
          <LongBehind {...paint} />
          <clipPath id={`${uid}-half-back`}>
            <rect x="80" y="0" width="80" height="130" />
          </clipPath>
          <g clipPath={`url(#${uid}-half-back)`}>
            <LongBehind colour={PINK} uid={uid} />
          </g>
        </>
      );
    case 'hs-bob':
      return (
        <>
          <Mass
            d="M80 23 C62 23 53 34 53.5 50 C54 62 49 72 52 80 Q62 87 71 79 L89 79 Q98 87 108 80 C111 72 106 62 106.5 50 C107 34 98 23 80 23 Z"
            {...paint}
          />
          <Strands
            colour={colour}
            d="M57 50 Q58 68 55 78 M62 60 Q63 74 66 80 M103 50 Q102 68 105 78 M98 60 Q97 74 94 80"
          />
        </>
      );
    case 'hs-ponytail':
      return (
        <>
          <Mass
            d="M95 30 C116 22 129 44 122 64 C117 78 122 90 112 102 C104 90 111 74 107 60 C105 48 102 42 94 40 Z"
            {...paint}
          />
          <Strands
            colour={colour}
            d="M102 33 C117 38 120 54 115 70 Q112 82 113 92 M100 37 C112 44 113 56 110 66"
          />
        </>
      );
    case 'hs-mullet':
      return (
        <>
          <Mass
            d="M62 40 C53 52 58 72 50 88 L60 84 L58 94 L68 86 L72 92 L76 76 L84 76 L88 92 L92 86 L102 94 L100 84 L110 88 C102 72 107 52 98 40 Z"
            {...paint}
          />
          <Strands
            colour={colour}
            d="M61 56 Q62 72 56 84 M68 66 Q70 76 66 86 M99 56 Q98 72 104 84 M92 66 Q90 76 94 86"
          />
        </>
      );
    case 'hs-locs':
      return <Ropes paths={LOCS_BEHIND} colour={shade(colour, -0.12)} width={5} dash="0.8 3.2" />;
    case 'hs-boxbraids':
      return <Ropes paths={BOX_BEHIND} colour={shade(colour, -0.1)} width={4.8} />;
    default:
      return null;
  }
};

export const HairFront = ({ style, colour, uid }: Paint & { readonly style: string }) => {
  const paint = { colour, uid };
  const sheen = shade(colour, 0.24);
  switch (style) {
    case 'hs-buzz':
    case 'hs-lightning':
      return (
        <>
          <path d={SCALP} fill={colour} opacity="0.86" />
          <path d={SCALP} fill={`url(#${uid}-hair)`} />
          <path d={SCALP_EDGE} fill="none" stroke={INK} strokeWidth="1.1" />
          <path
            d="M65 37 Q72 31 80 31 Q88 31 95 37 M62 43 Q70 36 80 36"
            stroke={sheen}
            strokeWidth="1.4"
            strokeDasharray="0.4 3.2"
            opacity="0.55"
            strokeLinecap="round"
            fill="none"
          />
          {style === 'hs-lightning' ? (
            <path d="M100.5 35 L92 42 L95.5 43 L89 50 L99 42.5 L95 41.5 Z" fill="#f6d7bf" opacity="0.9" />
          ) : null}
        </>
      );
    case 'hs-fade':
      return <HighTop {...paint} />;
    case 'hs-goldtips':
      return (
        <>
          <HighTop {...paint} />
          <Cloud
            colour="#f2c14e"
            uid={uid}
            puffs={[
              [65, 23, 4.5],
              [71, 19, 4.5],
              [78, 18, 4.5],
              [85, 18.5, 4.5],
              [91, 20, 4.5],
              [95, 24, 4],
            ]}
          />
        </>
      );
    case 'hs-flattop':
      return (
        <>
          <Fade {...paint} />
          <Mass
            d="M61 38.5 C60 31 58 23 61.5 20 Q80 15.5 98.5 20 C102 23 100 31 99 38.5 Q90 34 80 35 Q70 34 61 38.5 Z"
            edge="M61 38.5 C60 31 58 23 61.5 20 Q80 15.5 98.5 20 C102 23 100 31 99 38.5"
            {...paint}
          />
          <Strands
            colour={colour}
            d="M65 22.5 Q80 19 95 22.5 M66 33 L65 25 M73 32 L72.5 23 M80 32 V22 M87 32 L87.5 23 M94 33 L95 25"
          />
        </>
      );
    case 'hs-afro':
    case 'hs-candy': {
      const fill = style === 'hs-candy' ? '#ff9ecf' : colour;
      return (
        <>
          <Cloud
            colour={fill}
            uid={uid}
            puffs={
              [
                [63, 35, 6],
                [70, 30, 6.5],
                [80, 28, 7],
                [90, 30, 6.5],
                [97, 35, 6],
              ] as const
            }
          />
          {style === 'hs-candy' ? (
            <Cloud
              colour="#8fd8ff"
              uid={uid}
              puffs={[
                [72, 16, 8],
                [83, 13, 9],
                [92, 19, 7],
              ]}
            />
          ) : null}
        </>
      );
    }
    case 'hs-curly':
      return (
        <>
          <Mass d={CAP} edge={CAP_EDGE} {...paint} />
          <Cloud puffs={CURLS} {...paint} />
        </>
      );
    case 'hs-waves':
      return (
        <>
          <Mass d={CAP} edge={CAP_EDGE} {...paint} />
          <InCap uid={uid}>
            {[17.5, 21, 24.5, 28].map((radius) => (
              <g key={radius} fill="none" opacity="0.6">
                <path d={wave(radius)} stroke={shade(colour, -0.4)} strokeWidth="1.6" />
                <path d={wave(radius - 1.6)} stroke={sheen} strokeWidth="1" opacity="0.85" />
              </g>
            ))}
          </InCap>
        </>
      );
    case 'hs-braids':
      return (
        <>
          <path d={CAP} fill={colour} opacity="0.45" />
          <InCap uid={uid}>
            <Ropes paths={CORNROWS} colour={colour} width={4.4} dash="1.2 2" />
          </InCap>
          <path d={CAP_EDGE} fill="none" stroke={INK} strokeWidth="1.1" />
        </>
      );
    case 'hs-twists':
      return (
        <>
          <Mass d={CAP} edge={CAP_EDGE} {...paint} />
          {TWISTS.map(([x, y, dx, dy]) => (
            <Rope
              key={`${x}-${y}`}
              d={`M${x} ${y} q${dx * 0.2} ${dy * 0.7} ${dx} ${dy}`}
              colour={colour}
              width={4.6}
              dash="1.4 1.8"
            />
          ))}
        </>
      );
    case 'hs-locs':
      return (
        <>
          <Mass d={CAP} edge={CAP_EDGE} {...paint} />
          <Ropes paths={LOCS_OVER} colour={colour} width={4.8} dash="0.8 3.2" />
        </>
      );
    case 'hs-boxbraids':
      return (
        <>
          <Mass d={CAP} edge={CAP_EDGE} {...paint} />
          <path
            d="M80 25 V35 M71 27 L68 36 M89 27 L92 36 M62 34 Q71 30 80 30 Q89 30 98 34"
            stroke={shade(colour, -0.45)}
            strokeWidth="1.1"
            fill="none"
          />
          <Ropes
            colour={colour}
            width={4.4}
            paths={[
              'M66 32 Q56 44 56 62 T53 100',
              'M72 34 Q62 40 61 56',
              'M94 32 Q104 44 104 62 T107 100',
              'M88 34 Q98 40 99 56',
            ]}
          />
        </>
      );
    case 'hs-bun':
    case 'hs-topknot': {
      const isKnot = style === 'hs-topknot';
      return (
        <>
          {isKnot ? <Fade {...paint} /> : null}
          <Cloud puffs={[[80, isKnot ? 19 : 22, isKnot ? 8 : 9]]} {...paint} />
          {isKnot ? (
            <Mass d="M62 40 C62 30 70 25 80 25 C90 25 98 30 98 40 Q90 34 80 34.5 Q70 34 62 40 Z" {...paint} />
          ) : (
            <Mass d={CAP} edge={CAP_EDGE} {...paint} />
          )}
          <path
            d="M74 25.5 Q80 28.5 86 25.5"
            stroke={INK}
            strokeWidth="1.6"
            strokeLinecap="round"
            fill="none"
          />
          <Strands
            colour={colour}
            d="M65 37 Q68 29 77 27 M73 33 Q75 29 79 27.5 M95 37 Q92 29 83 27 M87 33 Q85 29 81 27.5"
          />
        </>
      );
    }
    case 'hs-bob':
      return (
        <>
          <Mass
            d="M57.8 52 C55 32 66 23 82 23 C96 23 105 33 102.2 52 L100 51 C99 43 96 38 92 35.5 C85 43 71 46 60 46 L60 51 Z"
            {...paint}
          />
          <Strands colour={colour} d="M62 42 Q76 40 88 30 M66 36 Q76 32 84 26 M95 31 Q100 37 101 46" />
        </>
      );
    case 'hs-long':
      return <Long {...paint} />;
    case 'hs-half':
      return (
        <>
          <Long {...paint} />
          <clipPath id={`${uid}-half`}>
            <rect x="80" y="0" width="80" height="130" />
          </clipPath>
          <g clipPath={`url(#${uid}-half)`}>
            <Long colour={PINK} uid={uid} />
          </g>
        </>
      );
    case 'hs-ponytail':
      return (
        <>
          <Mass d={CAP} edge={CAP_EDGE} {...paint} />
          <Strands
            colour={colour}
            d="M64 39 Q72 29 94 30 M70 35 Q80 28 96 31 M84 35 Q90 31 97 32 M60 46 Q62 36 70 30"
          />
          <circle cx="98" cy="32" r="3.8" fill="#d62828" stroke={INK} strokeWidth="1" />
        </>
      );
    case 'hs-mullet':
      return (
        <>
          <Mass
            d="M57.8 51 C54 34 64 22 80 22 C96 22 106 34 102.2 51 L100 51 C100 44 98 40 94 38 L91 43 L87 36 L82 42 L77 35.5 L72 41 L68 36 L64 42 C61 45 60 48 60 51 Z"
            {...paint}
          />
          <Strands colour={colour} d="M68 34 Q70 27 77 25 M78 33 Q80 27 87 25 M89 34 Q92 30 96 31" />
        </>
      );
    case 'hs-sidepart':
      return (
        <>
          <Mass
            d="M57.8 51 C54 35 60 24 72 22.5 C90 14.5 108 28 102.2 51 L100 51 C100 43 98 39.5 94 37.5 C87 32 77 35 69 38.5 C63 41 60 45 60 51 Z"
            {...paint}
          />
          <path
            d="M68.5 38.5 Q66.5 30 72.5 23.5"
            stroke="#d99a70"
            strokeWidth="1.5"
            strokeLinecap="round"
            fill="none"
          />
          <Strands
            colour={colour}
            d="M71 36 Q82 25 97 36 M71 31.5 Q85 19 100 39 M74 27 Q87 17 97 27 M65 39 Q61 43 60 49 M63 35 Q65 29 69 26"
          />
        </>
      );
    case 'hs-quiff':
      return (
        <>
          <Fade {...paint} />
          <Mass
            d="M60.5 39 C54 24 66 11 84 13.5 C98 13 106 27 99.5 39 C93 31 87 36 80 35 C73 34 66 33 60.5 39 Z"
            {...paint}
          />
          <Strands
            colour={colour}
            d="M65 31 Q66 19 82 17 M71 32 Q74 22 90 20 M79 33 Q84 26 95 27 M63 27 Q68 16 78 15"
          />
        </>
      );
    case 'hs-spikes':
      return (
        <>
          <Mass d={CAP} edge={CAP_EDGE} {...paint} />
          <Mass
            d="M59 43 Q55 32 56 21 Q63 24 66 28 Q66 18 71 12 Q76 19 78 25 Q81 14 89 9 Q89 19 90 25 Q95 17 104 16 Q100 25 98 30 Q104 27 108 28 Q103 35 101 43 C94 34 87 36 80 35 C72 34 66 34 59 43 Z"
            {...paint}
          />
          <Strands
            colour={colour}
            d="M62 33 Q60 27 59 24 M71 29 Q70 21 71 16 M82 28 Q83 19 87 13 M93 29 Q96 22 101 19"
          />
        </>
      );
    case 'hs-mohawk':
    case 'hs-rainbow': {
      const isRainbow = style === 'hs-rainbow';
      const crest =
        'M71 36 C67 26 69 17 72 13 L76 17 L78 8 L82 15 L86 9 L88 17 C93 20 92 29 89 36 Q80 33.5 71 36 Z';
      return (
        <>
          <Fade {...paint} />
          {isRainbow ? (
            <>
              <linearGradient
                id={`${uid}-rainbow`}
                x1="0"
                y1="8"
                x2="0"
                y2="36"
                gradientUnits="userSpaceOnUse"
              >
                <stop offset="0" stopColor="#ff4d4d" />
                <stop offset="0.3" stopColor="#ffd23f" />
                <stop offset="0.55" stopColor="#3ddc84" />
                <stop offset="0.8" stopColor="#3da5ff" />
                <stop offset="1" stopColor="#8b5cf6" />
              </linearGradient>
              <path
                d={crest}
                fill={`url(#${uid}-rainbow)`}
                stroke={INK}
                strokeWidth="1.1"
                strokeLinejoin="round"
              />
            </>
          ) : (
            <Mass d={crest} {...paint} />
          )}
          <path
            d="M76 32 Q73 24 75 18 M80 32 Q80 22 80 15 M84 32 Q87 24 85 17"
            stroke={isRainbow ? '#ffffff' : sheen}
            strokeWidth="1.1"
            opacity="0.7"
            fill="none"
            strokeLinecap="round"
          />
        </>
      );
    }
    case 'hs-flame':
      return (
        <>
          <Fade {...paint} />
          <path
            d="M68 36 Q60 20 70 12 Q70 22 76 20 Q72 10 82 3 Q82 14 90 14 Q88 20 94 20 Q96 28 90 36 Q80 32.5 68 36Z"
            fill="#ff5a1f"
            stroke={INK}
            strokeWidth="1"
            strokeLinejoin="round"
          />
          <path d="M73 34 Q72 22 80 16 Q80 24 86 23 Q88 29 85 34 Q80 32 73 34Z" fill="#ffd23f" />
        </>
      );
    case 'hs-liberty':
      return (
        <>
          <Fade {...paint} />
          {[-64, -32, 0, 32, 64].map((angle) => (
            <g key={angle} transform={`rotate(${angle} 80 45)`}>
              <path
                d="M74.5 31 Q77 20 80 6 Q83 20 85.5 31 Q80 29 74.5 31 Z"
                fill={colour}
                stroke={INK}
                strokeWidth="1.1"
                strokeLinejoin="round"
              />
              <path d="M80 6 Q81.4 12 82.4 16 Q80 15 77.6 16 Q78.6 12 80 6 Z" fill="#33e1ff" />
            </g>
          ))}
        </>
      );
    case 'hs-puffs':
    case 'hs-spacebuns': {
      const isBun = style === 'hs-spacebuns';
      const left: readonly Puff[] = isBun
        ? [[62, 23, 10]]
        : [
            [52, 28, 9],
            [60, 21, 9],
            [66, 28, 8],
            [59, 30, 10],
          ];
      return (
        <>
          <Cloud puffs={left} {...paint} />
          <Cloud puffs={left.map(([x, y, r]) => [160 - x, y, r] as const)} {...paint} />
          <Mass d={CAP} edge={CAP_EDGE} {...paint} />
          <path d="M80 25 V34.5" stroke={shade(colour, -0.45)} strokeWidth="1.2" />
          <Strands
            colour={colour}
            d="M76 32 Q70 28 65 29 M70 35 Q65 33 61 40 M84 32 Q90 28 95 29 M90 35 Q95 33 99 40"
          />
        </>
      );
    }
    case 'hs-pineapple':
      return (
        <>
          <Fade {...paint} />
          <Cloud
            {...paint}
            puffs={[
              [68, 18, 8],
              [80, 14, 10],
              [92, 18, 8],
              [73, 25, 8],
              [87, 25, 8],
            ]}
          />
          <Mass d="M63 39 C64 30 71 27 80 27 C89 27 96 30 97 39 Q90 34 80 34.5 Q70 34 63 39 Z" {...paint} />
          <path
            d="M68 30.5 Q80 26.5 92 30.5"
            stroke="#ffd23f"
            strokeWidth="3"
            strokeLinecap="round"
            fill="none"
          />
        </>
      );
    case 'hs-tuft':
      return (
        <>
          <path d={SCALP} fill={colour} opacity="0.16" />
          <Mass d="M69 37 Q70 28 80 28.5 Q90 28 91 37 Q86 40 80 40 Q74 40 69 37 Z" {...paint} />
          <Strands colour={colour} d="M73 36 Q75 31 79 31 M81 37 Q83 31 87 32" />
        </>
      );
    default:
      return <ellipse cx="72" cy="34" rx="6" ry="2.4" fill="#ffffff" opacity="0.22" />;
  }
};
