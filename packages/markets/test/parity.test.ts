import { describe, expect, it } from 'vitest';
import { buildGroupCall, hashString, seededRandom, simulatePicks, type SimulatedFixture } from '../src';
import { CUP_FIXTURE, LEAGUE_FIXTURE } from './fixtures';
import prototypeSlips from './prototype-slips.json';

const GOALLESS_FIXTURE: SimulatedFixture = {
  id: 'get-sev',
  home: { name: 'Getafe', colour: '#005999' },
  away: { name: 'Sevilla', colour: '#d8001e' },
  homeRate: 1.0,
  awayRate: 1.0,
  isCup: false,
};
const SEEDS = [1, 2, 3, 42, 99];

/**
 * prototype-slips.json was produced by running the prototype's own gen() from
 * index.html with the same seeds, so these slips must match it pick for pick.
 */
describe('simulatePicks matches the prototype', () => {
  it.each([
    ['che-avl', LEAGUE_FIXTURE, prototypeSlips['che-avl']],
    ['pil-kwa', CUP_FIXTURE, prototypeSlips['pil-kwa']],
    ['get-sev', GOALLESS_FIXTURE, prototypeSlips['get-sev']],
  ] as const)('%s', (fixtureId, fixture, expected) => {
    const slips = SEEDS.map((seed) =>
      simulatePicks(fixture, seededRandom(hashString(`${fixtureId}|${seed}`))),
    );
    expect(slips).toEqual(expected);
  });
});

describe('buildGroupCall tie-breaks match the prototype', () => {
  const leaderOf = (marketKey: string, options: readonly string[]) => {
    const players = options.map((option, index) => ({
      playerName: `p${index}`,
      picks: { [marketKey]: option },
    }));
    // Ties are splits, so they show only on the line under each market.
    return buildGroupCall(LEAGUE_FIXTURE, players).marketCalls[0]?.optionKey;
  };

  it('puts number-like options first, lowest first', () => {
    expect(leaderOf('dc', ['1X', '12'])).toBe('12');
    expect(leaderOf('tfg', ['90', '15'])).toBe('15');
  });

  it('keeps first-picked order for other options', () => {
    expect(leaderOf('btts', ['N', 'Y'])).toBe('N');
    expect(leaderOf('btts', ['Y', 'N'])).toBe('Y');
  });

  it('still ranks by backers before tie order', () => {
    expect(leaderOf('dc', ['1X', '12', '1X'])).toBe('1X');
  });
});

describe('what counts as the group call', () => {
  const pick = (marketKey: string, options: readonly string[]) =>
    options.map((option, index) => ({ playerName: `p${index}`, picks: { [marketKey]: option } }));

  it('needs three pickers', () => {
    const two = buildGroupCall(LEAGUE_FIXTURE, pick('btts', ['Y', 'Y']));
    expect(two.calls).toEqual([]);
    expect(two.marketCalls.map((call) => call.optionKey)).toEqual(['Y']);
    expect(buildGroupCall(LEAGUE_FIXTURE, pick('btts', ['Y', 'Y', 'Y'])).calls).toHaveLength(1);
  });

  it('needs more than half behind one option, and counts the rest as split', () => {
    const half = buildGroupCall(LEAGUE_FIXTURE, pick('btts', ['Y', 'Y', 'N', 'N']));
    expect(half.calls).toEqual([]);
    expect(half.splitCount).toBe(1);
    const majority = buildGroupCall(LEAGUE_FIXTURE, pick('btts', ['Y', 'Y', 'N']));
    expect(majority.calls.map((call) => call.optionKey)).toEqual(['Y']);
    expect(majority.splitCount).toBe(0);
  });

  it('heads the summary with at most four calls', () => {
    const players = Array.from({ length: 4 }, (_, index) => ({
      playerName: `p${index}`,
      picks: { btts: 'Y', '1x2': 'H', 'ou2.5': 'O', 'ou1.5': 'O', dc: '1X' },
    }));
    const summary = buildGroupCall(LEAGUE_FIXTURE, players);
    expect(summary.calls.length).toBeGreaterThan(4);
    expect(summary.topCalls).toHaveLength(4);
  });
});
