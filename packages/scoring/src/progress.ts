import {
  hashString,
  marketMapFor,
  optionLabel,
  settlePicks,
  tallyPicks,
  type PlayerPicks,
} from '@hunch/markets';
import type { FinishedFixture } from './table';
import { weekPoints } from './week-points';

/**
 * Weekly divisions and "called it" picks: progress that isn't only about topping
 * a group's table. Everyone plays the week in a division of up to 20; the top
 * three go up a tier, the bottom three go down. Points are the same as the table's,
 * plus a bonus for each right pick most of Hunch didn't see coming.
 */

export const DIVISIONS = [
  { tier: 1, name: 'Sunday League' },
  { tier: 2, name: 'Non-League' },
  { tier: 3, name: 'Division Two' },
  { tier: 4, name: 'Division One' },
  { tier: 5, name: 'Top Flight' },
] as const;

export type DivisionTier = (typeof DIVISIONS)[number]['tier'];

export const BOTTOM_TIER: DivisionTier = 1;
export const TOP_TIER: DivisionTier = 5;
export const DIVISION_SIZE = 20;
export const PROMOTION_PLACES = 3;
export const RELEGATION_PLACES = 3;

/**
 * A right pick is "called it" when fewer than 20% of the players who picked that
 * market backed it. At least five must have picked it, so a quiet market in a
 * small week can't hand out bonuses.
 */
export const UPSET_MAX_SHARE = 0.2;
export const UPSET_MIN_PICKERS = 5;
export const UPSET_BONUS_POINTS = 10;

export const isDivisionTier = (value: number): value is DivisionTier =>
  DIVISIONS.some((division) => division.tier === value);

export const divisionName = (tier: DivisionTier): string =>
  DIVISIONS.find((division) => division.tier === tier)?.name ?? 'Sunday League';

export const isUpset = (backers: number, pickers: number): boolean =>
  pickers >= UPSET_MIN_PICKERS && backers / pickers < UPSET_MAX_SHARE;

/** One right pick most players didn't make. */
export type CalledIt = {
  readonly fixtureId: string;
  readonly marketKey: string;
  /** "Both teams to score: No" */
  readonly pickText: string;
  /** Share of the players on that market who backed it, 0–1. */
  readonly share: number;
};

export type WeekScore = {
  readonly playerName: string;
  /** Table points, before the called-it bonus. */
  readonly points: number;
  readonly right: number;
  readonly calledIt: readonly CalledIt[];
};

/** Each player's week: table points, right picks and called-it picks, across finished fixtures. */
export const scoreWeek = (
  finished: readonly FinishedFixture[],
  picksByFixture: (fixtureId: string) => readonly PlayerPicks[],
): WeekScore[] => {
  const totals = new Map<string, { points: number; right: number; calledIt: CalledIt[]; matches: number }>();
  for (const { fixture, outcome } of finished) {
    const players = picksByFixture(fixture.id);
    const tallies = tallyPicks(players);
    const markets = marketMapFor(fixture);
    for (const { playerName, picks } of players) {
      const summary = settlePicks(fixture, outcome, picks);
      const running = totals.get(playerName) ?? { points: 0, right: 0, calledIt: [], matches: 0 };
      running.points += summary.points;
      if (summary.picks.length) running.matches += 1;
      running.right += summary.right;
      for (const pick of summary.picks) {
        const options = tallies.get(pick.marketKey);
        const market = markets.get(pick.marketKey);
        if (pick.verdict !== true || !options || !market) continue;
        const pickers = [...options.values()].reduce((sum, count) => sum + count, 0);
        const backers = options.get(pick.optionKey) ?? 0;
        if (!isUpset(backers, pickers)) continue;
        running.calledIt.push({
          fixtureId: fixture.id,
          marketKey: pick.marketKey,
          pickText: `${market.name}: ${optionLabel(market, pick.optionKey)}`,
          share: backers / pickers,
        });
      }
      totals.set(playerName, running);
    }
  }
  // A week can't end below zero, and a winning week gets the spread bonus.
  return [...totals.entries()].map(([playerName, { matches, ...total }]) => ({
    playerName,
    ...total,
    points: weekPoints(total.points, matches),
  }));
};

export type DivisionZone = 'promotion' | 'safe' | 'relegation';

export type DivisionRow = WeekScore & {
  readonly rank: number;
  /** Points plus the called-it bonus: what the division is ranked on. */
  readonly total: number;
  readonly zone: DivisionZone;
};

/** Top three go up and bottom three go down, except where there's no tier to go to. */
export const zoneFor = (rank: number, size: number, tier: DivisionTier): DivisionZone => {
  if (rank <= PROMOTION_PLACES && tier < TOP_TIER) return 'promotion';
  if (rank > size - RELEGATION_PLACES && rank > PROMOTION_PLACES && tier > BOTTOM_TIER) return 'relegation';
  return 'safe';
};

export const weekTotal = (score: WeekScore): number =>
  score.points + score.calledIt.length * UPSET_BONUS_POINTS;

/**
 * Ranked on total, then right picks, then called-it picks; names settle exact ties so
 * the order is stable. Until somebody has scored, nobody is in a zone: a table of
 * zeros sorted by name says nothing about who's going up or down.
 */
