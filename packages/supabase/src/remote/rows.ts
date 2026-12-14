import type { ChatMessageBody, Fixture, FixtureStatus, Outcome, Squads } from '@hunch/types';

/**
 * Row shapes as the database returns them, checked at the boundary before the app
 * uses them. Anything that doesn't match is dropped rather than trusted.
 */
export type TeamRow = { readonly name: string; readonly colour: string };

export type FixtureRow = {
  readonly id: string;
  readonly league: string;
  readonly kickoff_at: string;
  readonly lock_at: string | null;
  readonly home_rate: number | string;
  readonly away_rate: number | string;
  readonly is_cup: boolean;
  readonly status: string;
  readonly minute: number | null;
  readonly home_score: number | null;
  readonly away_score: number | null;
  readonly ht_home: number | null;
  readonly ht_away: number | null;
  readonly home: TeamRow | null;
  readonly away: TeamRow | null;
};

export const FIXTURE_SELECT =
  'id, league, kickoff_at, lock_at, home_rate, away_rate, is_cup, status, minute, home_score, away_score, ht_home, ht_away, home:teams!fixtures_home_team_id_fkey(name, colour), away:teams!fixtures_away_team_id_fkey(name, colour)';

const statusOf = (row: FixtureRow): FixtureStatus | null => {
  const score =
    row.home_score !== null && row.away_score !== null ? ([row.home_score, row.away_score] as const) : null;
  if (row.status === 'scheduled') return { kind: 'scheduled' };
  if (row.status === 'live' && score) return { kind: 'live', minute: row.minute ?? 0, score };
  if (row.status === 'finished' && score) {
    return { kind: 'finished', score, halfTime: [row.ht_home ?? 0, row.ht_away ?? 0] };
  }
  return null;
};

export const toFixture = (row: FixtureRow, squads?: Squads): Fixture | null => {
  const status = statusOf(row);
  if (!row.home || !row.away || !status) return null;
  return {
    id: row.id,
    league: row.league,
    kickoffAt: row.kickoff_at,
    ...(row.lock_at ? { lockAt: row.lock_at } : {}),
    home: row.home,
    away: row.away,
    homeRate: Number(row.home_rate),
    awayRate: Number(row.away_rate),
    isCup: row.is_cup,
    status,
    ...(squads ? { squads } : {}),
  };
};

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null;

/** A stored full-time record. Only the goals by half are required; the rest is optional detail. */
export const isOutcome = (value: unknown): value is Outcome =>
  isRecord(value) && ['h1', 'a1', 'h2', 'a2'].every((key) => typeof value[key] === 'number');

export const isMessageBody = (value: unknown): value is ChatMessageBody => {
  if (!isRecord(value)) return false;
  switch (value.kind) {
    case 'text':
      return typeof value.text === 'string';
    case 'sticker':
      return typeof value.sticker === 'string';
    case 'gift':
      return typeof value.gift === 'string' && typeof value.recipient === 'string';
    case 'slip':
      return Array.isArray(value.lines) && value.lines.every((line) => typeof line === 'string');
    case 'deleted':
      return true;
    default:
      return false;
  }
};
