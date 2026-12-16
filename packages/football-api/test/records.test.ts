import { describe, expect, it, vi } from 'vitest';
import type { ApiFixtureItem, ApiSquad, ApiStandingsItem, ApiTeamInfo } from '../src/api-types';
import type { FootballClient } from '../src/client';
import {
  createFootballSaver,
  currentSeason,
  rowsFromFixtures,
  rowsFromStandings,
  toHunchTeamId,
  withRecording,
  type FootballRows,
} from '../src';

const AT = '2026-12-02T10:00:00.000Z';
const STAMP = { provider: 'api-football', at: AT } as const;
const ARSENAL = { id: 42, name: 'Arsenal', logo: 'https://media.api-sports.io/football/teams/42.png' };
const ATLETICO = { id: 530, name: 'Atlético Madrid', logo: '' };
const NONE = { home: null, away: null };

const fixture = (leagueId: number): ApiFixtureItem => ({
  fixture: { id: 1, date: '2026-12-02T16:00:00+01:00', status: { short: 'NS', elapsed: null } },
  league: { id: leagueId, name: 'Any', season: 2026 },
  teams: { home: { ...ARSENAL, winner: null }, away: { ...ATLETICO, winner: null } },
  goals: NONE,
  score: { halftime: NONE, fulltime: NONE, extratime: NONE, penalty: NONE },
});

const record = { played: 14, win: 10, draw: 2, lose: 2, goals: { for: 30, against: 10 } };
const table: ApiStandingsItem = {
  league: {
    id: 39,
    standings: [
      [
        { rank: 1, team: ARSENAL, points: 32, goalsDiff: 20, all: record, home: record, away: record },
        { rank: 2, team: ATLETICO, points: 30, goalsDiff: 15, all: record, home: record, away: record },
      ],
    ],
  },
};

const squad: ApiSquad = {
  team: ARSENAL,
  players: [{ id: 1100, name: 'B. Saka', number: 7, position: 'Attacker', photo: 'https://x/1100.png' }],
};

const teamInfo: ApiTeamInfo = {
  team: { ...ARSENAL, code: 'ARS', country: 'England', founded: 1886 },
  venue: { name: 'Emirates Stadium', city: 'London', capacity: 60_383 },
};

const fakeClient = (): FootballClient => ({
  fixturesOnDate: async () => [fixture(39), fixture(999)],
  fixtureById: async () => null,
  lastFixtures: async () => [],
  headToHead: async () => [],
  squad: async () => squad,
  standings: async () => table,
  topScorers: async () => [],
  teams: async () => [teamInfo],
  finishedFixtures: async () => [],
  competitionFixtures: async () => [],
});

describe('team records', () => {
  it('keys clubs by name, without accents or punctuation', () => {
    expect(toHunchTeamId('Atlético Madrid')).toBe('atletico-madrid');
    expect(toHunchTeamId('Brighton & Hove Albion')).toBe('brighton-hove-albion');
  });

  it('names the season by the year it started', () => {
    expect(currentSeason(new Date('2026-12-02'))).toBe(2026);
    expect(currentSeason(new Date('2027-03-01'))).toBe(2026);
    expect(currentSeason(new Date('2027-07-01'))).toBe(2027);
  });

  it('saves only clubs from Hunch competitions', () => {
    const rows = rowsFromFixtures([fixture(39), fixture(999)], STAMP);
    expect(rows.teams).toHaveLength(2);
    expect(rows.teams[1]).toMatchObject({ id: 'atletico-madrid', crest_url: null, provider_id: 530 });
  });

  it('turns a table into standings rows', () => {
    const rows = rowsFromStandings(table, 2026, STAMP);
    expect(rows.standings[0]).toMatchObject({
      league: 'Premier League',
      season: '2026',
      team_id: 'arsenal',
      position: 1,
      won: 10,
      league_size: 2,
    });
    expect(rowsFromStandings({ league: { ...table.league, id: 999 } }, 2026, STAMP).standings).toEqual([]);
  });

  it('saves every download, and returns the answer unchanged', async () => {
    const saved: FootballRows[] = [];
    const client = withRecording(fakeClient(), {
      provider: 'api-football',
      save: async (rows) => void saved.push(rows),
      now: () => new Date(AT),
    });

    expect(await client.teams(39, 2026)).toEqual([teamInfo]);
    expect(await client.squad(42)).toBe(squad);

    expect(saved[0]?.teamDetails[0]).toMatchObject({ id: 'arsenal', code: 'ARS', venue_capacity: 60_383 });
    expect(saved[0]?.teamLeagues[0]).toEqual({
      team_id: 'arsenal',
      league: 'Premier League',
      season: '2026',
    });
    expect(saved[1]?.players[0]).toEqual({
      id: '1100',
      team_id: 'arsenal',
      name: 'B. Saka',
      shirt: '7',
      position: 'Attacker',
      photo_url: 'https://x/1100.png',
      updated_at: AT,
    });
  });

  it('never fails a request because saving failed', async () => {
    const onError = vi.fn();
    const client = withRecording(fakeClient(), {
      provider: 'api-football',
      save: () => Promise.reject(new Error('database down')),
      onError,
    });
    expect(await client.standings(39, 2026)).toBe(table);
    expect(onError).toHaveBeenCalledOnce();
  });

  it('writes clubs before the rows that point at them, once each', async () => {
    const calls: { table: string; ids: unknown[]; onConflict: string }[] = [];
    const save = createFootballSaver({
      upsert: async (table, rows, onConflict) => {
        calls.push({ table, ids: rows.map((row) => row.team_id ?? row.id), onConflict });
      },
    });
    await save({
      teams: rowsFromFixtures([fixture(39), fixture(39)], STAMP).teams,
      teamDetails: [],
      teamLeagues: [],
      players: [],
      standings: rowsFromStandings(table, 2026, STAMP).standings,
    });
    expect(calls).toEqual([
      { table: 'teams', ids: ['arsenal', 'atletico-madrid'], onConflict: 'id' },
      { table: 'standings', ids: ['arsenal', 'atletico-madrid'], onConflict: 'league,season,team_id' },
    ]);
  });
});

describe('football-data.org rate limit', () => {
  it('waits as told and retries once when refused', async () => {
    const { createFootballDataClient } = await import('../src');
    const answers = [
      new Response('{"message":"Wait 3 seconds."}', {
        status: 429,
        headers: { 'X-RequestCounter-Reset': '3' },
      }),
      new Response(
        JSON.stringify({ teams: [{ id: 57, name: 'Arsenal FC', shortName: 'Arsenal', tla: 'ARS' }] }),
      ),
    ];
    const fetchSpy = vi.fn(async () => answers.shift() ?? new Response('{}', { status: 500 }));
    const sleep = vi.fn(async () => undefined);
    const client = createFootballDataClient({
      apiKey: 'k',
      fetch: fetchSpy as unknown as typeof fetch,
      sleep,
    });

    const teams = await client.teams(39, 2026);

    expect(fetchSpy).toHaveBeenCalledTimes(2);
    expect(sleep).toHaveBeenCalledWith(3250);
    expect(teams[0]?.team).toMatchObject({ id: 57, name: 'Arsenal', code: 'ARS' });
  });
});
