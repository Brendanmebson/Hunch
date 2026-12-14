import { buildGroupCall, tallyPicks } from '@hunch/markets';
import { describe, expect, it } from 'vitest';
import { votersFromTallies, type TallyRow } from '../src';

const fixture = {
  id: 'liv-mci',
  home: { name: 'Liverpool', colour: '#c8102e' },
  away: { name: 'Man City', colour: '#6cabdd' },
  isCup: false,
  homeRate: 1.4,
  awayRate: 1.1,
};

/** What the call_tallies trigger would store for these players. */
const talliesOf = (players: readonly { playerName: string; picks: Record<string, string> }[]): TallyRow[] =>
  [...tallyPicks(players).entries()].flatMap(([market_key, options]) =>
    [...options.entries()].map(([option_key, backers]) => ({ market_key, option_key, backers })),
  );

describe('votersFromTallies', () => {
  const players = [
    { playerName: 'Tobi', picks: { '1x2': 'H', btts: 'Y', cs: '2-1' } },
    { playerName: 'Ada', picks: { '1x2': 'H', btts: 'N' } },
    { playerName: 'Femi', picks: { '1x2': 'A' } },
    { playerName: 'Zee', picks: { 'ou2.5': 'O' } },
  ];

  it('gives the same group call as the real picks, without revealing who picked what', () => {
    const voters = votersFromTallies(talliesOf(players), players.length);
    const fromCounts = buildGroupCall(fixture, voters);
    const fromPicks = buildGroupCall(fixture, players);
    expect(
      fromCounts.calls.map((call) => [call.market.key, call.optionKey, call.backers, call.totalPicks]),
    ).toEqual(
      fromPicks.calls.map((call) => [call.market.key, call.optionKey, call.backers, call.totalPicks]),
    );
    expect(fromCounts.playerCount).toBe(4);
    expect(voters.every((voter) => voter.playerName.startsWith('member-'))).toBe(true);
  });

  it('is empty when nobody has picked', () => {
    expect(votersFromTallies([], 0)).toEqual([]);
  });
});
