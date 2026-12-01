import type { Outcome, Verdict } from '@hunch/types';
import { describe, expect, it } from 'vitest';
import { marketMapFor, marketsFor } from '../src';
import { CHELSEA_WIN, CUP_FIXTURE, GOALLESS, LEAGUE_FIXTURE, scoreline, withGoals } from './fixtures';

type SettleCase = readonly [what: string, outcome: Outcome, option: string, expected: Verdict];

const BRACE_BY_H0 = withGoals(scoreline(1, 0, 1, 0), [
  { side: 'H', minute: 10, scorer: 'H0', assist: null },
  { side: 'H', minute: 70, scorer: 'H0', assist: null },
]);
const HAT_TRICK_BY_A0 = withGoals(scoreline(0, 2, 0, 1), [
  { side: 'A', minute: 5, scorer: 'A0', assist: 'A1' },
  { side: 'A', minute: 30, scorer: 'A0', assist: null },
  { side: 'A', minute: 88, scorer: 'A0', assist: 'A3' },
]);

const CASES: Readonly<Record<string, readonly SettleCase[]>> = {
  '1x2': [
    ['home win', CHELSEA_WIN, 'H', true],
    ['draw picked on a home win', CHELSEA_WIN, 'D', false],
    ['draw', GOALLESS, 'D', true],
  ],
  dc: [
    ['home or draw on a home win', CHELSEA_WIN, '1X', true],
    ['away or draw on a home win', CHELSEA_WIN, 'X2', false],
    ['either team wins on a draw', GOALLESS, '12', false],
  ],
  dnb: [
    ['home on a home win', CHELSEA_WIN, 'H', true],
    ['away on a home win', CHELSEA_WIN, 'A', false],
    ['void on a draw', GOALLESS, 'H', null],
    ['void on a draw, away side', GOALLESS, 'A', null],
  ],
  ht: [
    ['home leading at the break', CHELSEA_WIN, 'H', true],
    ['level at the break', GOALLESS, 'D', true],
    ['away at the break', CHELSEA_WIN, 'A', false],
  ],
  htft: [
    ['home / home', CHELSEA_WIN, 'HH', true],
    ['draw / home', CHELSEA_WIN, 'DH', false],
    ['draw / draw', GOALLESS, 'DD', true],
  ],
  wtn: [
    ['home conceded', CHELSEA_WIN, 'H', false],
    ['neither won to nil', CHELSEA_WIN, 'N', true],
    ['home 2–0', scoreline(1, 0, 1, 0), 'H', true],
    ['away 0–1', scoreline(0, 0, 0, 1), 'A', true],
  ],
  weh: [
    ['home won the first half', CHELSEA_WIN, 'H', true],
    ['away won neither half', CHELSEA_WIN, 'A', false],
    ['neither on a 0–0', GOALLESS, 'N', true],
  ],
  wbh: [
    ['home drew the second half', CHELSEA_WIN, 'H', false],
    ['neither', CHELSEA_WIN, 'N', true],
    ['away won both halves', scoreline(0, 1, 0, 2), 'A', true],
  ],
  'ou0.5': [
    ['over on 3 goals', CHELSEA_WIN, 'O', true],
    ['under on 0–0', GOALLESS, 'U', true],
  ],
  'ou1.5': [['over on 3 goals', CHELSEA_WIN, 'O', true]],
  'ou2.5': [
    ['over on 3 goals', CHELSEA_WIN, 'O', true],
    ['under on 3 goals', CHELSEA_WIN, 'U', false],
  ],
  'ou3.5': [['under on 3 goals', CHELSEA_WIN, 'U', true]],
  'ou4.5': [['over on 5 goals', scoreline(2, 1, 1, 1), 'O', true]],
  'ou5.5': [['over on 3 goals', CHELSEA_WIN, 'O', false]],
  btts: [
    ['GG when both scored', CHELSEA_WIN, 'Y', true],
    ['NG on 0–0', GOALLESS, 'N', true],
    ['GG on 1–0', scoreline(1, 0, 0, 0), 'Y', false],
  ],
  exg: [
    ['exactly 3', CHELSEA_WIN, '3', true],
    ['exactly 2 on 3 goals', CHELSEA_WIN, '2', false],
    ['6+ on 4–3', scoreline(2, 2, 2, 1), '6', true],
    ['0 on 0–0', GOALLESS, '0', true],
  ],
  'th0.5': [['home scored', CHELSEA_WIN, 'O', true]],
  'th1.5': [['home scored 2', CHELSEA_WIN, 'O', true]],
  'th2.5': [['home scored 2', CHELSEA_WIN, 'U', true]],
  'ta0.5': [['away scored 1', CHELSEA_WIN, 'O', true]],
  'ta1.5': [['away scored 1', CHELSEA_WIN, 'O', false]],
  'ta2.5': [['away scored 1', CHELSEA_WIN, 'U', true]],
  oe: [
    ['odd on 3 goals', CHELSEA_WIN, 'O', true],
    ['even on 0–0', GOALLESS, 'E', true],
  ],
  'h10.5': [['one first-half goal', CHELSEA_WIN, 'O', true]],
  'h11.5': [['one first-half goal', CHELSEA_WIN, 'U', true]],
  'h12.5': [['one first-half goal', CHELSEA_WIN, 'O', false]],
  'h20.5': [['two second-half goals', CHELSEA_WIN, 'O', true]],
  'h21.5': [['two second-half goals', CHELSEA_WIN, 'O', true]],
  'h22.5': [['two second-half goals', CHELSEA_WIN, 'U', true]],
  hsh: [
    ['second half busier', CHELSEA_WIN, '2', true],
    ['equal on 0–0', GOALLESS, 'E', true],
    ['first half on a 2–0 HT', scoreline(2, 0, 0, 0), '1', true],
  ],
  csh: [
    ['both kept one on 0–0', GOALLESS, 'H', true],
    ['home conceded', CHELSEA_WIN, 'H', false],
    ['neither when both scored', CHELSEA_WIN, 'N', true],
    ['away kept one on 0–1', scoreline(0, 0, 0, 1), 'A', true],
  ],
  tfg: [
    ['first goal on 23 minutes', CHELSEA_WIN, '30', true],
    ['wrong window', CHELSEA_WIN, '15', false],
    ['no goal on 0–0', GOALLESS, 'N', true],
    ['no goal picked when goals came', CHELSEA_WIN, 'N', false],
    ['second-half window when the first half had a goal', scoreline(1, 0, 0, 0), '60', false],
    ['first-half window from the scoreline alone', scoreline(1, 0, 0, 0), '15', null],
    ['first-half window when the first half was goalless', scoreline(0, 0, 1, 0), '45', false],
  ],
  cs: [
    ['2–1', CHELSEA_WIN, '2-1', true],
    ['1–1', CHELSEA_WIN, '1-1', false],
    ['any other score on 5–0', scoreline(3, 0, 2, 0), 'oth', true],
    ['any other score on 2–1', CHELSEA_WIN, 'oth', false],
  ],
  htcs: [
    ['1–0 at the break', CHELSEA_WIN, '1-0', true],
    ['0–0 at the break', CHELSEA_WIN, '0-0', false],
    ['any other on 3–0 at the break', scoreline(3, 0, 0, 0), 'oth', true],
  ],
  wm: [
    ['home by 1', CHELSEA_WIN, 'H1', true],
    ['home by 2', CHELSEA_WIN, 'H2', false],
    ['draw', GOALLESS, 'D', true],
    ['home by 3+ on 4–0', scoreline(2, 0, 2, 0), 'H3', true],
    ['away by 2', scoreline(0, 1, 0, 1), 'A2', true],
  ],
  'ah-1.5': [['home −1.5 on a one-goal win', CHELSEA_WIN, 'H', false]],
  'ah-0.5': [['home −0.5 on a win', CHELSEA_WIN, 'H', true]],
  'ah0.5': [['away −0.5 on a draw', GOALLESS, 'A', false]],
  'ah1.5': [['away −1.5 on a one-goal home win', CHELSEA_WIN, 'A', false]],
  'eh-1': [
    ['draw (−1) on a one-goal win', CHELSEA_WIN, 'D', true],
    ['home (−1) on a one-goal win', CHELSEA_WIN, 'H', false],
  ],
  eh1: [
    ['home (+1) on a draw', GOALLESS, 'H', true],
    ['draw (+1) on a 0–1', scoreline(0, 1, 0, 0), 'D', true],
    ['draw (+1) on a 0–2', scoreline(0, 1, 0, 1), 'D', false],
  ],
  'at2.25': [['over on 3 goals', CHELSEA_WIN, 'O', true]],
  'at2.75': [['over on 3 goals', CHELSEA_WIN, 'O', true]],
  'at3.25': [['under on 3 goals', CHELSEA_WIN, 'U', true]],
  rbt: [
    ['home & GG', CHELSEA_WIN, 'HY', true],
    ['home & NG', CHELSEA_WIN, 'HN', false],
    ['draw & NG', GOALLESS, 'DN', true],
  ],
  rou: [
    ['home & over 2.5', CHELSEA_WIN, 'HO', true],
    ['home & under 2.5', CHELSEA_WIN, 'HU', false],
    ['draw & under 2.5', GOALLESS, 'DU', true],
  ],
  bou: [
    ['GG & over 2.5', CHELSEA_WIN, 'YO', true],
    ['NG & under 2.5', GOALLESS, 'NU', true],
    ['GG & under 2.5', CHELSEA_WIN, 'YU', false],
  ],
  dou: [
    ['home or draw & over', CHELSEA_WIN, '1XO', true],
    ['away or draw & over', CHELSEA_WIN, 'X2O', false],
    ['either team wins & under on 0–0', GOALLESS, '12U', false],
    ['away or draw & under on 0–0', GOALLESS, 'X2U', true],
  ],
  any: [
    ['scorer found', CHELSEA_WIN, 'H0', true],
    ['player who did not score', CHELSEA_WIN, 'A1', false],
    ['no goalscorer on 0–0', GOALLESS, 'none', true],
    ['no goalscorer when goals came', CHELSEA_WIN, 'none', false],
    ['side that did not score', scoreline(1, 0, 1, 0), 'A0', false],
    ['scorer unknown from the scoreline', scoreline(1, 0, 0, 0), 'H0', null],
  ],
  fgs: [
    ['first scorer', CHELSEA_WIN, 'H0', true],
    ['later scorer', CHELSEA_WIN, 'H2', false],
    ['no goalscorer on 0–0', GOALLESS, 'none', true],
  ],
  lgs: [
    ['last scorer', CHELSEA_WIN, 'H2', true],
    ['first scorer', CHELSEA_WIN, 'H0', false],
  ],
  two: [
    ['one goal only', CHELSEA_WIN, 'H0', false],
    ['a brace', BRACE_BY_H0, 'H0', true],
    ['side scored fewer than 2', CHELSEA_WIN, 'A0', false],
    ['unknown from the scoreline', scoreline(1, 0, 1, 0), 'H0', null],
  ],
  hat: [
    ['a hat-trick', HAT_TRICK_BY_A0, 'A0', true],
    ['side scored fewer than 3', CHELSEA_WIN, 'H0', false],
    ['unknown from the scoreline', scoreline(2, 0, 1, 0), 'H0', null],
  ],
  tsf: [
    ['home scored first', CHELSEA_WIN, 'H', true],
    ['away scored first', CHELSEA_WIN, 'A', false],
    ['no goal on 0–0', GOALLESS, 'N', true],
    ['only away scored', scoreline(0, 1, 0, 1), 'A', true],
    ['both scored, order unknown', scoreline(1, 1, 0, 0), 'H', null],
  ],
  tsl: [
    ['home scored last', CHELSEA_WIN, 'H', true],
    ['no goal when goals came', CHELSEA_WIN, 'N', false],
    ['only home scored', scoreline(1, 0, 0, 0), 'H', true],
  ],
  sot: [
    ['three on target', CHELSEA_WIN, 'H0', true],
    ['two on target', CHELSEA_WIN, 'A0', true],
    ['one on target', CHELSEA_WIN, 'H1', false],
    ['none recorded', CHELSEA_WIN, 'A5', false],
    ['unknown from the scoreline', scoreline(0, 0, 0, 0), 'H0', null],
  ],
  ast: [
    ['assisted the opener', CHELSEA_WIN, 'H1', true],
    ['scorer who also assisted', CHELSEA_WIN, 'H0', true],
    ['no assist', CHELSEA_WIN, 'A1', false],
    ['side did not score', GOALLESS, 'H0', false],
    ['unknown from the scoreline', scoreline(1, 0, 0, 0), 'H1', null],
  ],
  soa: [
    ['scored', CHELSEA_WIN, 'H2', true],
    ['assisted', CHELSEA_WIN, 'A2', true],
    ['neither', CHELSEA_WIN, 'A3', false],
    ['side did not score', GOALLESS, 'A0', false],
  ],
  bkd: [
    ['booked', CHELSEA_WIN, 'H4', true],
    ['not booked', CHELSEA_WIN, 'H0', false],
    ['unknown from the scoreline', scoreline(0, 0, 0, 0), 'H4', null],
  ],
  'co8.5': [['10 corners', CHELSEA_WIN, 'O', true]],
  'co9.5': [['10 corners', CHELSEA_WIN, 'O', true]],
  'co10.5': [
    ['10 corners', CHELSEA_WIN, 'U', true],
    ['unknown from the scoreline', scoreline(0, 0, 0, 0), 'U', null],
  ],
  'co11.5': [['8 corners', GOALLESS, 'O', false]],
  ch: [
    ['home 6–4 covers −1.5', CHELSEA_WIN, 'H', true],
    ['away +1.5 on 3–5', GOALLESS, 'A', true],
  ],
  fc: [
    ['home first', CHELSEA_WIN, 'H', true],
    ['away first', GOALLESS, 'A', true],
    ['wrong side', CHELSEA_WIN, 'A', false],
  ],
  r5: [
    ['home to five', CHELSEA_WIN, 'H', true],
    ['neither picked', CHELSEA_WIN, 'N', false],
  ],
  'cd2.5': [['4 cards', CHELSEA_WIN, 'O', true]],
  'cd3.5': [['4 cards', CHELSEA_WIN, 'O', true]],
  'cd4.5': [['4 cards', CHELSEA_WIN, 'U', true]],
  'cd5.5': [
    ['6 cards counts the red', GOALLESS, 'O', true],
    ['unknown from the scoreline', scoreline(0, 0, 0, 0), 'O', null],
  ],
  'bp30.5': [['40 points', CHELSEA_WIN, 'O', true]],
  'bp40.5': [['40 points', CHELSEA_WIN, 'U', true]],
  'bp50.5': [['5 yellows and a red is 75', GOALLESS, 'O', true]],
  red: [
    ['no red', CHELSEA_WIN, 'N', true],
    ['a red', GOALLESS, 'Y', true],
    ['unknown from the scoreline', scoreline(0, 0, 0, 0), 'Y', null],
  ],
  pen: [
    ['no penalty', CHELSEA_WIN, 'N', true],
    ['a penalty', GOALLESS, 'Y', true],
    ['unknown from the scoreline', scoreline(0, 0, 0, 0), 'Y', null],
  ],
};

