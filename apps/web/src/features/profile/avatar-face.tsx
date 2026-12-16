/**
 * The head and face, on the head grid (chin near 80,77). Every choice is drawn
 * one way for a man and another for a woman.
 */

import { Beard, type JawProfile } from './avatar-beard';
import type { Outfit } from '@hunch/scoring';
import { INK, mix, shade } from './avatar-paint';

// Face shape ------------------------------------------------------------------------

/** One curve down the right of the face: two control points and where it ends. */
type Curve = readonly [number, number, number, number, number, number];

/** From the right temple (102,47) to the middle of the chin. The left side mirrors it. */
const JAWS: Readonly<Record<string, readonly Curve[]>> = {
  'fs-oval': [
    [102, 57, 100, 65, 95, 70],
    [91, 75, 86, 78, 80, 78],
  ],
  'fs-round': [
    [103.5, 59, 102, 68, 95.5, 73],
    [91, 76.5, 86, 77.5, 80, 77.5],
  ],
  'fs-square': [
    [102, 56, 101.5, 62, 100.5, 67],
    [98.5, 73.5, 93, 77.5, 86, 77.5],
    [84, 77.5, 82, 77.5, 80, 77.5],
  ],
  'fs-heart': [
    [102, 56, 99, 63, 92, 70],
    [87, 75.5, 84, 79, 80, 79],
  ],
  'fs-long': [
    [102, 59, 101, 69, 96, 75],
    [92, 80, 86, 82, 80, 82],
  ],
  'fs-diamond': [
    [105.5, 55, 101, 62, 95, 68],
    [89, 74, 84, 79.5, 80, 79.5],
  ],
  'fs-triangle': [
    [102, 58, 103.5, 66, 102.5, 71],
    [100, 76, 92, 78, 80, 78],
  ],
  'fs-inverted': [
    [102, 56, 97, 64, 90, 72],
    [86, 77, 83, 80.5, 80, 80.5],
  ],
  'fs-rectangle': [
    [102, 59, 101.5, 67, 100.5, 72],
    [99, 78, 93, 81.5, 86, 81.5],
    [84, 81.5, 82, 81.5, 80, 81.5],
  ],
  'fs-pointed': [
    [102, 56, 98, 64, 92, 71],
    [88, 76, 84, 81, 80, 82],
  ],
  'fs-softsquare': [
    [102, 57, 101.5, 63, 100, 68],
    [98, 74, 91, 77.5, 84, 77.8],
    [82.5, 77.8, 81.2, 77.8, 80, 77.8],
  ],
  'fs-wide': [
    [104.5, 58, 104, 67, 98.5, 73],
    [93, 77, 87, 78, 80, 78],
  ],
  'fs-narrow': [
    [100, 56, 98, 65, 94, 71],
    [90, 76, 85, 78.5, 80, 78.5],
  ],
  'fs-angular': [
    [102, 57, 101.5, 61, 101, 65],
    [100.5, 68.5, 93, 75, 87, 77.2],
    [85, 77.8, 82, 78, 80, 78],
  ],
  'fs-egg': [
    [101, 57, 98, 66, 92, 72],
    [88, 76, 84, 78.5, 80, 78.5],
  ],
  'fs-baby': [
    [104, 57, 103.5, 64, 98, 70],
    [93, 74, 87, 75.5, 80, 75.5],
  ],
  'fs-heavy': [
    [103.5, 57, 104, 66, 101.5, 72],
    [99, 77, 91, 79.5, 80, 79.5],
  ],
  'fs-taper': [
    [101, 57, 98, 66, 93, 74],
    [89.5, 79, 85, 82, 80, 82],
  ],
  'fs-chubby': [
    [105, 58, 105, 68, 100, 74],
    [95, 78, 88, 79, 80, 79],
  ],
  'fs-strong': [
    [103, 58, 103, 66, 102, 71],
    [101, 76, 94, 78.5, 86, 78.5],
    [84, 78.5, 82, 78.5, 80, 78.5],
  ],
  'fs-slimoval': [
    [101, 57, 98.5, 65.5, 94, 71],
    [90, 76, 85, 78, 80, 78],
  ],
  'fs-fulloval': [
    [103, 58, 101.5, 66.5, 96.5, 72],
    [92, 76.5, 86.5, 78, 80, 78],
  ],
  'fs-bluntoval': [
    [102, 57, 100, 65, 95.5, 70.5],
    [91.5, 75, 87, 77.5, 83, 77.8],
    [81.8, 77.9, 80.8, 77.9, 80, 77.9],
  ],
  'fs-highcheek': [
    [103, 53, 101, 62, 95.5, 69],
    [91, 75, 85.5, 78, 80, 78],
  ],
  'fs-softegg': [
    [101.5, 57, 99, 66, 93.5, 72.5],
    [89, 77, 84.5, 79, 80, 79],
  ],
  'fs-tallegg': [
    [101.5, 58, 99.5, 68, 94, 75],
    [90, 79.5, 85, 81, 80, 81],
  ],
  'fs-shortegg': [
    [102, 56, 100, 63, 95, 68],
    [91, 72.5, 86, 74.5, 80, 74.5],
  ],
  'fs-pearoval': [
    [102, 58, 102.5, 65, 100, 70],
    [96.5, 75, 89, 78, 80, 78],
  ],
};

