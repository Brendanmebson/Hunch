/**
 * Beards, on the head grid. Each style is a few parts: hair along the jaw, a
 * moustache, something on the chin, sideburns. Parts are mixed per style, so
 * a new style is a line in BEARDS rather than a new drawing. The jaw part is
 * built from the face's own outline, so it follows every face shape.
 */

/** How the face is shaped below the cheekbones, measured from its outline. */
export type JawProfile = {
  /** Where the chin ends. */
  readonly chinY: number;
  /** Half the face's width at a height. */
  readonly halfWidth: (y: number) => number;
  /** The same for the default oval face, to compare against. */
  readonly reference: { readonly chinY: number; readonly halfWidth: (y: number) => number };
};

type Jaw = {
  /** How far the beard hangs below the chin. */
  readonly drop: number;
  /** Whether it joins up over the lip. Without, the mouth stays clear. */
  readonly hasStache: boolean;
  /** Under 1 is stubble: thin hair showing the skin through. */
  readonly opacity?: number;
  /** How narrow the bottom is: 1 is flat and square, near 0 comes to a point. */
  readonly tip?: number;
};

type Stache =
  | 'thin'
  | 'pencil'
  | 'walrus'
  | 'chevron'
  | 'horseshoe'
  | 'handlebar'
  | 'fumanchu'
  | 'toothbrush'
  | 'english';
type Chin = 'soul' | 'pad' | 'goatee' | 'point' | 'circle' | 'strap' | 'anchor' | 'curtain' | 'strip';
type Sides = 'burns' | 'mutton';

type BeardSpec = {
  readonly jaw?: Jaw;
  readonly stache?: Stache;
  readonly chin?: Chin;
  readonly sides?: Sides;
};

export const BEARDS: Readonly<Record<string, BeardSpec>> = {
  'bz-stubble': { jaw: { drop: 1.5, hasStache: true, opacity: 0.3 } },
  'bz-stubbleheavy': { jaw: { drop: 2.5, hasStache: true, opacity: 0.55 } },
  'bz-moustache': { stache: 'thin' },
  'bz-handlebar': { stache: 'handlebar' },
  'bz-pencil': { stache: 'pencil' },
  'bz-walrus': { stache: 'walrus' },
  'bz-chevron': { stache: 'chevron' },
  'bz-horseshoe': { stache: 'horseshoe' },
  'bz-soulpatch': { chin: 'soul' },
  'bz-goatee': { stache: 'thin', chin: 'goatee' },
  'bz-vandyke': { stache: 'pencil', chin: 'point' },
  'bz-anchor': { stache: 'thin', chin: 'anchor' },
  'bz-chinpuff': { chin: 'pad' },
  'bz-circle': { chin: 'circle' },
  'bz-chinstrap': { chin: 'strap' },
  'bz-sideburns': { sides: 'burns' },
  'bz-mutton': { sides: 'mutton', stache: 'thin' },
  'bz-short': { jaw: { drop: 2, hasStache: true } },
  'bz-boxed': { jaw: { drop: 2, hasStache: false } },
  'bz-medium': { jaw: { drop: 8, hasStache: true } },
  'bz-mediumclean': { jaw: { drop: 8, hasStache: false } },
  'bz-full': { jaw: { drop: 15, hasStache: true } },
  'bz-fullclean': { jaw: { drop: 15, hasStache: false } },
  'bz-long': { jaw: { drop: 26, hasStache: true } },
  'bz-longclean': { jaw: { drop: 26, hasStache: false } },
  'bz-viking': { jaw: { drop: 30, hasStache: true }, stache: 'walrus' },
  'bz-balbo': { stache: 'thin', chin: 'pad' },
  'bz-imperial': { stache: 'handlebar', chin: 'pad' },
  'bz-toothbrush': { stache: 'toothbrush' },
  'bz-english': { stache: 'english' },
  'bz-fumanchu': { stache: 'fumanchu' },
  'bz-strapstache': { stache: 'thin', chin: 'strap' },
  'bz-curtain': { chin: 'curtain' },
  'bz-strip': { chin: 'strip' },
  'bz-chopschin': { sides: 'mutton', stache: 'thin', chin: 'pad' },
  'bz-verdi': { jaw: { drop: 9, hasStache: true, tip: 0.75 } },
  'bz-squarefull': { jaw: { drop: 13, hasStache: true, tip: 1 } },
  'bz-garibaldi': { jaw: { drop: 20, hasStache: true, tip: 0.95 } },
  'bz-ducktail': { jaw: { drop: 20, hasStache: true, tip: 0.06 } },
  'bz-bandholz': { jaw: { drop: 38, hasStache: true, tip: 0.9 } },
};

const MIRROR = 'matrix(-1 0 0 1 160 0)';
const clamp = (value: number, low: number, high: number) => Math.min(high, Math.max(low, value));

/** Where the mouth is, and so where the chin parts below it start. */
const MOUTH_Y = 72;
/** The oval face's chin, which the chin shapes below were drawn for. */
const DRAWN_CHIN = 78;