const CUP_CASES: Readonly<Record<string, readonly SettleCase[]>> = {
  q: [
    ['won in 90', scoreline(1, 0, 0, 0), 'H', true],
    ['lost in 90', scoreline(1, 0, 0, 0), 'A', false],
    ['level, away went through', { ...scoreline(1, 0, 0, 1), cupWinner: 'A', cupMethod: 'P' }, 'A', true],
    ['level, winner unknown', scoreline(1, 0, 0, 1), 'H', null],
  ],
  mov: [
    ['home in 90', CHELSEA_WIN, 'H90', true],
    ['home on penalties after winning in 90', CHELSEA_WIN, 'HP', false],
    ['home on penalties', { ...scoreline(1, 1, 0, 0), cupWinner: 'H', cupMethod: 'P' }, 'HP', true],
    [
      'home in extra time when it went to penalties',
      { ...scoreline(1, 1, 0, 0), cupWinner: 'H', cupMethod: 'P' },
      'HET',
      false,
    ],
    ['in 90 when it was level', scoreline(1, 1, 0, 0), 'A90', false],
    ['extra time, winner unknown', scoreline(1, 1, 0, 0), 'HET', null],
  ],
};

const runCases = (cases: Readonly<Record<string, readonly SettleCase[]>>, fixture: typeof LEAGUE_FIXTURE) => {
  const markets = marketMapFor(fixture);
  for (const [marketKey, marketCases] of Object.entries(cases)) {
    describe(marketKey, () => {
      it.each(marketCases)('%s', (_what, outcome, option, expected) => {
        const market = markets.get(marketKey);
        expect(market, `market ${marketKey} exists`).toBeDefined();
        expect(market?.settle(outcome, option)).toBe(expected);
      });
    });
  }
};