export const headPath = (shape: string, isFemale: boolean): string => {
  const curves = JAWS[shape] ?? JAWS['fs-oval'] ?? [];
  /** A woman's jaw is drawn a little narrower below the cheeks. */
  const fit = (x: number, y: number) => (isFemale && y >= 60 ? 80 + (x - 80) * 0.93 : x);
  const right = curves.map(
    ([ax, ay, bx, by, x, y]) => `C${fit(ax, ay)} ${ay} ${fit(bx, by)} ${by} ${fit(x, y)} ${y}`,
  );
  const left = [...curves].reverse().map(([ax, ay, bx, by], index) => {
    const before = curves[curves.length - index - 2];
    const [x, y] = before ? [before[4], before[5]] : [102, 47];
    return `C${160 - fit(bx, by)} ${by} ${160 - fit(ax, ay)} ${ay} ${160 - fit(x, y)} ${y}`;
  });
  return `M58 47 C58 34.5 67 28 80 28 C93 28 102 34.5 102 47 ${right.join(' ')} ${left.join(' ')} Z`;
};

/** Measured off the face's own outline, so beards and hair can follow the shape. */
const measureJaw = (shape: string, isFemale: boolean): Pick<JawProfile, 'chinY' | 'halfWidth'> => {
  const curves = JAWS[shape] ?? JAWS['fs-oval'] ?? [];
  const fit = (x: number, y: number) => (isFemale && y >= 60 ? 80 + (x - 80) * 0.93 : x);
  const points: [number, number][] = [[102, 47]];
  let [px, py] = [102, 47];
  for (const [ax, ay, bx, by, x, y] of curves) {
    const [cx, ex] = [fit(ax, ay), fit(bx, by)];
    const ox = fit(x, y);
    for (let step = 1; step <= 8; step += 1) {
      const t = step / 8;
      const u = 1 - t;
      points.push([
        u ** 3 * px + 3 * u * u * t * cx + 3 * u * t * t * ex + t ** 3 * ox,
        u ** 3 * py + 3 * u * u * t * ay + 3 * u * t * t * by + t ** 3 * y,
      ]);
    }
    [px, py] = [ox, y];
  }
  /** Half the face's width at a height: the cranium above the jaw is always 22. */
  const halfWidth = (y: number): number => {
    for (let index = 1; index < points.length; index += 1) {
      const [x0, y0] = points[index - 1] ?? [102, 47];
      const [x1, y1] = points[index] ?? [80, 78];
      if (y >= y0 && y <= y1) return (y1 === y0 ? x1 : x0 + ((x1 - x0) * (y - y0)) / (y1 - y0)) - 80;
    }
    return y < 47 ? 22 : 0;
  };
  return { chinY: py, halfWidth };
};

