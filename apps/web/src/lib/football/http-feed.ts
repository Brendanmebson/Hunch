import type { FixtureFeed } from '@hunch/supabase';
import type { Fixture, LeagueTable } from '@hunch/types';
import { withPlayerPhotos } from '@/lib/players/saved-photo';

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

/** The browser's side of the football feed: the server routes hold the API key and the cache. */
export const createHttpFixtureFeed = (): FixtureFeed => ({
  listFixtures: async () => (await getJson('/api/football/fixtures')) ?? [],
  getFixture: async (fixtureId) => {
    const fixture = await getJson<Fixture>(fixturePath(fixtureId));
    return fixture && withPlayerPhotos(fixture);
  },
  getOutcome: (fixtureId) => getJson(`${fixturePath(fixtureId)}/outcome`),
  getFixtureStats: (fixtureId) => getJson(`${fixturePath(fixtureId)}/stats`),
});
