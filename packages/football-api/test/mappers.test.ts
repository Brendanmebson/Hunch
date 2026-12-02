import { describe, expect, it, vi } from 'vitest';
import type { ApiFixtureDetail, ApiFixtureItem, ApiSquad, ApiStanding } from '../src/api-types';
import {
  apiFixtureIdOf,
  createApiFootballClient,
  createFootballFeed,
  createTtlCache,
  expectedGoals,
  pickSquadSlots,
  toFixture,
  toForm,
  toOutcome,
  toTablePreview,
} from '../src';

const ARSENAL = { id: 42, name: 'Arsenal', logo: 'https://media.api-sports.io/football/teams/42.png' };
const NEWCASTLE = { id: 34, name: 'Newcastle', logo: 'https://media.api-sports.io/football/teams/34.png' };
const NONE = { home: null, away: null };

const item = (overrides: {
  readonly status?: string;
  readonly elapsed?: number | null;
  readonly goals?: { home: number | null; away: number | null };
  readonly halftime?: { home: number | null; away: number | null };
  readonly fulltime?: { home: number | null; away: number | null };
  readonly leagueId?: number;
  readonly date?: string;
  readonly home?: typeof ARSENAL;
  readonly away?: typeof ARSENAL;
}): ApiFixtureItem => ({
  fixture: {
    id: 1001,
    date: overrides.date ?? '2026-12-02T16:00:00+01:00',
    status: { short: overrides.status ?? 'NS', elapsed: overrides.elapsed ?? null },
  },
  league: { id: overrides.leagueId ?? 39, name: 'Premier League', season: 2026 },
  teams: {
    home: { ...(overrides.home ?? ARSENAL), winner: null },
    away: { ...(overrides.away ?? NEWCASTLE), winner: null },
  },
  goals: overrides.goals ?? NONE,
  score: {
    halftime: overrides.halftime ?? NONE,
    fulltime: overrides.fulltime ?? NONE,
    extratime: NONE,
    penalty: NONE,
  },
});

const squadPlayer = (id: number, number: number | null, position: string) => ({
  id,
  name: `Player ${id}`,
  number,
  position,
  photo: `https://media.api-sports.io/football/players/${id}.png`,
});

const squad = (offset: number): ApiSquad => ({
  team: ARSENAL,
  players: [
    squadPlayer(offset + 1, 1, 'Goalkeeper'),
    squadPlayer(offset + 2, 4, 'Defender'),
    squadPlayer(offset + 3, 8, 'Midfielder'),
    squadPlayer(offset + 4, 10, 'Midfielder'),
    squadPlayer(offset + 5, 7, 'Attacker'),
    squadPlayer(offset + 6, 9, 'Attacker'),
    squadPlayer(offset + 7, 11, 'Attacker'),
    squadPlayer(offset + 8, 23, 'Defender'),
  ],
});

describe('toFixture', () => {
  it('maps a scheduled Premier League fixture with an af- id and the crest URL', () => {
    const fixture = toFixture(item({}));
    expect(fixture).toMatchObject({
      id: 'af-1001',
      league: 'Premier League',
      kickoffAt: '2026-12-02T16:00:00+01:00',
      home: { name: 'Arsenal', colour: '#ef0107', logoUrl: ARSENAL.logo },
      isCup: false,
      status: { kind: 'scheduled' },
    });
    expect(apiFixtureIdOf(fixture?.id ?? '')).toBe(1001);
    expect(apiFixtureIdOf('ars-new')).toBeNull();
  });

  it('maps live and finished states, settling on the 90-minute score', () => {
    expect(toFixture(item({ status: '2H', elapsed: 63, goals: { home: 2, away: 1 } }))?.status).toEqual({
      kind: 'live',
      minute: 63,
      score: [2, 1],
    });
    const afterExtraTime = item({
      status: 'AET',
      goals: { home: 2, away: 1 },
      halftime: { home: 0, away: 1 },
      fulltime: { home: 1, away: 1 },
    });
    expect(toFixture(afterExtraTime)?.status).toEqual({ kind: 'finished', score: [1, 1], halfTime: [0, 1] });
  });

  it('drops postponed matches and competitions Hunch does not offer', () => {
    expect(toFixture(item({ status: 'PST' }))).toBeNull();
    expect(toFixture(item({ leagueId: 999999 }))).toBeNull();
  });
});