const OVAL_JAW = measureJaw('fs-oval', false);

export const jawProfile = (shape: string, isFemale: boolean): JawProfile => ({
  ...measureJaw(shape, isFemale),
  reference: OVAL_JAW,
});

// Ears and earrings -----------------------------------------------------------------

type EarShape = { readonly x: number; readonly rx: number; readonly ry: number; readonly tilt: number };

const EARS: Readonly<Record<string, EarShape>> = {
  'ea-round': { x: 57.5, rx: 5, ry: 6.5, tilt: 0 },
  'ea-small': { x: 58.2, rx: 3.8, ry: 5, tilt: 0 },
  'ea-large': { x: 56.6, rx: 6.4, ry: 8.6, tilt: -4 },
  'ea-out': { x: 55.2, rx: 6.6, ry: 7, tilt: -20 },
  'ea-pointed': { x: 57.5, rx: 5, ry: 6.5, tilt: 0 },
};

const BOTH_SIDES = [undefined, 'matrix(-1 0 0 1 160 0)'] as const;

export const Ears = ({ id, skin }: { readonly id: string; readonly skin: string }) => {
  const ear = EARS[id] ?? EARS['ea-round'];
  if (!ear) return null;
  const inner = shade(skin, -0.2);
  return (
    <>
      {BOTH_SIDES.map((side) => (
        <g key={side ?? 'left'} transform={side}>
          <g transform={`rotate(${ear.tilt} ${ear.x} 54)`}>
            {id === 'ea-pointed' ? (
              <path
                d="M62 49 C57 48 54 45 49 40 C51 48 51 55 54 58.5 C56 61.5 60 61.5 62 59 Z"
                fill={skin}
                stroke={INK}
                strokeWidth="1.1"
                strokeLinejoin="round"
              />
            ) : (
              <ellipse
                cx={ear.x}
                cy="54"
                rx={ear.rx}
                ry={ear.ry}
                fill={skin}
                stroke={INK}
                strokeWidth="1.1"
              />
            )}
            <path
              d={`M${ear.x + 1} ${54 - ear.ry * 0.55} Q${ear.x - ear.rx * 0.65} ${53} ${ear.x} ${54 + ear.ry * 0.5}`}
              stroke={inner}
              strokeWidth="1.2"
              strokeLinecap="round"
              fill="none"
            />
          </g>
        </g>
      ))}
    </>
  );
};

const GOLD = '#ffd23f';
const GOLD_EDGE = '#a87f00';

export const Earrings = ({ id, ears }: { readonly id: string; readonly ears: string }) => {
  if (id === 'er-none') return null;
  const ear = EARS[ears] ?? EARS['ea-round'];
  if (!ear) return null;
  const x = ear.x - 0.6;
  /** The lobe. */
  const y = 54 + ear.ry;
  const piece = () => {
    switch (id) {
      case 'er-pearls':
        return <circle cx={x} cy={y} r="2.7" fill="#fbf7ef" stroke="#b9ad99" strokeWidth="0.7" />;
      case 'er-hoops':
      case 'er-bighoops': {
        const r = id === 'er-hoops' ? 4 : 7;
        return (
          <>
            <circle cx={x} cy={y + r - 1} r={r} fill="none" stroke={GOLD_EDGE} strokeWidth="2.4" />
            <circle cx={x} cy={y + r - 1} r={r} fill="none" stroke={GOLD} strokeWidth="1.3" />
          </>
        );
      }
      case 'er-drops':
        return (
          <g stroke={GOLD_EDGE} strokeWidth="0.8">
            <path d={`M${x} ${y} v5`} />
            <path d={`M${x} ${y + 4} q4.5 6 0 8.5 q-4.5 -2.5 0 -8.5 Z`} fill="#33c7ff" />
            <circle cx={x} cy={y} r="1.6" fill={GOLD} />
          </g>
        );
      default:
        return <circle cx={x} cy={y} r="2.2" fill={GOLD} stroke={GOLD_EDGE} strokeWidth="0.7" />;
    }
  };
  return (
    <>
      {BOTH_SIDES.map((side) => (
        <g key={side ?? 'left'} transform={side}>
          {piece()}
        </g>
      ))}
    </>
  );
};

