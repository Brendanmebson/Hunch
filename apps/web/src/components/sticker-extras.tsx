import type { ReactNode } from 'react';
import { StickerBanner } from './sticker-banner';
import { EYES, FaceSticker, MOUTHS, PROPS, type Eyes, type Mouth, type Prop } from './sticker-faces';

/** The later stickers, in several styles so a pack doesn't look like one drawing recoloured. */

const INK = '#1a1412';
const GOLD = '#facc15';

/** Words stacked in the middle of a shape, sized to the longest one. */
const Words = ({
  text,
  y = 24,
  fill = '#fff',
}: {
  readonly text: string;
  readonly y?: number;
  readonly fill?: string;
}) => {
  const lines = text.toUpperCase().split(' ');
  const size = Math.min(11, 48 / Math.max(...lines.map((line) => line.length)), 27 / lines.length);
  return (
    <text
      textAnchor="middle"
      fontSize={size}
      fontWeight="900"
      fill={fill}
      stroke={INK}
      strokeWidth="1.6"
      paintOrder="stroke"
    >
      {lines.map((line, index) => (
        <tspan key={`${line}-${index}`} x="24" y={y + (index - (lines.length - 1) / 2) * size + size * 0.35}>
          {line}
        </tspan>
      ))}
    </text>
  );
};

const BURST =
  '24,0 29,9 39,4 38,14 48,17 40,24 48,32 37,34 40,45 29,40 24,48 19,40 8,45 11,34 0,32 8,24 0,17 10,14 9,4 19,9';

const burst = (text: string, colour: string) => (
  <g className="stk-wobble">
    <polygon points={BURST} fill={colour} stroke="#fff" strokeWidth="2" strokeLinejoin="round" />
    <Words text={text} />
  </g>
);

const bubble = (text: string, colour: string) => (
  <g className="stk-bob">
    <path
      d="M6 3h36q5 0 5 5v24q0 5-5 5H22l-11 10 2-10H6q-5 0-5-5V8q0-5 5-5z"
      fill={colour}
      stroke="#fff"
      strokeWidth="2"
      strokeLinejoin="round"
    />
    <Words text={text} y={20} />
  </g>
);

const stamp = (text: string, colour: string) => (
  <g transform="rotate(-9 24 24)">
    <g className="stk-tip">
      <circle cx="24" cy="24" r="23" fill="#fff" stroke={colour} strokeWidth="2.5" />
      <circle cx="24" cy="24" r="19" fill={colour} stroke={colour} strokeDasharray="2 2" />
      <Words text={text} />
    </g>
  </g>
);

/** A football with a face. */
const ball = (caption: string, eyes: Eyes, mouth: Mouth) => (
  <>
    <g className="stk-bob">
      <circle cx="24" cy="20" r="19" fill="#fff" stroke={INK} strokeWidth="1.6" />
      <path d="M24 1.5l6 4.5-2 3h-8l-2-3zM5.5 17l4-7 4 4-2 8-5 1zM42.5 17l-4-7-4 4 2 8 5 1z" fill={INK} />
      <g transform="translate(0 3)">
        {EYES[eyes]}
        {MOUTHS[mouth]}
      </g>
    </g>
    <StickerBanner caption={caption} />
  </>
);

/** A big yellow reaction face. */
const emote = (caption: string, eyes: Eyes, mouth: Mouth, prop: Prop, colour = GOLD) => (
  <>
    <g className="stk-wobble">
      <circle cx="24" cy="21" r="20" fill={colour} stroke={INK} strokeWidth="1.6" />
      <g transform="translate(24 24) scale(1.25) translate(-24 -24)">
        {EYES[eyes]}
        {MOUTHS[mouth]}
      </g>
      <g transform="translate(33 -1)">{PROPS[prop]}</g>
    </g>
    <StickerBanner caption={caption} />
  </>
);

const eyesAndNose = (
  <>
    <circle cx="19" cy="20" r="1.9" fill={INK} />
    <circle cx="29" cy="20" r="1.9" fill={INK} />
  </>
);

