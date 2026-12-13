/**
 * The stickers drawn as characters: one face, with its own expression, prop and
 * caption banner. The banner is part of the picture, as on any sticker.
 */
type Eyes = 'open' | 'wide' | 'happy' | 'angry' | 'side' | 'shut';
type Mouth = 'grin' | 'shout' | 'flat' | 'frown' | 'smirk' | 'o';
type Prop =
  | 'sweat'
  | 'bulb'
  | 'note'
  | 'star'
  | 'flame'
  | 'card'
  | 'ball'
  | 'shirt'
  | 'glove'
  | 'clover'
  | 'zap'
  | 'question'
  | 'flag'
  | 'hand'
  | 'spiral'
  | 'medal';

type Face = {
  readonly caption: string;
  readonly colour: string;
  readonly eyes: Eyes;
  readonly mouth: Mouth;
  readonly prop: Prop;
};

export const FACES: Readonly<Record<string, Face>> = {
  'Wahala!': { caption: 'WAHALA!', colour: '#e4572e', eyes: 'wide', mouth: 'o', prop: 'sweat' },
  'Ehen!': { caption: 'EHEN!', colour: '#7c3aed', eyes: 'side', mouth: 'smirk', prop: 'bulb' },
  'Wetin dey happen': { caption: 'WETIN?', colour: '#0f766e', eyes: 'wide', mouth: 'flat', prop: 'question' },
  'E no go better': {
    caption: 'E NO BETTER',
    colour: '#475569',
    eyes: 'angry',
    mouth: 'frown',
    prop: 'spiral',
  },
  'Sharp sharp': { caption: 'SHARP!', colour: '#ca8a04', eyes: 'happy', mouth: 'grin', prop: 'zap' },
  'Shey you see?': { caption: 'YOU SEE?', colour: '#0369a1', eyes: 'side', mouth: 'smirk', prop: 'hand' },
  'Ole!': { caption: 'OLE!', colour: '#c8102e', eyes: 'happy', mouth: 'shout', prop: 'flag' },
  'Sing up!': { caption: 'SING UP!', colour: '#1d4ed8', eyes: 'shut', mouth: 'shout', prop: 'note' },
  'Dey play!': { caption: 'DEY PLAY!', colour: '#15803d', eyes: 'happy', mouth: 'smirk', prop: 'ball' },
  'Chant am': { caption: 'CHANT AM', colour: '#9333ea', eyes: 'shut', mouth: 'shout', prop: 'hand' },
  'Man of the match': { caption: 'MOTM', colour: '#b45309', eyes: 'happy', mouth: 'grin', prop: 'medal' },
  'Jersey don soak': { caption: 'SOAKED', colour: '#0891b2', eyes: 'shut', mouth: 'o', prop: 'shirt' },
  'Hot take': { caption: 'HOT TAKE', colour: '#ea580c', eyes: 'angry', mouth: 'grin', prop: 'flame' },
  Overrated: { caption: 'OVERRATED', colour: '#64748b', eyes: 'side', mouth: 'flat', prop: 'star' },
  'Send him off': { caption: 'OFF!', colour: '#b91c1c', eyes: 'angry', mouth: 'shout', prop: 'card' },
  'Brain fart': { caption: 'BRAIN FART', colour: '#65a30d', eyes: 'wide', mouth: 'o', prop: 'spiral' },
  'Clean sheet': { caption: 'CLEAN SHEET', colour: '#2563eb', eyes: 'happy', mouth: 'grin', prop: 'glove' },
  'Pure luck': { caption: 'PURE LUCK', colour: '#16a34a', eyes: 'side', mouth: 'grin', prop: 'clover' },
};

const INK = '#1a1412';
const line = { fill: 'none', stroke: INK, strokeWidth: 1.8, strokeLinecap: 'round' } as const;

const EYES: Readonly<Record<Eyes, React.ReactNode>> = {
  open: <path d="M18 18h.1M30 18h.1" {...line} strokeWidth={3.5} />,
  wide: (
    <g>
      <circle cx="18" cy="18" r="3.6" fill="#fff" stroke={INK} strokeWidth="1.2" />
      <circle cx="30" cy="18" r="3.6" fill="#fff" stroke={INK} strokeWidth="1.2" />
      <path d="M18 18h.1M30 18h.1" {...line} strokeWidth={2.8} />
    </g>
  ),
  happy: <path d="M15 19q3-4 6 0M27 19q3-4 6 0" {...line} />,
  angry: <path d="M14 14l7 3M34 14l-7 3M18 19h.1M30 19h.1" {...line} strokeWidth={2.4} />,
  side: <path d="M15 17h7M27 17h7M20 19h.1M32 19h.1" {...line} strokeWidth={2.2} />,
  shut: <path d="M15 17q3 3 6 0M27 17q3 3 6 0" {...line} />,
};

