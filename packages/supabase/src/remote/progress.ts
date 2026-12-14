import { marketMapFor, optionLabel } from '@hunch/markets';
import {
  buildHeadToHead,
  divisionName,
  isDivisionTier,
  type CalledIt,
  type DivisionZone,
  type HeadToHeadWeek,
} from '@hunch/scoring';
import type { Fixture } from '@hunch/types';
import {
  YOU,
  type DivisionStanding,
  type GroupHeadToHead,
  type HeadToHeadMeeting,
  type PlayerProgress,
  type PlayerRun,
} from '../data-source';

/** What hunch.my_progress() returns, checked before use. */

type Json = Record<string, unknown>;

const isRecord = (value: unknown): value is Json => typeof value === 'object' && value !== null;
const isCount = (value: unknown): value is number => typeof value === 'number' && Number.isInteger(value);
const isZone = (value: unknown): value is DivisionZone =>
  value === 'promotion' || value === 'safe' || value === 'relegation';

const toStanding = (row: unknown): DivisionStanding | null => {
  if (!isRecord(row)) return null;
  const { player_name, is_you, rank, points, right, called_it, total, zone } = row;
  if (
    typeof player_name !== 'string' ||
    !isCount(rank) ||
    !isCount(points) ||
    !isCount(right) ||
    !isCount(called_it) ||
    !isCount(total) ||
    !isZone(zone)
  )
    return null;
  return {
    playerName: is_you === true ? YOU : player_name,
    rank,
    points,
    right,
    calledIt: called_it,
    total,
    zone,
  };
};

type CalledItRow = { fixtureId: string; marketKey: string; optionKey: string; share: number };

const toCalledItRow = (row: unknown): CalledItRow | null => {
  if (!isRecord(row)) return null;
  const { fixture_id, market_key, option_key, share } = row;
  if (typeof fixture_id !== 'string' || typeof market_key !== 'string' || typeof option_key !== 'string')
    return null;
  return {
    fixtureId: fixture_id,
    marketKey: market_key,
    optionKey: option_key,
    share: typeof share === 'number' ? share : 0,
  };
};

/** "Both teams to score: No", from the fixture's markets; the raw keys if the fixture is gone. */
const pickTextFor = (row: CalledItRow, fixture: Fixture | null): string => {
  const market = fixture ? marketMapFor(fixture).get(row.marketKey) : undefined;
  return market
    ? `${market.name}: ${optionLabel(market, row.optionKey)}`
    : `${row.marketKey}: ${row.optionKey}`;
};

/** One head-to-head from my_progress: the opponent, if any, and both weekly totals. */
const toMeeting = (value: unknown, weekStart: string): HeadToHeadMeeting => {
  const meeting = isRecord(value) ? value : {};
  return {
    weekStart,
    opponent: typeof meeting.opponent === 'string' ? meeting.opponent : null,
    yourTotal: isCount(meeting.your_total) ? meeting.your_total : 0,
    theirTotal: isCount(meeting.their_total) ? meeting.their_total : 0,
  };
};

export const toPlayerProgress = async (
  value: unknown,
  getFixture: (fixtureId: string) => Promise<Fixture | null>,
): Promise<PlayerProgress> => {
  if (
    !isRecord(value) ||
    !isRecord(value.streak) ||
    !Array.isArray(value.rows) ||
    !Array.isArray(value.called_it)
  )
    throw new Error('progress_unreadable');
  const { tier, week_start, ends_at, streak } = value;
  if (
    !isCount(tier) ||
    !isDivisionTier(tier) ||
    typeof week_start !== 'string' ||
    typeof ends_at !== 'string'
  )
    throw new Error('progress_unreadable');

  const rows = value.rows.flatMap((row) => toStanding(row) ?? []);
  const calledItRows = value.called_it.flatMap((row) => toCalledItRow(row) ?? []);
  const fixtures = new Map(
    await Promise.all(
      [...new Set(calledItRows.map((row) => row.fixtureId))].map(
        async (fixtureId) => [fixtureId, await getFixture(fixtureId)] as const,
      ),
    ),
  );
  const calledIt = calledItRows.map((row): CalledIt => ({
    fixtureId: row.fixtureId,
    marketKey: row.marketKey,
    pickText: pickTextFor(row, fixtures.get(row.fixtureId) ?? null),
    share: row.share,
  }));

  return {
    headToHead: toMeeting(value.head_to_head, week_start),
    headToHeadHistory: (Array.isArray(value.head_to_head_history) ? value.head_to_head_history : []).flatMap(
      (meeting): HeadToHeadMeeting[] =>
        isRecord(meeting) && typeof meeting.week_start === 'string'
          ? [toMeeting(meeting, meeting.week_start)]
          : [],
    ),
    division: { tier, name: divisionName(tier), weekStart: week_start, endsAt: ends_at, rows },
    streak: {
      current: isCount(streak.current) ? streak.current : 0,
      best: isCount(streak.best) ? streak.best : 0,
    },
    calledIt,
  };
};

/** What hunch.group_runs() returns, with the caller shown as "You". */
export const toPlayerRuns = (rows: unknown): readonly PlayerRun[] =>
  (Array.isArray(rows) ? rows : []).flatMap((row): PlayerRun[] => {
    if (!isRecord(row) || typeof row.player_name !== 'string' || !isCount(row.run)) return [];
    return [{ playerName: row.is_you === true ? YOU : row.player_name, run: row.run }];
  });

/** What hunch.group_head_to_head() returns: weeks newest first, players in pairing order. */
export const toGroupHeadToHead = (value: unknown): GroupHeadToHead => {
  const rows: readonly unknown[] = Array.isArray(value) ? value : [];
  const [current, ...finished] = rows.map((week): HeadToHeadWeek => {
    if (!isRecord(week) || typeof week.week_start !== 'string' || !Array.isArray(week.players))
      throw new Error('group_head_to_head returned an unexpected week');
    return {
      weekStart: week.week_start,
      players: week.players.map((player: unknown) => {
        if (!isRecord(player) || typeof player.player_name !== 'string')
          throw new Error('group_head_to_head returned an unexpected player');
        return {
          playerName: player.is_you === true ? YOU : player.player_name,
          total: Number(player.total) || 0,
        };
      }),
    };
  });
  if (!current) throw new Error('group_head_to_head returned no weeks');
  return buildHeadToHead([current, ...finished], YOU);
};