const ANIMALS = {
  goat: (
    <>
      <path d="M17 11q-9-10-13-3 6 0 9 8zM31 11q9-10 13-3-6 0-9 8z" fill="#a8a29e" stroke={INK} />
      <path d="M13 17l-10 4 9 4zM35 17l10 4-9 4z" fill="#e7e5e4" stroke={INK} />
      <path d="M14 14q10-8 20 0l-4 17q-6 6-12 0z" fill="#f5f5f4" stroke={INK} strokeWidth="1.4" />
      <path d="M21 33l3 8 3-8z" fill="#d6d3d1" stroke={INK} />
      {eyesAndNose}
      <path d="M21 29q3 2 6 0" fill="none" stroke={INK} strokeWidth="1.4" />
    </>
  ),
  sheep: (
    <>
      {[
        [14, 14],
        [24, 9],
        [34, 14],
        [10, 23],
        [38, 23],
        [15, 32],
        [33, 32],
        [24, 34],
      ].map(([cx, cy]) => (
        <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="7.5" fill="#fff" stroke={INK} />
      ))}
      <ellipse cx="24" cy="22" rx="10" ry="12" fill="#44403c" />
      <circle cx="20" cy="19" r="2.6" fill="#fff" />
      <circle cx="28" cy="19" r="2.6" fill="#fff" />
      <path d="M20 19h.1M28 19h.1" stroke={INK} strokeWidth="2.4" strokeLinecap="round" />
      <path d="M21 28q3 2 6 0" fill="none" stroke="#fff" strokeWidth="1.4" />
    </>
  ),
  lion: (
    <>
      <polygon points={BURST} transform="translate(2.4 0) scale(0.9)" fill="#c2410c" stroke={INK} />
      <circle cx="24" cy="21" r="13" fill="#fbbf24" stroke={INK} strokeWidth="1.3" />
      {eyesAndNose}
      <path d="M21 25h6l-3 3z" fill={INK} />
      <path d="M24 28q-3 4-6 1M24 28q3 4 6 1" fill="none" stroke={INK} strokeWidth="1.3" />
    </>
  ),
  chicken: (
    <>
      <path d="M19 8q1-7 5-3 2-6 6 0 5-2 2 6z" fill="#dc2626" stroke={INK} />
      <circle cx="24" cy="22" r="14" fill="#fff" stroke={INK} strokeWidth="1.3" />
      {eyesAndNose}
      <path d="M19 25h10l-5 6z" fill="#f59e0b" stroke={INK} />
      <path d="M22 31q2 6 4 0z" fill="#dc2626" stroke={INK} />
    </>
  ),
  donkey: (
    <>
      <path d="M16 13L9 0q10 1 12 11zM32 13l7-13q-10 1-12 11z" fill="#9ca3af" stroke={INK} />
      <path d="M14 14q10-7 20 0l-2 18q-8 8-16 0z" fill="#9ca3af" stroke={INK} strokeWidth="1.3" />
      <ellipse cx="24" cy="30" rx="8" ry="6" fill="#e5e7eb" stroke={INK} />
      {eyesAndNose}
      <path d="M21 29h.1M27 29h.1" stroke={INK} strokeWidth="2.6" strokeLinecap="round" />
      <path d="M20 33h8" stroke={INK} strokeWidth="1.3" />
    </>
  ),
  owl: (
    <>
      <path d="M9 4l9 6h12l9-6v22q-3 12-15 12T9 26z" fill="#92400e" stroke={INK} strokeWidth="1.3" />
      <circle cx="17" cy="19" r="7" fill="#fff" stroke={INK} />
      <circle cx="31" cy="19" r="7" fill="#fff" stroke={INK} />
      <circle cx="17" cy="19" r="2.8" fill={INK} />
      <circle cx="31" cy="19" r="2.8" fill={INK} />
      <path d="M21 25h6l-3 6z" fill="#f59e0b" stroke={INK} />
    </>
  ),
  dog: (
    <>
      <circle cx="24" cy="22" r="14" fill="#d6a06a" stroke={INK} strokeWidth="1.3" />
      <path d="M13 11Q1 8 6 28q8-1 9-11zM35 11q12-3 7 17-8-1-9-11z" fill="#7c4a21" stroke={INK} />
      {eyesAndNose}
      <ellipse cx="24" cy="26" rx="3.4" ry="2.4" fill={INK} />
      <path d="M20 30q4 3 8 0" fill="none" stroke={INK} strokeWidth="1.3" />
      <path d="M22 31q2 7 4 0z" fill="#f472b6" stroke={INK} />
    </>
  ),
  snake: (
    <>
      <path
        d="M8 33q16 8 28 0t-8-9q-18-1-12-10"
        fill="none"
        stroke="#16a34a"
        strokeWidth="7"
        strokeLinecap="round"
      />
      <circle cx="21" cy="12" r="9" fill="#22c55e" stroke={INK} strokeWidth="1.3" />
      <path d="M17 10h.1M24 10h.1" stroke={INK} strokeWidth="2.6" strokeLinecap="round" />
      <path d="M29 14l9 1m0 0l4-3m-4 3l4 3" fill="none" stroke="#dc2626" strokeWidth="1.6" />
    </>
  ),
} as const;