const MOUTHS: Readonly<Record<Mouth, React.ReactNode>> = {
  grin: <path d="M16 26h16q-2 7-8 7t-8-7z" fill="#fff" stroke={INK} strokeWidth="1.5" />,
  shout: <ellipse cx="24" cy="29" rx="6" ry="5.5" fill="#7a1e1e" stroke={INK} strokeWidth="1.5" />,
  flat: <path d="M18 29h12" {...line} />,
  frown: <path d="M17 31q7-7 14 0" {...line} />,
  smirk: <path d="M18 28q8 5 13-2" {...line} />,
  o: <circle cx="24" cy="29" r="3.2" fill="#7a1e1e" stroke={INK} strokeWidth="1.3" />,
};

/** Each prop sits top right, in a 14 x 14 space. */
const PROPS: Readonly<Record<Prop, React.ReactNode>> = {
  sweat: <path d="M7 1q6 8 0 11-6-3 0-11z" fill="#7dd3fc" stroke={INK} />,
  bulb: (
    <g>
      <circle cx="7" cy="6" r="5" fill="#fde047" stroke={INK} />
      <path d="M5 12h4" stroke={INK} strokeWidth="2" />
    </g>
  ),
  note: <path d="M5 11V2l7 2M5 11a2.4 2 0 1 1-.1 0z" fill={INK} stroke={INK} strokeWidth="1.6" />,
  star: <path d="M7 0l2 5h5l-4 3 2 5-5-3-5 3 2-5-4-3h5z" fill="#facc15" stroke={INK} />,
  flame: <path d="M7 0q7 7 4 11-4 4-8 0-2-4 2-6 0 3 2 3 2-3 0-8z" fill="#fb923c" stroke={INK} />,
  card: (
    <rect x="3" y="1" width="9" height="12" rx="1.5" fill="#dc2626" stroke={INK} transform="rotate(12 7 7)" />
  ),
  ball: (
    <g>
      <circle cx="7" cy="7" r="6" fill="#fff" stroke={INK} />
      <path d="M7 4l3 2-1 3H5L4 6z" fill={INK} />
    </g>
  ),
  shirt: <path d="M4 1l3 2 3-2 4 4-3 2v6H3V7L0 5z" fill="#e0f2fe" stroke={INK} />,
  glove: <path d="M3 13V6l1-4h2v3V1h2v4-4h2v5l3 0-2 4v3z" fill="#fff" stroke={INK} />,
  clover: (
    <g fill="#4ade80" stroke={INK}>
      <circle cx="4" cy="4" r="3.4" />
      <circle cx="10" cy="4" r="3.4" />
      <circle cx="4" cy="10" r="3.4" />
      <circle cx="10" cy="10" r="3.4" />
    </g>
  ),
  zap: <path d="M8 0L2 8h4l-1 6 7-9H8z" fill="#fde047" stroke={INK} />,
  question: (
    <text
      x="7"
      y="13"
      textAnchor="middle"
      fontSize="16"
      fontWeight="900"
      fill="#fff"
      stroke={INK}
      strokeWidth="0.8"
    >
      ?
    </text>
  ),
  flag: <path d="M3 14V1l10 3-10 4" fill="#fff" stroke={INK} strokeWidth="1.4" />,
  hand: <path d="M4 13q-4-4-2-6l2 1V2h2v4-5h2v5-4h2v5l2-2 1 2-4 6z" fill="#f2c29b" stroke={INK} />,
  spiral: (
    <path d="M7 7q2-1 1 2-3 2-4-1 0-5 5-5 6 1 4 7-3 5-9 3" fill="none" stroke="#fff" strokeWidth="1.8" />
  ),
  medal: (
    <g>
      <path d="M3 0l4 6 4-6" fill="none" stroke="#dc2626" strokeWidth="2.4" />
      <circle cx="7" cy="9" r="4.5" fill="#facc15" stroke={INK} />
    </g>
  ),
};

export const FaceSticker = ({ face }: { readonly face: Face }) => (
  <>
    <circle cx="24" cy="22" r="22" fill={face.colour} stroke="#fff" strokeWidth="2.5" />
    <g className="stk-bob">
      <circle cx="24" cy="22" r="15" fill="#b9774f" stroke={INK} strokeWidth="1.4" />
      <path d="M10 18q0-13 14-12 14-1 14 12-5-8-14-6-9-2-14 6z" fill={INK} />
      {EYES[face.eyes]}
      {MOUTHS[face.mouth]}
    </g>
    <g transform="translate(33 0)">{PROPS[face.prop]}</g>
    <rect x="1" y="37" width="46" height="10" rx="3" fill="#fff" stroke={INK} strokeWidth="1.4" />
    <text
      x="24"
      y="44.6"
      textAnchor="middle"
      fontSize={face.caption.length > 8 ? 5.6 : 7.4}
      fontWeight="900"
      fill={INK}
    >
      {face.caption}
    </text>
  </>
);
