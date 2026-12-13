/**
 * The outline of a 32-panel football as SVG paths: a truncated icosahedron, tilted, put on a sphere
 * and seen head on. Drawn in a 100 by 100 box with a ball of radius 48.
 */
type Vec = readonly [number, number, number];

const PHI = (1 + Math.sqrt(5)) / 2;
const RADIUS = 48;
const ARC_STEPS = 6;
/** The tilt that shows one black panel just above and left of the middle. */
const TILT_X = 0.34;
const TILT_Y = -0.26;

const flips = (value: number): readonly number[] => (value === 0 ? [0] : [value, -value]);

/** Every sign of a point, in each of its three cyclic orders. */
const family = ([a, b, c]: Vec): Vec[] =>
  flips(a).flatMap((x) =>
    flips(b).flatMap((y) =>
      flips(c).flatMap((z): Vec[] => [
        [x, y, z],
        [y, z, x],
        [z, x, y],
      ]),
    ),
  );

const unit = ([x, y, z]: Vec): Vec => {
  const length = Math.hypot(x, y, z);
  return [x / length, y / length, z / length];
};

const tilt = ([x, y, z]: Vec): Vec => {
  const y1 = y * Math.cos(TILT_X) - z * Math.sin(TILT_X);
  const z1 = y * Math.sin(TILT_X) + z * Math.cos(TILT_X);
  return [x * Math.cos(TILT_Y) + z1 * Math.sin(TILT_Y), y1, z1 * Math.cos(TILT_Y) - x * Math.sin(TILT_Y)];
};

const dot = (a: Vec, b: Vec): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const between = (a: Vec, b: Vec): number => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

/** Points along the surface of the ball from one corner to the next. */
const arc = (a: Vec, b: Vec): Vec[] =>
  Array.from({ length: ARC_STEPS + 1 }, (_, step) => {
    const t = step / ARC_STEPS;
    return unit([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]);
  });

/** Where a point lands on screen. Points round the back are held on the rim. */
const place = ([x, y, z]: Vec): string => {
  const reach = z < 0 ? 1 / (Math.hypot(x, y) || 1) : 1;
  // Rounded, so the server and the browser write the same path.
  return `${(50 + RADIUS * x * reach).toFixed(2)} ${(50 - RADIUS * y * reach).toFixed(2)}`;
};

const trace = (points: readonly Vec[]): string => `M${points.map(place).join('L')}`;

const corners = [
  [0, 1, 3 * PHI],
  [1, 2 + PHI, 2 * PHI],
  [PHI, 2, 2 * PHI + 1],
].flatMap(([a = 0, b = 0, c = 0]) => family([a, b, c]));

/** Corners two apart are joined by a seam. */
const seams = corners.flatMap((a, index) =>
  corners
    .slice(index + 1)
    .filter((b) => Math.abs(between(a, b) - 2) < 0.01)
    .map((b) => [tilt(unit(a)), tilt(unit(b))] as const),
);

/** The five corners nearest each of these twelve points make a black panel. */
const pentagons = family([0, 1, PHI]).map((point) => {
  const centre = tilt(unit(point));
  const nearest = corners
    .map((corner) => tilt(unit(corner)))
    .sort((a, b) => dot(b, centre) - dot(a, centre))
    .slice(0, 5);
  const [first] = nearest;
  if (!first) return [];
  // Ordered by angle around the centre, so the outline doesn't cross itself.
  const lift = dot(first, centre);
  const right = unit([first[0] - centre[0] * lift, first[1] - centre[1] * lift, first[2] - centre[2] * lift]);
  const up: Vec = [
    centre[1] * right[2] - centre[2] * right[1],
    centre[2] * right[0] - centre[0] * right[2],
    centre[0] * right[1] - centre[1] * right[0],
  ];
  const angle = (corner: Vec) => Math.atan2(dot(corner, up), dot(corner, right));
  return nearest.sort((a, b) => angle(a) - angle(b));
});

export const BALL_SEAMS = seams
  .filter(([a, b]) => a[2] > 0 || b[2] > 0)
  .map(([a, b]) => trace(arc(a, b)))
  .join('');

export const BALL_PENTAGONS = pentagons
  .filter((panel) => panel.some((corner) => corner[2] > 0))
  .map(
    (panel) =>
      `${trace(panel.flatMap((corner, i) => arc(corner, panel[(i + 1) % panel.length] ?? corner)))}Z`,
  )
  .join('');