describe('league markets', () => runCases(CASES, LEAGUE_FIXTURE));
describe('cup markets', () => runCases(CUP_CASES, CUP_FIXTURE));

describe('catalogue', () => {
  it('has a test case for every market on a cup fixture', () => {
    const covered = new Set([...Object.keys(CASES), ...Object.keys(CUP_CASES)]);
    const missing = marketsFor(CUP_FIXTURE)
      .map((market) => market.key)
      .filter((key) => !covered.has(key));
    expect(missing).toEqual([]);
  });

  it('only offers cup markets on cup fixtures', () => {
    const leagueKeys = marketsFor(LEAGUE_FIXTURE).map((market) => market.key);
    expect(leagueKeys).not.toContain('q');
    expect(leagueKeys).not.toContain('mov');
  });

  it('has unique market keys and unique option keys within each market', () => {
    const markets = marketsFor(CUP_FIXTURE);
    expect(new Set(markets.map((market) => market.key)).size).toBe(markets.length);
    for (const market of markets) {
      expect(new Set(market.options.map((option) => option.key)).size, market.key).toBe(
        market.options.length,
      );
    }
  });

  it('scores 3 points on the hard markets and 1 elsewhere', () => {
    const hard = marketsFor(LEAGUE_FIXTURE)
      .filter((market) => market.points === 3)
      .map((market) => market.key);
    expect(hard.sort()).toEqual(['cs', 'exg', 'fgs', 'hat', 'htcs', 'htft', 'lgs'].sort());
  });

  it('labels options with team names', () => {
    const doubleChance = marketMapFor(LEAGUE_FIXTURE).get('dc');
    expect(doubleChance?.options.map((option) => option.label)).toEqual([
      'Chelsea or draw',
      'Aston Villa or draw',
      'Either team wins',
    ]);
    const handicap = marketMapFor(LEAGUE_FIXTURE).get('ah-1.5');
    expect(handicap?.options.map((option) => option.label)).toEqual(['Chelsea −1.5', 'Aston Villa +1.5']);
  });

  it('builds a 5×5 correct score grid plus "any other score"', () => {
    const correctScore = marketMapFor(LEAGUE_FIXTURE).get('cs');
    expect(correctScore?.options).toHaveLength(26);
    expect(correctScore?.options.at(-1)?.key).toBe('oth');
  });
});