const animal = (caption: string, kind: keyof typeof ANIMALS, colour: string) => (
  <>
    <circle cx="24" cy="21" r="21.5" fill={colour} stroke="#fff" strokeWidth="2" />
    <g className="stk-bob">{ANIMALS[kind]}</g>
    <StickerBanner caption={caption} />
  </>
);

const EMBLEMS = {
  crown: <path d="M10 30V11l8 8 6-13 6 13 8-8v19z" />,
  ball: (
    <>
      <circle cx="24" cy="19" r="13" />
      <path d="M24 12l7 5-3 8h-8l-3-8zM24 6v6M31 17l6-3M28 25l4 5M20 25l-4 5M17 17l-6-3" fill="none" />
    </>
  ),
  trophy: <path d="M14 7h20v8q-1 9-8 10v5h6v4H16v-4h6v-5q-7-1-8-10zM14 10H8q0 9 8 10M34 10h6q0 9-8 10" />,
  star: <path d="M24 5l4.5 10 11 1-8 8 2.5 11-10-6-10 6 2.5-11-8-8 11-1z" />,
  shield: <path d="M11 7h26v13q-2 11-13 15-11-4-13-15z" />,
  flame: <path d="M24 4q15 14 9 24-8 12-18 0-5-9 4-14 0 7 5 7 5-6 0-17z" />,
} as const;

/** Gold on black with sparkles: the dear ones. */
const gold = (caption: string, emblem: keyof typeof EMBLEMS) => (
  <>
    <circle cx="24" cy="21" r="22" fill="#171717" stroke={GOLD} strokeWidth="2.4" />
    <circle cx="24" cy="21" r="18.5" fill="none" stroke={GOLD} strokeWidth="0.8" strokeDasharray="1.5 2.5" />
    <g className="stk-bob" fill={GOLD} stroke="#a16207" strokeWidth="1.3" strokeLinejoin="round">
      {EMBLEMS[emblem]}
    </g>
    {[
      [6, 8, 1],
      [42, 12, 2],
      [38, 34, 3],
    ].map(([x, y, n]) => (
      <path
        key={n}
        d={`M${x} ${(y ?? 0) - 4}q0 4 4 4-4 0-4 4 0-4-4-4 4 0 4-4z`}
        fill="#fef9c3"
        className={`stk-puff${n === 1 ? '' : ` stk-puff-${n}`}`}
      />
    ))}
    <StickerBanner caption={caption} fill={GOLD} />
  </>
);

const face = (caption: string, colour: string, eyes: Eyes, mouth: Mouth, prop: Prop) => (
  <FaceSticker face={{ caption, colour, eyes, mouth, prop }} />
);

