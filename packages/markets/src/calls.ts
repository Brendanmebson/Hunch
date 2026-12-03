import type { PickSet } from '@hunch/types';
import { marketsFor, optionLabel, type Market, type MarketFixture } from './catalogue';

export type PlayerPicks = { readonly playerName: string; readonly picks: PickSet };

/** Per market, how many players backed each option. */
export type CallTallies = ReadonlyMap<string, ReadonlyMap<string, number>>;

export type GroupCall = {
  readonly market: Market;
  readonly optionKey: string;
  readonly optionLabel: string;
  /** "Goals: Over 1.5" */
  readonly text: string;
  readonly backers: number;
  readonly totalPicks: number;
  readonly share: number;
  readonly runnerUp: { readonly optionLabel: string; readonly share: number } | null;
};

export type GroupCallSummary = {
  readonly tallies: CallTallies;
  /** Markets where the group agrees: enough pickers and a majority behind one option. Strongest first. */
  readonly calls: readonly GroupCall[];
  /** The headline: the three strongest calls. */
  readonly topCalls: readonly GroupCall[];
  /** Every market at least two people picked, split or not, for the line under each market. */
  readonly marketCalls: readonly GroupCall[];
  /** Markets with enough pickers but no majority: the group is split on these. */
  readonly splitCount: number;
  /** Average share behind the top three calls, 0–1. */
  readonly strength: number;
  readonly playerCount: number;
};

export type CallStrength = 'strong' | 'lean' | 'split';

/** A market needs this many picks before it shows under the market at all. */
export const MIN_PICKS_FOR_MARKET_CALL = 2;
/** A market needs this many picks before the group's view on it counts as a call. */
export const MIN_PICKS_FOR_CALL = 3;
/** And more than this share behind one option: two friends agreeing isn't a call, and nor is a split. */
export const MIN_SHARE_FOR_CALL = 0.5;
const TOP_CALL_COUNT = 3;

export const tallyPicks = (players: readonly PlayerPicks[]): CallTallies => {
  const tallies = new Map<string, Map<string, number>>();
  for (const { picks } of players) {
    for (const [marketKey, optionKey] of Object.entries(picks)) {
      const options = tallies.get(marketKey) ?? new Map<string, number>();
      options.set(optionKey, (options.get(optionKey) ?? 0) + 1);
      tallies.set(marketKey, options);
    }
  }
  return tallies;
};

const isArrayIndexKey = (key: string): boolean => /^(0|[1-9]\d*)$/.test(key);

/**
 * Tie-break between equally backed options. The prototype tallied into a plain
 * object, where number-like keys ("0", "12", "90") always come first and in
 * ascending order, and other keys keep the order they were first picked. This
 * keeps the same leader on a tie.
 */
const compareTallyOrder = (a: string, b: string): number => {
  const aIsIndex = isArrayIndexKey(a);
  const bIsIndex = isArrayIndexKey(b);
  if (aIsIndex && bIsIndex) return Number(a) - Number(b);
  if (aIsIndex !== bIsIndex) return aIsIndex ? -1 : 1;
  return 0;
};

const callFor = (market: Market, options: ReadonlyMap<string, number>): GroupCall | null => {
  const ranked = [...options.entries()]
    .sort(([a], [b]) => compareTallyOrder(a, b))
    .sort((a, b) => b[1] - a[1]);
  const [leader, second] = ranked;
  if (!leader) return null;
  const totalPicks = ranked.reduce((sum, [, count]) => sum + count, 0);
  const label = optionLabel(market, leader[0]);
  return {
    market,
    optionKey: leader[0],
    optionLabel: label,
    text: `${market.name}: ${label}`,
    backers: leader[1],
    totalPicks,
    share: leader[1] / totalPicks,
    runnerUp: second ? { optionLabel: optionLabel(market, second[0]), share: second[1] / totalPicks } : null,
  };
};

const hasEnoughPickers = (call: GroupCall) => call.totalPicks >= MIN_PICKS_FOR_CALL;
const isAgreed = (call: GroupCall) => hasEnoughPickers(call) && call.share > MIN_SHARE_FOR_CALL;

/**
 * The group's call on a fixture. A market counts as a call when at least three
 * people picked it and more than half of them back one option; calls are ranked
 * by how many back that option, then by how big a share it is.
 */
export const buildGroupCall = (fixture: MarketFixture, players: readonly PlayerPicks[]): GroupCallSummary => {
  const tallies = tallyPicks(players);
  const marketCalls = marketsFor(fixture)
    .flatMap((market) => {
      const options = tallies.get(market.key);
      const call = options ? callFor(market, options) : null;
      return call && call.totalPicks >= MIN_PICKS_FOR_MARKET_CALL ? [call] : [];
    })
    .sort((a, b) => b.backers - a.backers || b.share - a.share);
  const calls = marketCalls.filter(isAgreed);
  const topCalls = calls.slice(0, TOP_CALL_COUNT);
  const strength = topCalls.length
    ? topCalls.reduce((sum, call) => sum + call.share, 0) / topCalls.length
    : 0;
  return {
    tallies,
    calls,
    topCalls,
    marketCalls,
    splitCount: marketCalls.filter((call) => hasEnoughPickers(call) && !isAgreed(call)).length,
    strength,
    playerCount: players.length,
  };
};

export const callStrength = (share: number): CallStrength =>
  share >= 0.75 ? 'strong' : share >= 0.5 ? 'lean' : 'split';
