import type { Fixture, FixtureStatus, Score, Team } from '@hunch/types';
import type { ApiFixtureItem, ApiGoals, ApiTeamRef } from './api-types';
import { teamColour } from './colours';
import { hunchLeagueOf } from './leagues';

const ID_PREFIX = 'af-';

/** Hunch fixture ids carry the API-Football id, so they never clash with seed ids. */
export const toHunchFixtureId = (apiId: number): string => `${ID_PREFIX}${apiId}`;

/** The API-Football id inside a Hunch fixture id, or null for a seed id. */
export const apiFixtureIdOf = (fixtureId: string): number | null => {
  if (!fixtureId.startsWith(ID_PREFIX)) return null;
  const id = Number(fixtureId.slice(ID_PREFIX.length));
  return Number.isInteger(id) && id > 0 ? id : null;
};

/** "Spain U20", "England U-21": youth sides, which Hunch doesn't offer. */
const YOUTH_SIDE = /\bU-?\d{2}\b/i;

export const isYouthMatch = (item: ApiFixtureItem): boolean =>
  YOUTH_SIDE.test(item.teams.home.name) || YOUTH_SIDE.test(item.teams.away.name);

const SCHEDULED = new Set(['TBD', 'NS']);
const LIVE = new Set(['1H', 'HT', '2H', 'ET', 'BT', 'P', 'SUSP', 'INT', 'LIVE']);
const FINISHED = new Set(['FT', 'AET', 'PEN']);

const scoreOf = (goals: ApiGoals): Score | null =>
  goals.home === null || goals.away === null ? null : [goals.home, goals.away];

/** Null for postponed, cancelled, abandoned and awarded matches: nobody can pick on them. */
export const toFixtureStatus = (item: ApiFixtureItem): FixtureStatus | null => {
  const code = item.fixture.status.short;
  if (SCHEDULED.has(code)) return { kind: 'scheduled' };
  if (LIVE.has(code)) {
    return { kind: 'live', minute: item.fixture.status.elapsed ?? 0, score: scoreOf(item.goals) ?? [0, 0] };
  }
  if (FINISHED.has(code)) {
    // Hunch settles on 90 minutes, so the score is full time, not after extra time.
    const score = scoreOf(item.score.fulltime) ?? scoreOf(item.goals);
    if (!score) return null;
    return { kind: 'finished', score, halfTime: scoreOf(item.score.halftime) ?? [0, 0] };
  }
  return null;
};

export const toTeam = (team: ApiTeamRef): Team => ({
  name: team.name,
  colour: teamColour(team.id, team.name),
  logoUrl: team.logo,
});

export type ExpectedGoals = { readonly home: number; readonly away: number };

/** League-average-ish rates for when there's no table to work them out from. */
export const DEFAULT_RATES: ExpectedGoals = { home: 1.4, away: 1.1 };

/** Null when the competition isn't one Hunch offers or the match won't be played. */
export const toFixture = (item: ApiFixtureItem, rates: ExpectedGoals = DEFAULT_RATES): Fixture | null => {
  const league = hunchLeagueOf(item.league.id);
  const status = toFixtureStatus(item);
  if (!league || !status) return null;
  return {
    id: toHunchFixtureId(item.fixture.id),
    league: league.name,
    kickoffAt: item.fixture.date,
    home: toTeam(item.teams.home),
    away: toTeam(item.teams.away),
    homeRate: rates.home,
    awayRate: rates.away,
    isCup: league.isCup,
    status,
  };
};