describe('pickSquadSlots', () => {
  it('fills ST, AM, RW, LW, CM, CB by shirt number and never picks the keeper', () => {
    const slots = pickSquadSlots(squad(0));
    expect(slots?.map((player) => player.shirt)).toEqual(['9', '10', '7', '11', '8', '4']);
    expect(slots?.[0]).toEqual({
      id: '6',
      name: 'Player 6',
      shirt: '9',
      photoUrl: 'https://media.api-sports.io/football/players/6.png',
    });
  });

  it('falls back to the position group when nobody wears the slot number', () => {
    const players = [
      squadPlayer(1, 19, 'Attacker'),
      squadPlayer(2, 20, 'Attacker'),
      squadPlayer(3, 21, 'Attacker'),
      squadPlayer(4, 14, 'Midfielder'),
      squadPlayer(5, 15, 'Midfielder'),
      squadPlayer(6, 5, 'Defender'),
    ];
    const slots = pickSquadSlots({ team: ARSENAL, players });
    expect(slots?.map((player) => player.id)).toEqual(['1', '4', '2', '3', '5', '6']);
  });

  it('gives up on squads too small to fill six slots', () => {
    expect(pickSquadSlots({ team: ARSENAL, players: squad(0).players.slice(0, 4) })).toBeNull();
  });
});

describe('toOutcome', () => {
  const squads = { home: pickSquadSlots(squad(0)) ?? [], away: pickSquadSlots(squad(100)) ?? [] };
  const finished = (extra: Partial<ApiFixtureDetail>): ApiFixtureDetail => ({
    ...item({
      status: 'FT',
      halftime: { home: 1, away: 0 },
      fulltime: { home: 2, away: 1 },
      goals: { home: 2, away: 1 },
    }),
    ...extra,
  });

  it('reads halves, slot scorers, own goals, cards, corners and shots', () => {
    const outcome = toOutcome(
      finished({
        events: [
          {
            time: { elapsed: 23, extra: null },
            team: { id: 42 },
            player: { id: 6, name: '' },
            assist: { id: 4, name: '' },
            type: 'Goal',
            detail: 'Normal Goal',
          },
          {
            time: { elapsed: 40, extra: null },
            team: { id: 34 },
            player: { id: 102, name: '' },
            assist: { id: null, name: null },
            type: 'Card',
            detail: 'Yellow Card',
          },
          {
            time: { elapsed: 58, extra: null },
            team: { id: 42 },
            player: { id: 2, name: '' },
            assist: { id: null, name: null },
            type: 'Goal',
            detail: 'Own Goal',
          },
          {
            time: { elapsed: 90, extra: 3 },
            team: { id: 42 },
            player: { id: 50, name: '' },
            assist: { id: null, name: null },
            type: 'Goal',
            detail: 'Penalty',
          },
          {
            time: { elapsed: 105, extra: null },
            team: { id: 34 },
            player: { id: 106, name: '' },
            assist: { id: null, name: null },
            type: 'Goal',
            detail: 'Normal Goal',
          },
        ],
        statistics: [
          { team: { id: 42 }, statistics: [{ type: 'Corner Kicks', value: 6 }] },
          { team: { id: 34 }, statistics: [{ type: 'Corner Kicks', value: null }] },
        ],
        players: [{ team: { id: 42 }, players: [{ player: { id: 6 }, statistics: [{ shots: { on: 3 } }] }] }],
      }),
      squads,
      false,
    );
    expect(outcome).toEqual({
      h1: 1,
      a1: 0,
      h2: 1,
      a2: 1,
      goals: [
        { side: 'H', minute: 23, scorer: 'H0', assist: 'H1' },
        { side: 'A', minute: 58, scorer: null, assist: null },
        { side: 'H', minute: 93, scorer: null, assist: null },
      ],
      cards: { yellow: 1, red: 0 },
      penalty: true,
      booked: ['A5'],
      corners: { home: 6, away: 0 },
      shotsOnTarget: { H0: 3 },
    });
  });

  it('leaves out details the feed does not have', () => {
    expect(toOutcome(finished({}), null, false)).toEqual({ h1: 1, a1: 0, h2: 1, a2: 1 });
  });
});