export const EXTRA_STICKERS: Readonly<Record<string, ReactNode>> = {
  // Pidgin banter
  'Abeg!': bubble('Abeg!', '#0f766e'),
  'No shaking': face('NO SHAKING', '#15803d', 'happy', 'smirk', 'hand'),
  'E pain am': face('E PAIN AM', '#be185d', 'shut', 'frown', 'sweat'),
  'Oya now': burst('Oya now', '#ea580c'),
  'I no gree': stamp('I no gree', '#b91c1c'),
  'God when': bubble('God when', '#7c3aed'),
  // Matchday
  'Offside!': face('OFFSIDE!', '#1d4ed8', 'angry', 'shout', 'flag'),
  'Penalty!': burst('Penalty!', '#dc2626'),
  'Full time': stamp('Full time', '#111827'),
  'Extra time': ball('EXTRA TIME', 'wide', 'flat'),
  'Own goal': face('OWN GOAL', '#475569', 'wide', 'frown', 'ball'),
  'Top bins': burst('Top bins', '#16a34a'),
  // Wahala
  'Chai!': burst('Chai!', '#7c3aed'),
  'E be things': bubble('E be things', '#334155'),
  'Na wa o': face('NA WA O', '#b45309', 'side', 'o', 'question'),
  'See gobe': ball('SEE GOBE', 'wide', 'o'),
  'I don tire': face('I DON TIRE', '#64748b', 'shut', 'flat', 'spiral'),
  'Free me': bubble('Free me', '#be123c'),
  // Terrace
  'Champions!': burst('Champions!', '#ca8a04'),
  'Sub am': stamp('Sub am', '#0369a1'),
  'Derby day': burst('Derby day', '#c8102e'),
  'We dey here': bubble('We dey here', '#15803d'),
  'Last minute!': ball('LAST MINUTE!', 'happy', 'shout'),
  Respect: stamp('Respect', '#0d5c3a'),
  // Tactics
  Masterclass: stamp('Masterclass', '#6d28d9'),
  'False nine': face('FALSE NINE', '#0891b2', 'side', 'smirk', 'question'),
  'Tiki-taka': ball('TIKI-TAKA', 'happy', 'smirk'),
  'Sack the coach': bubble('Sack the coach', '#b91c1c'),
  'No defence': face('NO DEFENCE', '#a16207', 'wide', 'o', 'glove'),
  'Bottled it': burst('Bottled it', '#475569'),
  // Derby day
  'War ready': face('WAR READY', '#991b1b', 'angry', 'grin', 'flame'),
  'Our city': stamp('Our city', '#1d4ed8'),
  'Bragging rights': burst('Bragging rights', '#9333ea'),
  'Red mist': ball('RED MIST', 'angry', 'frown'),
  'Who owns town?': bubble('Who owns town?', '#c2410c'),
  'Silence!': face('SILENCE!', '#111827', 'angry', 'flat', 'hand'),
  'Cry more': face('CRY MORE', '#0284c7', 'happy', 'grin', 'sweat'),
  'Same time next year': bubble('Same time next year', '#0f766e'),
  // Big reactions
  LOL: emote('LOL', 'happy', 'shout', 'sweat'),
  'No way!': emote('NO WAY!', 'wide', 'o', 'zap'),
  Crying: emote('CRYING', 'shut', 'frown', 'sweat', '#7dd3fc'),
  'Side eye': emote('SIDE EYE', 'side', 'flat', 'question'),
  'Mind blown': emote('MIND BLOWN', 'wide', 'shout', 'flame', '#fb923c'),
  Sleeping: emote('SLEEPING', 'shut', 'o', 'spiral', '#c4b5fd'),
  Nervous: emote('NERVOUS', 'wide', 'flat', 'sweat', '#bef264'),
  'Love it': emote('LOVE IT', 'happy', 'grin', 'star', '#f9a8d4'),
  // Animal FC
  'The goat': animal('THE GOAT', 'goat', '#0d5c3a'),
  'Sheep pick': animal('SHEEP PICK', 'sheep', '#38bdf8'),
  'Lion heart': animal('LION HEART', 'lion', '#7c2d12'),
  'Chicken out': animal('CHICKEN OUT', 'chicken', '#f97316'),
  'Donkey!': animal('DONKEY!', 'donkey', '#7c3aed'),
  'Wise owl': animal('WISE OWL', 'owl', '#1e3a8a'),
  'Top dog': animal('TOP DOG', 'dog', '#be123c'),
  'Snake move': animal('SNAKE MOVE', 'snake', '#fde68a'),
  // Gold legends
  'Legend status': gold('LEGEND', 'crown'),
  'Golden ball': gold('GOLDEN BALL', 'ball'),
  'King of calls': gold('KING OF CALLS', 'crown'),
  Untouchable: gold('UNTOUCHABLE', 'shield'),
  'Called it': gold('CALLED IT', 'star'),
  Icon: gold('ICON', 'flame'),
  'Hall of fame': gold('HALL OF FAME', 'trophy'),
  Immortal: gold('IMMORTAL', 'shield'),
};
