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
    return buildGroupCall(LEAGUE_FIXTURE, players).calls[0]?.optionKey;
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