// Eyes ------------------------------------------------------------------------------

/**
 * Half the width, how far the upper and lower lids open, how much the outer corner
 * lifts, and how far the upper lid droops over the eye.
 */
type EyeShape = {
  readonly w: number;
  readonly up: number;
  readonly down: number;
  readonly lift: number;
  readonly droop: number;
};

const EYE_SHAPES: Readonly<Record<string, EyeShape>> = {
  'ey-almond': { w: 5.7, up: 5.4, down: 4.4, lift: 0, droop: 0 },
  'ey-round': { w: 5.2, up: 7.4, down: 6, lift: 0, droop: 0 },
  'ey-big': { w: 6.6, up: 8, down: 6, lift: 0, droop: 0 },
  'ey-narrow': { w: 6, up: 3.4, down: 2.8, lift: 0.3, droop: 0 },
  'ey-upturned': { w: 5.8, up: 5.4, down: 4, lift: 2.2, droop: 0 },
  'ey-downturned': { w: 5.8, up: 5.4, down: 4.2, lift: -1.8, droop: 0 },
  'ey-hooded': { w: 5.7, up: 5.6, down: 4.4, lift: 0, droop: 2 },
  'ey-sleepy': { w: 5.7, up: 5.6, down: 4.4, lift: -0.4, droop: 4.2 },
};

const EYE_COLOURS: Readonly<Record<string, string>> = {
  'ec-brown': '#6b4024',
  'ec-dark': '#2f1b10',
  'ec-hazel': '#8a6a2c',
  'ec-amber': '#c07a1a',
  'ec-green': '#3f7f4c',
  'ec-blue': '#3b72ad',
  'ec-grey': '#728390',
};

type EyeProps = {
  /** 1 for the eye on the left of the picture, -1 for the right. */
  readonly side: 1 | -1;
  readonly shape: EyeShape;
  readonly iris: string;
  readonly skin: string;
  readonly isFemale: boolean;
  readonly uid: string;
};

const Eye = ({ side, shape, iris, skin, isFemale, uid }: EyeProps) => {
  const cx = 80 - side * 9.7;
  const scale = isFemale ? 1.1 : 1;
  const up = shape.up * scale;
  const outer = `${cx - side * shape.w} ${52.5 - shape.lift}`;
  const inner = `${cx + side * shape.w} 51.8`;
  const open = `M${outer} Q${cx} ${52 - up} ${inner} Q${cx} ${52 + shape.down * scale} ${outer} Z`;
  const lidY = 52 - up + shape.droop;
  const lid = `M${outer} Q${cx} ${lidY} ${inner}`;
  const line = shade(skin, -0.42);
  const clip = `${uid}-eye${side}`;
  return (
    <g>
      <clipPath id={clip}>
        <path d={open} />
      </clipPath>
      <path d={open} fill="#ffffff" />
      <g clipPath={`url(#${clip})`}>
        <circle
          cx={cx + side * 0.3}
          cy="51.8"
          r="3.2"
          fill={iris}
          stroke={shade(iris, -0.55)}
          strokeWidth="0.8"
        />
        <circle cx={cx + side * 0.3} cy="51.8" r="1.5" fill="#120a05" />
        <circle cx={cx + 1.4} cy="50.5" r="0.95" fill="#ffffff" />
        {shape.droop > 0 ? (
          <path d={`M${outer} Q${cx} ${52 - up - 2} ${inner} Q${cx} ${lidY} ${outer} Z`} fill={skin} />
        ) : null}
      </g>
      <path d={open} fill="none" stroke={line} strokeWidth="0.6" />
      <path d={lid} fill="none" stroke={INK} strokeWidth={isFemale ? 1.9 : 1.4} strokeLinecap="round" />
      <path
        d={`M${cx - side * (shape.w - 1)} ${49.6 - up * 0.3} Q${cx} ${50.6 - up * 0.95} ${cx + side * (shape.w - 1.4)} ${49.4 - up * 0.3}`}
        fill="none"
        stroke={line}
        strokeWidth="0.7"
        strokeLinecap="round"
        opacity="0.6"
      />
      {isFemale ? (
        <path
          d={`M${cx - side * (shape.w - 0.2)} ${51.9 - shape.lift} l${-side * 3} -2.2 M${cx - side * (shape.w - 1.8)} ${50.4 - shape.lift * 0.6} l${-side * 2} -3`}
          stroke={INK}
          strokeWidth="1.1"
          strokeLinecap="round"
        />
      ) : null}
    </g>
  );
};

