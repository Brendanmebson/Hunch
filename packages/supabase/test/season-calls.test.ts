import { describe, expect, it } from 'vitest';
import { currentSeasonPicks, SEED_SEASON_LEAGUES, summariseSeasonCalls } from '../src/seed/season';

const pick = (winner: string | null, topFour: readonly string[] = [], goldenBoot: string | null = null) => ({
  winner,
  goldenBoot,
  topAssist: null,
  goldenGlove: null,
  topFour,
  relegated: [],
});

describe('a group’s season calls', () => {
  it('names the most picked club and player, and the winner’s share of those who named one', () => {
    const call = summariseSeasonCalls('Premier League', [
      pick('Arsenal', ['Arsenal', 'Chelsea'], 'Erling Haaland'),
      pick('Arsenal', ['Arsenal'], 'Erling Haaland'),
      pick('Liverpool', ['Liverpool'], 'Alexander Isak'),
      pick(null),
    ]);
    expect(call).toMatchObject({
      players: 4,
      winner: 'Arsenal',
      winnerShare: 67,
      goldenBoot: 'Erling Haaland',
      topAssist: null,
    });
    expect(call.topFour).toEqual(['Arsenal', 'Chelsea', 'Liverpool']);
  });

  it('has no winner when nobody predicted', () => {
    expect(summariseSeasonCalls('La Liga', [])).toMatchObject({ players: 0, winner: null, winnerShare: 0 });
  });
});

describe('saved picks', () => {
  it('drops clubs and players no longer on offer', () => {
    const [league] = SEED_SEASON_LEAGUES;
    if (!league) throw new Error('No leagues');
    const kept = currentSeasonPicks(league, pick('Wolves', ['Arsenal', 'Burnley'], 'Nobody At All'));
    expect(kept).toMatchObject({ winner: null, goldenBoot: null, topFour: ['Arsenal'] });
  });
});
