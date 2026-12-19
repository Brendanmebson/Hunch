import { spreadMultiplier } from '@hunch/markets';

/** A week's points with the spread bonus on a winning week. A week counts for zero at worst. */
export const weekPoints = (points: number, matches: number): number =>
  points > 0 ? Math.round(points * spreadMultiplier(matches)) : 0;
