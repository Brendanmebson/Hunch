/** Shared shapes for Hunch's hand-drawn icons, computed so they stay regular at any size. */

const toRadians = (degrees: number) => ((degrees - 90) * Math.PI) / 180;
const point = (cx: number, cy: number, radius: number, degrees: number) =>
  `${(cx + radius * Math.cos(toRadians(degrees))).toFixed(2)} ${(cy + radius * Math.sin(toRadians(degrees))).toFixed(2)}`;

/** A regular pentagon, `rotation` degrees from pointing straight up. */
export const pentagon = (cx: number, cy: number, radius: number, rotation = 0): string =>
  `M${Array.from({ length: 5 }, (_, index) => point(cx, cy, radius, rotation + index * 72)).join(' ')}Z`;

/** A five-pointed star; the inner points sit at 40% of the radius. */
export const star = (cx: number, cy: number, radius: number): string =>
  `M${Array.from({ length: 10 }, (_, index) =>
    point(cx, cy, index % 2 ? radius * 0.4 : radius, index * 36),
  ).join(' ')}Z`;

/** Where a direction (degrees clockwise from up) lands at a distance from a centre. */
export const along = (cx: number, cy: number, degrees: number, distance: number) => ({
  x: cx + distance * Math.cos(toRadians(degrees)),
  y: cy + distance * Math.sin(toRadians(degrees)),
});
