import { describe, expect, it } from 'vitest';
import {
  buildGroupCall,
  callStrength,
  hashString,
  picksContradict,
  seededRandom,
  pricesFor,
  settlePicks,
  simulatePicks,
} from '../src';
import { CHELSEA_WIN, CUP_FIXTURE, GOALLESS, LEAGUE_FIXTURE } from './fixtures';

describe('picksContradict', () => {
  it.each([
    ['correct score 2–1 with no goal to score first', { cs: '2-1', tsf: 'N' }],
    ['home win with a 0–0 correct score', { '1x2': 'H', cs: '0-0' }],
    ['exactly 0 goals with an anytime scorer', { exg: '0', any: 'H0' }],
    ['GG with under 1.5 goals', { btts: 'Y', 'ou1.5': 'U' }],
    ['draw with home win to nil', { '1x2': 'D', wtn: 'H' }],
    ['HT/FT home/home with a draw at half-time', { htft: 'HH', ht: 'D' }],
    ['away by 2 with a home clean sheet', { wm: 'A2', csh: 'H' }],
  ])('blocks %s', (_what, picks) => {
    expect(picksContradict(LEAGUE_FIXTURE, picks)).toBe(true);
  });

  it.each([
    ['nothing picked', {}],
    ['the prototype starter slip', { '1x2': 'H', 'ou1.5': 'O', btts: 'Y', any: 'H0' }],
    ['over 2.5 with NG (a 3–0 works)', { 'ou2.5': 'O', btts: 'N' }],
    ['picks the scoreline cannot decide', { 'co9.5': 'O', bkd: 'H4', pen: 'Y' }],
    ['draw no bet with a draw (the pick is void, not wrong)', { dnb: 'H', '1x2': 'D' }],
    ['unknown market keys', { nope: 'X' }],
  ])('allows %s', (_what, picks) => {
    expect(picksContradict(LEAGUE_FIXTURE, picks)).toBe(false);
  });
});

describe('settlePicks', () => {
  it('scores the prototype starter slip on Chelsea 2–1 Aston Villa', () => {
    const summary = settlePicks(LEAGUE_FIXTURE, CHELSEA_WIN, {
      '1x2': 'H',
      'ou1.5': 'O',
      btts: 'Y',
      any: 'H0',
    });
    const price = pricesFor(LEAGUE_FIXTURE);
    const expected =
      price('1x2', 'H').points +
      price('ou1.5', 'O').points +
      price('btts', 'Y').points +
      price('any', 'H0').points;
    expect(summary).toMatchObject({ points: expected, right: 4, counted: 4 });
  });

  it('pays more for a less likely pick', () => {
    const price = pricesFor(LEAGUE_FIXTURE);
    expect(price('cs', '2-1').points).toBeGreaterThan(price('1x2', 'H').points);
    expect(price('1x2', 'H').points).toBeGreaterThan(price('ou0.5', 'O').points);
    expect(price('ou0.5', 'O').tag).toBe('Safe');
    expect(price('cs', '2-1').tag).toBe('Long shot');
  });

  it('takes 10 points for a wrong pick, and doubles the Banker both ways', () => {
    const win = pricesFor(LEAGUE_FIXTURE)('1x2', 'H').points;
    expect(settlePicks(LEAGUE_FIXTURE, CHELSEA_WIN, { '1x2': 'A' }).points).toBe(-10);
    expect(settlePicks(LEAGUE_FIXTURE, CHELSEA_WIN, { '1x2': 'A', banker: '1x2' }).points).toBe(-20);
    expect(settlePicks(LEAGUE_FIXTURE, CHELSEA_WIN, { '1x2': 'H', banker: '1x2' })).toMatchObject({
      points: win * 2,
      right: 1,
      counted: 1,
    });
  });

  it('leaves void picks out of the count', () => {
    const summary = settlePicks(LEAGUE_FIXTURE, GOALLESS, { dnb: 'H', '1x2': 'D', 'ou0.5': 'O' });
    expect(summary).toMatchObject({ right: 1, counted: 2 });
    expect(summary.picks.find((pick) => pick.marketKey === 'dnb')).toMatchObject({
      verdict: null,
      points: 0,
    });
  });

  it('ignores picks on markets the fixture does not have', () => {
    expect(settlePicks(LEAGUE_FIXTURE, CHELSEA_WIN, { q: 'H' })).toMatchObject({ counted: 0, picks: [] });
  });
});

describe('buildGroupCall', () => {
  const players = [
    { playerName: 'Tobi', picks: { '1x2': 'H', btts: 'Y', cs: '2-1' } },
    { playerName: 'Ada', picks: { '1x2': 'H', btts: 'N' } },
    { playerName: 'Femi', picks: { '1x2': 'H', btts: 'Y', 'ou2.5': 'O' } },
    { playerName: 'Zee', picks: { '1x2': 'A' } },
  ];
  const summary = buildGroupCall(LEAGUE_FIXTURE, players);

  it('needs two picks on a market before it becomes a call', () => {
    expect(summary.calls.map((call) => call.market.key)).toEqual(['1x2', 'btts']);
  });

  it('ranks by backers and reports the share and runner-up', () => {
    const [result, goals] = summary.calls;
    expect(result).toMatchObject({
      optionKey: 'H',
      text: 'Result: Chelsea',
      backers: 3,
      totalPicks: 4,
      share: 0.75,
    });
    expect(result?.runnerUp).toEqual({ optionLabel: 'Aston Villa', share: 0.25 });
    expect(goals).toMatchObject({ optionKey: 'Y', backers: 2, totalPicks: 3 });
  });

  it('averages the top calls into a strength score', () => {
    expect(summary.strength).toBeCloseTo((0.75 + 2 / 3) / 2);
    expect(summary.playerCount).toBe(4);
  });

  it('is empty with no players', () => {
    expect(buildGroupCall(LEAGUE_FIXTURE, [])).toMatchObject({ calls: [], topCalls: [], strength: 0 });
  });
});

describe('callStrength', () => {
  it.each([
    [1, 'strong'],
    [0.75, 'strong'],
    [0.74, 'lean'],
    [0.5, 'lean'],
    [0.49, 'split'],
  ] as const)('%s is %s', (share, expected) => {
    expect(callStrength(share)).toBe(expected);
  });
});

describe('simulatePicks', () => {
  it('never produces a contradicting slip', () => {
    for (const fixture of [LEAGUE_FIXTURE, CUP_FIXTURE]) {
      for (let seed = 1; seed <= 150; seed++) {
        const picks = simulatePicks(fixture, seededRandom(hashString(`${fixture.id}|${seed}`)));
        expect(picksContradict(fixture, picks), `${fixture.id} seed ${seed}`).toBe(false);
      }
    }
  }, 30_000);

  it('is deterministic for a seed', () => {
    const first = simulatePicks(LEAGUE_FIXTURE, seededRandom(42));
    const second = simulatePicks(LEAGUE_FIXTURE, seededRandom(42));
    expect(first).toEqual(second);
  });
});