// Brows -----------------------------------------------------------------------------

/** The height of the outer end, the arch and the inner end, and how thick it is. */
type BrowShape = readonly [outer: number, arch: number, inner: number, thick: number];

const BROW_SHAPES: Readonly<Record<string, BrowShape>> = {
  'br-natural': [45, 41, 43.8, 2.3],
  'br-thick': [45, 41, 43.4, 4],
  'br-thin': [45, 41, 44, 1.1],
  'br-arched': [46, 37.5, 44.6, 2.2],
  'br-straight': [43.8, 42.6, 43.8, 2.6],
  'br-fierce': [41.5, 42.6, 47, 2.8],
};

const Brows = ({
  id,
  colour,
  isFemale,
}: {
  readonly id: string;
  readonly colour: string;
  readonly isFemale: boolean;
}) => {
  const [outer, arch, inner, thick] = BROW_SHAPES[id] ?? [45, 41, 43.8, 2.3];
  const weight = thick * (isFemale ? 0.6 : 1);
  const top = isFemale ? arch - 0.8 : arch;
  const d = `M63.5 ${outer} Q69.5 ${top} 76.2 ${inner} L76 ${inner + weight} Q69.5 ${top + weight * 1.2} 63.5 ${outer + 0.4} Z`;
  return (
    <g fill={colour} stroke={colour} strokeWidth="0.6" strokeLinejoin="round">
      {BOTH_SIDES.map((side) => (
        <path key={side ?? 'left'} d={d} transform={side} />
      ))}
    </g>
  );
};

// Nose ------------------------------------------------------------------------------