const standing = (
  team: typeof ARSENAL,
  rank: number,
  home: [number, number, number],
  away: [number, number, number],
): ApiStanding => {
  const record = ([played, goalsFor, against]: [number, number, number]) => ({
    played,
    win: 0,
    draw: 0,
    lose: 0,
    goals: { for: goalsFor, against },
  });
  return {
    rank,
    team,
    points: 30 - rank,
    goalsDiff: 0,
    all: record([home[0] + away[0], 0, 0]),
    home: record(home),
    away: record(away),
  };
};

describe('stats', () => {
  it('works out expected goals from home and away records', () => {
    const table = [standing(ARSENAL, 1, [6, 12, 3], [6, 8, 6]), standing(NEWCASTLE, 2, [6, 9, 6], [6, 6, 9])];
    // Arsenal: (12/6 + 9/6) / 2 = 1.75 → 1.8. Newcastle: (6/6 + 3/6) / 2 = 0.75 → 0.8.
    expect(expectedGoals(table, 42, 34)).toEqual({ home: 1.8, away: 0.8 });
    expect(expectedGoals(null, 42, 34)).toEqual({ home: 1.4, away: 1.1 });
  });

  it('shows the two clubs with two rows either side', () => {
    const clubs = Array.from({ length: 10 }, (_, index) => ({
      id: index + 1,
      name: `Club ${index + 1}`,
      logo: '',
    }));
    const table = clubs.map((club, index) => standing(club, index + 1, [1, 1, 1], [1, 1, 1]));
    const preview = toTablePreview(table, 1, 8);
    expect(preview?.leagueSize).toBe(10);
    expect(preview?.rows.map((row) => row.position)).toEqual([1, 2, 3, 6, 7, 8, 9, 10]);
  });

  it('reads form from the club’s side', () => {
    const away = item({ home: NEWCASTLE, away: ARSENAL, goals: { home: 0, away: 2 }, status: 'FT' });
    expect(toForm(42, [away], 'Africa/Lagos')).toEqual([
      { date: '2 Dec', opponent: 'Newcastle', isHome: false, goalsFor: 2, goalsAgainst: 0, result: 'W' },
    ]);
  });
});

describe('client and feed', () => {
  const respond = (response: unknown[], errors: unknown = []) =>
    new Response(JSON.stringify({ errors, response }), { status: 200 });

  it('sends the key header and turns API errors into exceptions', async () => {
    const fetchSpy = vi.fn(async () =>
      respond([], { requests: 'You have reached the request limit for the day' }),
    );
    const client = createApiFootballClient({ apiKey: 'k', fetch: fetchSpy });
    await expect(client.fixturesOnDate('2026-12-02', 'Africa/Lagos')).rejects.toThrow(/request limit/);
    const [url, init] = fetchSpy.mock.calls[0] as unknown as [URL, RequestInit];
    expect(url.toString()).toBe(
      'https://v3.football.api-sports.io/fixtures?date=2026-12-02&timezone=Africa%2FLagos',
    );
    expect(init.headers).toEqual({ 'x-apisports-key': 'k' });
  });

  it('lists the matchweek’s chosen fixtures, one request per day per cache window', async () => {
    const fetchSpy = vi.fn(async (url: URL) =>
      url.pathname === '/fixtures' ? respond([item({}), item({ leagueId: 999999 })]) : respond([]),
    );
    const feed = createFootballFeed({
      client: createApiFootballClient({ apiKey: 'k', fetch: fetchSpy as unknown as typeof fetch }),
      timeZone: 'Africa/Lagos',
      now: () => new Date('2026-12-02T09:00:00Z'),
      cache: createTtlCache(() => 0),
    });
    const first = await feed.listFixtures();
    await feed.listFixtures();
    expect(first.map((fixture) => fixture.id)).toEqual(['af-1001']);
    // The whole block closes for picks at its first kick-off.
    expect(first[0]?.lockAt).toBe('2026-12-02T16:00:00+01:00');
    // Wednesday is in the Tue–Thu block: three /fixtures calls and one /standings call. The second list is cached.
    expect(fetchSpy).toHaveBeenCalledTimes(4);
  });
});