export const rankDivision = (scores: readonly WeekScore[], tier: DivisionTier): DivisionRow[] => {
  const hasStarted = scores.some((score) => weekTotal(score) > 0);
  return scores
    .map((score) => ({ ...score, total: weekTotal(score) }))
    .sort(
      (a, b) =>
        b.total - a.total ||
        b.right - a.right ||
        b.calledIt.length - a.calledIt.length ||
        a.playerName.localeCompare(b.playerName),
    )
    .map((row, index, rows) => ({
      ...row,
      rank: index + 1,
      zone: hasStarted ? zoneFor(index + 1, rows.length, tier) : 'safe',
    }));
};

export const tierAfter = (tier: DivisionTier, zone: DivisionZone): DivisionTier => {
  const next = zone === 'promotion' ? tier + 1 : zone === 'relegation' ? tier - 1 : tier;
  return isDivisionTier(next) ? next : tier;
};

export type CalledItStreak = { readonly current: number; readonly best: number };

/**
 * Right picks in a row, oldest first. A wrong pick ends the run; a void pick
 * (null) doesn't count either way, so a draw-no-bet on a draw can't break it.
 */
export const calledItStreak = (verdicts: readonly (boolean | null)[]): CalledItStreak => {
  let current = 0;
  let best = 0;
  for (const verdict of verdicts) {
    if (verdict === null) continue;
    current = verdict ? current + 1 : 0;
    best = Math.max(best, current);
  }
  return { current, best };
};

const DAY_MS = 24 * 60 * 60 * 1000;

/**
 * The division week: Monday to Sunday in `timeZone`. `start` is the Monday's date;
 * `endsAt` is the next Monday at midnight there, as an ISO instant.
 */
export const divisionWeek = (
  now: Date,
  timeZone: string,
): { readonly start: string; readonly endsAt: string } => {
  const local = new Intl.DateTimeFormat('en-CA', { timeZone }).format(now);
  const noon = new Date(`${local}T12:00:00Z`);
  const daysSinceMonday = (noon.getUTCDay() + 6) % 7;
  const monday = new Date(noon.getTime() - daysSinceMonday * DAY_MS);
  const nextMonday = new Date(monday.getTime() + 7 * DAY_MS).toISOString().slice(0, 10);
  // The zone's offset at that midnight, read from how the instant prints there.
  const guess = new Date(`${nextMonday}T00:00:00Z`);
  const shown = new Intl.DateTimeFormat('en-GB', {
    timeZone,
    hour: '2-digit',
    hourCycle: 'h23',
  }).format(guess);
  const offsetHours = Number(shown) > 12 ? Number(shown) - 24 : Number(shown);
  return {
    start: monday.toISOString().slice(0, 10),
    endsAt: new Date(guess.getTime() - offsetHours * 60 * 60 * 1000).toISOString(),
  };
};

/**
 * Scrambles a 32-bit number so that nearby inputs land far apart. hashString alone
 * is a rolling hash: changing the week moves every name's value by the same amount,
 * which would keep the same order (and the same pairs) week after week.
 */
const mix32 = (value: number): number => {
  let x = value >>> 0;
  x = Math.imul(x ^ (x >>> 16), 0x7feb352d);
  x = Math.imul(x ^ (x >>> 15), 0x846ca68b);
  return (x ^ (x >>> 16)) >>> 0;
};

/** Players in an order that holds all week and changes the next. */
export const weeklyShuffle = (playerNames: readonly string[], weekStart: string): string[] =>
  playerNames.toSorted(
    (a, b) =>
      mix32(hashString(`${weekStart}|${a}`)) - mix32(hashString(`${weekStart}|${b}`)) || a.localeCompare(b),
  );

/**
 * This week's head-to-head pairs in a division: everyone in this week's shuffled
 * order, paired off in twos. With an odd number, the last player has no opponent.
 */
export const pairOpponents = (
  playerNames: readonly string[],
  weekStart: string,
): ReadonlyMap<string, string | null> => {
  const order = weeklyShuffle(playerNames, weekStart);
  const pairs = new Map<string, string | null>();
  for (let index = 0; index < order.length; index += 2) {
    const first = order[index];
    const second = order[index + 1] ?? null;
    if (first === undefined) continue;
    pairs.set(first, second);
    if (second !== null) pairs.set(second, first);
  }
  return pairs;
};

export type HeadToHeadState = 'leading' | 'level' | 'trailing';

export const headToHeadState = (yourTotal: number, theirTotal: number): HeadToHeadState =>
  yourTotal > theirTotal ? 'leading' : yourTotal < theirTotal ? 'trailing' : 'level';

/** Runs worth shouting about in chat start here. */
export const RUN_SHOUT_OUT = 3;

/** Each player's current run of right picks, from their verdicts oldest first. */
export const currentRuns = (
  verdictsByPlayer: ReadonlyMap<string, readonly (boolean | null)[]>,
): ReadonlyMap<string, number> =>
  new Map(
    [...verdictsByPlayer].map(([playerName, verdicts]) => [playerName, calledItStreak(verdicts).current]),
  );