const NOSES: Readonly<Record<string, { readonly bridge?: string; readonly tip: string }>> = {
  'ns-soft': {
    bridge: 'M81.8 52.5 Q81.6 56.5 83 59.4',
    tip: 'M76.4 60.2 Q76.6 62.4 78.6 62 Q80 63 81.4 62 Q83.4 62.4 83.6 60.2',
  },
  'ns-button': { tip: 'M77.2 59.8 Q77 63.2 80 63.2 Q83 63.2 82.8 59.8' },
  'ns-straight': { bridge: 'M82 49.5 L83 60', tip: 'M76.8 61 Q80 63.6 83.4 61' },
  'ns-wide': {
    bridge: 'M82 53 Q81.8 56.5 83.4 58.8',
    tip: 'M75.4 59 Q72.6 63.4 76.8 62.8 Q80 65 83.2 62.8 Q87.4 63.4 84.6 59',
  },
  'ns-pointed': { bridge: 'M81 50.5 Q82.4 56 85 61.4', tip: 'M85 61.4 Q82.6 63.6 78 62.2' },
  'ns-bulb': {
    bridge: 'M81.8 52.5 Q81.6 56.5 83 59',
    tip: 'M76.4 60 Q74.8 63.8 78.4 63.4 Q80 64.4 81.6 63.4 Q85.2 63.8 83.6 60',
  },
  'ns-broad': {
    bridge: 'M82.4 52 Q82.2 56 84.4 58.6',
    tip: 'M74.4 59.6 Q71.6 63.8 76.6 63.2 Q80 64.6 83.4 63.2 Q88.4 63.8 85.6 59.6',
  },
  'ns-flat': { tip: 'M74.6 61.4 Q77 63 80 62.6 Q83 63 85.4 61.4 M75.4 62.2 Q74.4 60 75.8 59.4' },
  'ns-snub': { tip: 'M76.8 61.4 Q78 63.4 80 62.4 Q82 63.4 83.2 61.4 M77 61.2 Q80 60 83 61.2' },
  'ns-small': { tip: 'M78 61 Q80 62.8 82 61' },
  'ns-upturned': {
    bridge: 'M81.4 53 Q81.2 57 82.2 59.4',
    tip: 'M76.8 61 Q78 63.6 80 62.6 Q82 63.6 83.2 61 M77.6 60.6 Q80 59 82.4 60.6',
  },
  'ns-narrow': { bridge: 'M81.2 50 Q81 56.4 81.8 60.2', tip: 'M77.8 61.6 Q80 63.2 82.4 61.6' },
  'ns-long': {
    bridge: 'M81.6 49.5 Q81.4 58 82.6 63',
    tip: 'M77.2 63.4 Q80 65.4 83.2 63.4',
  },
  'ns-triangle': { bridge: 'M81 51 L84.6 61.6', tip: 'M75.6 62.2 Q80 64.2 84.6 61.6' },
  'ns-roman': {
    bridge: 'M81 50 Q85.6 54.4 83.6 58 Q83.6 60.8 83.2 62',
    tip: 'M76.6 62.2 Q80 64.2 83.2 62',
  },
  'ns-hooked': {
    bridge: 'M81.4 50 Q85 54 83.6 59 Q83.8 62.4 81.6 64.2',
    tip: 'M81.6 64.2 Q78.4 63.8 77 61.8',
  },
  'ns-curved': { bridge: 'M81.2 50 C86.4 53.5 86 58.5 83 62.4', tip: 'M83 62.4 Q81 64 77.4 62' },
};

const Nose = ({
  id,
  line,
  isFemale,
}: {
  readonly id: string;
  readonly line: string;
  readonly isFemale: boolean;
}) => {
  const nose = NOSES[id] ?? NOSES['ns-soft'];
  if (!nose) return null;
  return (
    <g
      fill="none"
      stroke={line}
      strokeLinecap="round"
      transform={isFemale ? 'translate(80 60) scale(0.8 0.88) translate(-80 -60)' : undefined}
    >
      {nose.bridge ? <path d={nose.bridge} strokeWidth="1.1" opacity="0.6" /> : null}
      <path d={nose.tip} strokeWidth="1.3" />
      <ellipse cx="80" cy="59.4" rx="1.6" ry="1" fill="#ffffff" opacity="0.2" stroke="none" />
    </g>
  );
};

// Mouth -----------------------------------------------------------------------------

type MouthProps = { readonly id: string; readonly skin: string; readonly isFemale: boolean };

