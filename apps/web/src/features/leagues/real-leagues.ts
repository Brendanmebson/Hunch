import { HUNCH_LEAGUES } from '@hunch/football-api';
import { LEAGUE_LOGOS } from '@/lib/football-logos';

export type RealLeague = { readonly id: number; readonly name: string; readonly logo: string | undefined };

const logoFor = (name: string): string | undefined =>
  Object.entries(LEAGUE_LOGOS).find(([league]) => league === name)?.[1];

/** The leagues with a table: every competition Hunch offers except the cups. */
export const REAL_LEAGUES: readonly RealLeague[] = Object.entries(HUNCH_LEAGUES)
  .filter(([, league]) => !league.isCup)
  .map(([id, league]) => ({ id: Number(id), name: league.name, logo: logoFor(league.name) }));

export const DEFAULT_LEAGUE_ID = REAL_LEAGUES[0]?.id ?? 39;

export const realLeagueById = (id: number): RealLeague | undefined =>
  REAL_LEAGUES.find((league) => league.id === id);