const roundTo = (value: number) => Math.round(value * 10) / 10;

/** The face's right edge from the temple to the chin, pushed outward by a little. */
const edgePoints = (jaw: JawProfile, grow: number): [number, number][] => {
  const points: [number, number][] = [];
  for (let y = 49; y < jaw.chinY - 1; y += 3) points.push([80 + jaw.halfWidth(y) + grow, y]);
  return points;
};

/** Stretches an x about the face's middle, but not near it: the lip area stays put. */
const widen = (x: number, by: number) => (Math.abs(x - 80) > 10 ? 80 + (x - 80) * by : x);

/** The beard along the jaw. With a moustache it carries a gap for the mouth. */
const jawPath = (jaw: JawProfile, { drop, hasStache, tip: jawTip }: Jaw): string => {
  /** A long beard hangs from the cheeks and narrows toward its tip; a short one follows the jaw to the chin. */
  const isLong = drop > 4;
  const all = edgePoints(jaw, 0.7);
  const right = isLong ? all.filter(([, y]) => y <= 64) : all;
  const bottom = jaw.chinY + drop;
  const [xs, ys] = right[right.length - 1] ?? [100, 50];
  const reach = bottom - ys;
  const tip = jawTip ?? (isLong ? 0.4 : 1);
  const half = xs - 80;
  const curveRight = isLong
    ? `C${roundTo(xs + 0.8)} ${roundTo(ys + reach * 0.4)} ${roundTo(80 + half * tip)} ${roundTo(bottom - reach * 0.22)} 80 ${roundTo(bottom)}`
    : `C${roundTo(xs + 0.4)} ${roundTo(ys + reach * 0.55)} ${roundTo(80 + half * tip)} ${roundTo(bottom - 0.8)} 80 ${roundTo(bottom)}`;
  const curveLeft = isLong
    ? `C${roundTo(160 - (80 + half * tip))} ${roundTo(bottom - reach * 0.22)} ${roundTo(160 - xs - 0.8)} ${roundTo(ys + reach * 0.4)} ${roundTo(160 - xs)} ${roundTo(ys)}`
    : `C${roundTo(160 - (80 + half * tip))} ${roundTo(bottom - 0.8)} ${roundTo(160 - xs - 0.4)} ${roundTo(ys + reach * 0.55)} ${roundTo(160 - xs)} ${roundTo(ys)}`;
  const down = right.map(([x, y]) => `L${roundTo(x)} ${y}`).join(' ');
  const up = [...right]
    .reverse()
    .map(([x, y]) => `L${roundTo(160 - x)} ${y}`)
    .join(' ');
  const top = right[0] ?? [100, 49];
  const spread = jaw.halfWidth(60) / jaw.reference.halfWidth(60);
  const inner = hasStache
    ? `C${roundTo(widen(62.4, spread))} 58 66 62 72 63.6 Q80 61.4 88 63.6 C94 62 ${roundTo(widen(97.6, spread))} 58 ${roundTo(top[0])} 49 Z M72.6 68.8 a7.4 3.1 0 1 0 14.8 0 a7.4 3.1 0 1 0 -14.8 0 Z`
    : `C${roundTo(widen(62.2, spread))} 62 65 69.4 71 71 Q80 72.6 89 71 C95 69.4 ${roundTo(widen(97.8, spread))} 62 ${roundTo(top[0])} 49 Z`;
  return `M${roundTo(top[0])} 49 ${down} ${curveRight} ${curveLeft} ${up} L${roundTo(160 - top[0])} 49 ${inner}`;
};

/** A line along the jaw itself, for a chin strap. */
const strapPath = (jaw: JawProfile): string => {
  const right = edgePoints(jaw, -1);
  const down = right.map(([x, y]) => `${roundTo(x)} ${y}`).join(' L');
  const up = [...right]
    .reverse()
    .map(([x, y]) => `${roundTo(160 - x)} ${y}`)
    .join(' L');
  return `M${down} L80 ${roundTo(jaw.chinY + 0.6)} L${up}`;
};

const STACHES: Readonly<Record<Exclude<Stache, 'pencil' | 'handlebar'>, string>> = {
  thin: 'M70.5 63.8 Q75.5 61.4 80 63.4 Q84.5 61.4 89.5 63.8 Q87 67.4 80 65.8 Q73 67.4 70.5 63.8 Z',
  walrus: 'M67.6 63.4 Q74 60 80 62.6 Q86 60 92.4 63.4 Q94 70 87.6 68.6 Q80 66.2 72.4 68.6 Q66 70 67.6 63.4 Z',
  toothbrush: 'M75 63 Q80 61.8 85 63 L85 66.6 Q80 65.4 75 66.6 Z',
  english:
    'M80 64.4 Q74 62 69.6 64.6 Q66.6 66.4 66 63 Q66.8 67.8 72 66.8 Q76 66 80 66.2 Q84 66 88 66.8 Q93.2 67.8 94 63 Q93.4 66.4 90.4 64.6 Q86 62 80 64.4 Z',
  fumanchu: 'M70 62.8 Q80 60.8 90 62.8 L91 93 L88.4 93 L87 66.2 Q80 64.6 73 66.2 L71.6 93 L69 93 Z',
  chevron: 'M70 62.2 Q80 59.6 90 62.2 L89.2 66 Q80 64 70.8 66 Z',
  horseshoe: 'M70 62.4 Q80 60.6 90 62.4 L91.2 75 L88 75 L87.2 65.8 Q80 64.4 72.8 65.8 L72 75 L68.8 75 Z',
};