const Mouth = ({ id, skin, isFemale }: MouthProps) => {
  const lip = mix(skin, '#c0304e', isFemale ? 0.5 : 0.24);
  const line = shade(skin, -0.6);
  const rim = isFemale ? { stroke: shade(lip, -0.1), strokeWidth: 2.2 } : { stroke: line, strokeWidth: 1.2 };

  if (id === 'mo-grin')
    return (
      <g strokeLinejoin="round">
        <path d="M72.4 65.8 Q80 67.6 87.6 65.8 Q85.6 73 80 73 Q74.4 73 72.4 65.8 Z" fill="#ffffff" {...rim} />
        <path d="M74.2 69.4 Q80 70.6 85.8 69.4" stroke="#c9c3bb" strokeWidth="0.8" fill="none" />
      </g>
    );
  if (id === 'mo-laugh')
    return (
      <g strokeLinejoin="round">
        <path d="M72.4 65.4 Q80 67 87.6 65.4 Q86.6 75.4 80 75.4 Q73.4 75.4 72.4 65.4 Z" fill="#5c1620" />
        <path d="M73.2 66 Q80 67.6 86.8 66 L86 69 Q80 70.4 74 69 Z" fill="#ffffff" />
        <path d="M75.6 73.4 Q80 69.8 84.4 73.4 Q80 76 75.6 73.4 Z" fill="#e66a72" />
        <path
          d="M72.4 65.4 Q80 67 87.6 65.4 Q86.6 75.4 80 75.4 Q73.4 75.4 72.4 65.4 Z"
          fill="none"
          {...rim}
        />
      </g>
    );
  if (id === 'mo-pout')
    return isFemale ? (
      <>
        <path
          d="M75.4 67.6 Q77.4 63.8 80 65.6 Q82.6 63.8 84.6 67.6 Q80 69 75.4 67.6 Z"
          fill={shade(lip, -0.12)}
        />
        <path d="M75.4 67.6 Q80 69 84.6 67.6 Q83.6 73.4 80 73.4 Q76.4 73.4 75.4 67.6 Z" fill={lip} />
        <ellipse cx="80" cy="70.8" rx="2.2" ry="0.8" fill="#ffffff" opacity="0.5" />
      </>
    ) : (
      <>
        <path d="M76 67.4 Q80 64.8 84 67.4 Q80 72.4 76 67.4 Z" fill={lip} stroke={line} strokeWidth="0.9" />
        <path d="M76 67.4 Q80 68.6 84 67.4" stroke={line} strokeWidth="1" fill="none" />
      </>
    );

  if (id === 'mo-open' || id === 'mo-o' || id === 'mo-tongue')
    return (
      <g strokeLinejoin="round">
        {id === 'mo-o' ? (
          <>
            <ellipse cx="80" cy="69" rx="3.4" ry="4.2" fill="#5c1620" />
            <ellipse cx="80" cy="69" rx="3.4" ry="4.2" fill="none" {...rim} />
          </>
        ) : (
          <>
            <path d="M74.2 66.4 Q80 68.2 85.8 66.4 Q85 73 80 73 Q75 73 74.2 66.4 Z" fill="#5c1620" />
            <path d="M75 67 Q80 68.4 85 67 L84.6 69 Q80 70 75.4 69 Z" fill="#ffffff" />
            {id === 'mo-tongue' ? (
              <path
                d="M77 70.4 Q80 77.4 83 70.4 Q80 71.6 77 70.4 Z"
                fill="#e66a72"
                stroke="#b4444f"
                strokeWidth="0.6"
              />
            ) : (
              <path d="M76.8 72 Q80 69.8 83.2 72 Q80 73.6 76.8 72 Z" fill="#e66a72" />
            )}
            <path d="M74.2 66.4 Q80 68.2 85.8 66.4 Q85 73 80 73 Q75 73 74.2 66.4 Z" fill="none" {...rim} />
          </>
        )}
      </g>
    );
  if (id === 'mo-frown')
    return isFemale ? (
      <>
        <path d="M74.4 69.6 Q80 64.6 85.6 69.6 Q80 67.8 74.4 69.6 Z" fill={shade(lip, -0.1)} />
        <path
          d="M75.6 70 Q80 66.4 84.4 70"
          stroke={shade(lip, -0.45)}
          strokeWidth="1"
          fill="none"
          strokeLinecap="round"
        />
      </>
    ) : (
      <path
        d="M74.2 69.8 Q80 65.4 85.8 69.8"
        stroke={line}
        strokeWidth="1.6"
        strokeLinecap="round"
        fill="none"
      />
    );

  /** Closed mouths are the smile reshaped about its centre. */
  const MOUTH_SHAPE: Readonly<Record<string, string>> = {
    'mo-wide': 'translate(80 68) scale(1.22 1) translate(-80 -68)',
    'mo-thin': 'translate(80 68) scale(1 0.55) translate(-80 -68)',
    'mo-small': 'translate(80 68) scale(0.7 0.85) translate(-80 -68)',
    'mo-full': 'translate(80 68) scale(0.94 1.45) translate(-80 -68)',
    'mo-crooked': 'rotate(-9 80 68)',
  };
  const shape = MOUTH_SHAPE[id];

  /** Closed mouths differ only in the line between the lips. */
  const parting =
    id === 'mo-smirk'
      ? 'M73.4 68.2 Q81 69.6 87.6 64.6'
      : id === 'mo-calm'
        ? 'M73.8 67.6 Q80 67 86.2 67.6'
        : 'M73 66.6 Q76 68.4 80 68.2 Q84 68.4 87 66.6';

  if (!isFemale)
    return (
      <g transform={shape}>
        <path d="M74.8 68.6 Q80 72.8 85.2 68.6 Z" fill={lip} />
        <path d={parting} stroke={line} strokeWidth="1.5" strokeLinecap="round" fill="none" />
      </g>
    );
  return (
    <g transform={shape ?? (id === 'mo-smirk' ? 'rotate(-7 80 68)' : undefined)}>
      <path
        d="M73.2 67.4 Q76.4 64.4 78.8 65.3 L80 66 L81.2 65.3 Q83.6 64.4 86.8 67.4 Q80 68.6 73.2 67.4 Z"
        fill={shade(lip, -0.12)}
      />
      <path d="M73.2 67.4 Q80 68.6 86.8 67.4 Q84.4 72.4 80 72.4 Q75.6 72.4 73.2 67.4 Z" fill={lip} />
      <path
        d={
          id === 'mo-calm'
            ? 'M73.4 67.4 H86.6'
            : 'M72.8 66.8 Q73.6 67.6 75 67.8 Q80 69.2 85 67.8 Q86.4 67.6 87.2 66.8'
        }
        stroke={shade(lip, -0.45)}
        strokeWidth="0.9"
        strokeLinecap="round"
        fill="none"
      />
      <path
        d="M77.4 70.2 Q80 71 82.6 70.2"
        stroke="#ffffff"
        strokeOpacity="0.55"
        strokeWidth="0.9"
        fill="none"
      />
    </g>
  );
};

