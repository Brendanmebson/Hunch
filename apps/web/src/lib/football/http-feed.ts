import type { FixtureFeed } from '@hunch/supabase';
import type { CupProgress, Fixture, LeagueTable } from '@hunch/types';
import { withPlayerPhotos, type ShirtNumber } from '@/lib/players/saved-photo';

export class FootballFeedError extends Error {
  override readonly name = 'FootballFeedError';
}

/** Reads one of the /api/football routes. 404 means "nothing there" and becomes null. */
const getJson = async <T>(path: string): Promise<T | null> => {
  const res = await fetch(path, { headers: { accept: 'application/json' } });
  if (res.status === 404) return null;
  if (!res.ok) throw new FootballFeedError(`Football data isn’t available right now (${res.status}).`);
  // Our own routes, which serialise these exact types.
  return (await res.json()) as T;
};

const fixturePath = (fixtureId: string) => `/api/football/fixtures/${encodeURIComponent(fixtureId)}`;

/** A real league's table, from the server's cache of the football data provider. */
export const fetchLeagueTable = (leagueId: number) =>
  getJson<LeagueTable>(`/api/football/standings/${leagueId}`);

/** How far a cup has got this season, from the server's cache of the football data provider. */
export const fetchCupProgress = (leagueId: number) =>
  getJson<CupProgress>(`/api/football/cups/${leagueId}`);

/** Longest a match waits for shirt numbers. A club seen for the first time gets them next visit. */
const NUMBERS_WAIT_MS = 4_000;

const shirtNumbers = async (club: string): Promise<readonly ShirtNumber[]> => {
  try {
    const response = await fetch(`/api/players/squad?${new URLSearchParams({ club }).toString()}`, {
      signal: AbortSignal.timeout(NUMBERS_WAIT_MS),
    });
    return response.ok ? ((await response.json()) as { players: ShirtNumber[] }).players : [];
  } catch {
    // Too slow or offline: the match still shows, without numbers.
    return [];
  }
};

/** The browser's side of the football feed: the server routes hold the API key and the cache. */
export const createHttpFixtureFeed = (): FixtureFeed => ({
  listFixtures: async () => (await getJson('/api/football/fixtures')) ?? [],
  listAllFixtures: async () => (await getJson('/api/football/fixtures?scope=all')) ?? [],
  getFixture: async (fixtureId) => {
    const fixture = await getJson<Fixture>(fixturePath(fixtureId));
    if (!fixture?.squads) return fixture;
    const [home, away] = await Promise.all([
      shirtNumbers(fixture.home.name),
      shirtNumbers(fixture.away.name),
    ]);
    return withPlayerPhotos(fixture, { home, away });
  },
  getOutcome: (fixtureId) => getJson(`${fixturePath(fixtureId)}/outcome`),
  getMatchGoals: (fixtureId) => getJson(`${fixturePath(fixtureId)}/goals`),
  getMatchEvents: (fixtureId) => getJson(`${fixturePath(fixtureId)}/events`),
  getFixtureStats: (fixtureId) => getJson(`${fixturePath(fixtureId)}/stats`),
});