const CHINS: Readonly<Record<Exclude<Chin, 'strap'>, string>> = {
  soul: 'M77.6 72.6 Q80 71.8 82.4 72.6 Q82.8 76.6 80 77.8 Q77.2 76.6 77.6 72.6 Z',
  pad: 'M74 72.6 Q80 71 86 72.6 Q85.6 78.6 80 79.4 Q74.4 78.6 74 72.6 Z',
  goatee: 'M73.4 72 Q80 70.4 86.6 72 Q87.8 79.6 80 81.4 Q72.2 79.6 73.4 72 Z',
  point: 'M75 72.4 Q80 70.8 85 72.4 Q83.8 79.6 80 85.4 Q76.2 79.6 75 72.4 Z',
  circle:
    'M71.5 64.4 Q75.8 62.6 80 64 Q84.2 62.6 88.5 64.4 Q91.4 70.4 88 75.6 Q84.4 80.4 80 80.4 Q75.6 80.4 72 75.6 Q68.6 70.4 71.5 64.4 Z',
  anchor: 'M73.6 70.4 Q73 78 80 79.4 Q87 78 86.4 70.4',
  curtain: 'M62 52 C62.4 66 67 76 80 78 C93 76 97.6 66 98 52',
  strip: 'M80 71.6 L80 79',
};

type BeardProps = { readonly id: string; readonly colour: string; readonly jaw: JawProfile };

export const Beard = ({ id, colour, jaw }: BeardProps) => {
  const spec = BEARDS[id];
  if (!spec) return null;
  const line = { stroke: colour, strokeLinecap: 'round', strokeLinejoin: 'round', fill: 'none' } as const;
  const { jaw: along, stache, chin, sides } = spec;
  /** Chin pieces were drawn for the oval face; stretch them to this one's width and length. */
  const fitX = clamp(jaw.halfWidth(MOUTH_Y) / jaw.reference.halfWidth(MOUTH_Y), 0.75, 1.3);
  const fitY = clamp((jaw.chinY - MOUTH_Y) / (DRAWN_CHIN - MOUTH_Y), 0.7, 1.6);
  const fitChin = `translate(80 ${MOUTH_Y}) scale(${roundTo(fitX)} ${roundTo(fitY)}) translate(-80 -${MOUTH_Y})`;
  const spread = jaw.halfWidth(56) / jaw.reference.halfWidth(56);
  return (
    <g>
      {along ? (
        <path d={jawPath(jaw, along)} fill={colour} fillRule="evenodd" opacity={along.opacity ?? 1} />
      ) : null}
      {sides ? (
        <g
          fill={colour}
          transform={`translate(80 0) scale(${roundTo(clamp(spread, 1, 1.3))} 1) translate(-80 0)`}
        >
          {[undefined, MIRROR].map((transform) => (
            <path
              key={transform ?? 'right'}
              transform={transform}
              d={
                sides === 'burns'
                  ? 'M59.6 45 L63 45 L63.4 60 L60.4 56 Z'
                  : 'M59.4 45 L63.6 45 Q64 58 68 67.6 L62.4 63 Q59.6 56 59.4 45 Z'
              }
            />
          ))}
        </g>
      ) : null}
      {chin === 'strap' ? <path d={strapPath(jaw)} {...line} strokeWidth="2.2" /> : null}
      {chin === 'circle' || chin === 'anchor' || chin === 'strip' ? (
        <g transform={fitChin}>
          <path d={CHINS[chin]} {...line} strokeWidth={chin === 'strip' ? 1.8 : 2.4} />
        </g>
      ) : null}
      {chin === 'curtain' ? <path d={strapPath(jaw)} {...line} strokeWidth="4.2" /> : null}
      {chin === 'soul' || chin === 'pad' || chin === 'goatee' || chin === 'point' ? (
        <g transform={fitChin}>
          <path d={CHINS[chin]} fill={colour} />
        </g>
      ) : null}
      {stache === 'pencil' ? <path d="M72.6 64.6 Q80 62.8 87.4 64.6" {...line} strokeWidth="1.7" /> : null}
      {stache === 'handlebar' ? (
        <g {...line} strokeWidth="2.4">
          {[undefined, MIRROR].map((transform) => (
            <path
              key={transform ?? 'right'}
              transform={transform}
              d="M80 64 Q75 61.8 71.5 64.4 Q68.6 66.4 67.6 62.8"
            />
          ))}
        </g>
      ) : null}
      {stache && stache !== 'pencil' && stache !== 'handlebar' ? (
        <path d={STACHES[stache]} fill={colour} />
      ) : null}
    </g>
  );
};