// Face ------------------------------------------------------------------------------

type FaceProps = {
  readonly outfit: Outfit;
  readonly skin: string;
  readonly brow: string;
  /** The hair colour, which a beard grows in. */
  readonly hair: string;
  readonly isFemale: boolean;
  readonly uid: string;
  /** Which features to draw; leave out for all. The grey model shows none, or just the one being picked. */
  readonly only?: readonly FacePart[];
};

export type FacePart = 'eyes' | 'brows' | 'nose' | 'mouth';

export const Face = ({ outfit, skin, brow, hair, isFemale, uid, only }: FaceProps) => {
  const has = (part: FacePart) => !only || only.includes(part);
  const shape = EYE_SHAPES[outfit.eyes] ?? EYE_SHAPES['ey-almond'];
  const iris = EYE_COLOURS[outfit.eyeColour] ?? '#6b4024';
  return (
    <>
      {has('brows') ? <Brows id={outfit.brows} colour={brow} isFemale={isFemale} /> : null}
      {shape && has('eyes')
        ? ([1, -1] as const).map((side) => (
            <Eye key={side} side={side} shape={shape} iris={iris} skin={skin} isFemale={isFemale} uid={uid} />
          ))
        : null}
      {isFemale ? null : (
        <Beard id={outfit.beard} colour={shade(hair, -0.1)} jaw={jawProfile(outfit.face, isFemale)} />
      )}
      {has('nose') ? <Nose id={outfit.nose} line={shade(skin, -0.42)} isFemale={isFemale} /> : null}
      {has('mouth') ? <Mouth id={outfit.mouth} skin={skin} isFemale={isFemale} /> : null}
      {only ? null : (
        <>
          <ellipse cx="66" cy="61" rx="4.2" ry="2.8" fill="#ff6f61" opacity={isFemale ? 0.2 : 0.12} />
          <ellipse cx="94" cy="61" rx="4.2" ry="2.8" fill="#ff6f61" opacity={isFemale ? 0.2 : 0.12} />
        </>
      )}
    </>
  );
};
