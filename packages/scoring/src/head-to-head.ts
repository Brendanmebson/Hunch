/** One week's totals, listed in the order players are paired off: first against second, and so on. */
export type HeadToHeadWeek = {
  /** Monday the week started, YYYY-MM-DD. */
  readonly weekStart: string;
  readonly players: readonly { readonly playerName: string; readonly total: number }[];
};

export type HeadToHeadRecord = {
  readonly playerName: string;
  readonly rank: number;
  readonly played: number;
  readonly won: number;
  readonly drawn: number;
  readonly lost: number;
  readonly points: number;
};

export const HEAD_TO_HEAD_POINTS = { win: 3, draw: 1 } as const;

type Meeting = {
  readonly weekStart: string;
  readonly opponent: string | null;
  readonly yourTotal: number;
  readonly theirTotal: number;
};

/** Odd places play the one after them, even places the one before. A last player without one has a bye. */
const opponentAt = (week: HeadToHeadWeek, index: number) => week.players[index % 2 ? index - 1 : index + 1];

const meetingFor = (week: HeadToHeadWeek, playerName: string): Meeting | null => {
  const index = week.players.findIndex((player) => player.playerName === playerName);
  if (index < 0) return null;
  const opponent = opponentAt(week, index);
  return {
    weekStart: week.weekStart,
    opponent: opponent?.playerName ?? null,
    yourTotal: week.players[index]?.total ?? 0,
    theirTotal: opponent?.total ?? 0,
  };
};

/** Wins, draws and losses over finished weeks, for everyone who is playing now or has played. */
const standings = (current: HeadToHeadWeek, finished: readonly HeadToHeadWeek[]): HeadToHeadRecord[] => {
  const records = new Map<string, { won: number; drawn: number; lost: number; scored: number }>();
  const recordOf = (playerName: string) => {
    const record = records.get(playerName) ?? { won: 0, drawn: 0, lost: 0, scored: 0 };
    records.set(playerName, record);
    return record;
  };
  for (const { playerName } of current.players) recordOf(playerName);
  for (const week of finished) {
    week.players.forEach((player, index) => {
      const opponent = opponentAt(week, index);
      if (!opponent) return;
      const record = recordOf(player.playerName);
      record.scored += player.total;
      if (player.total > opponent.total) record.won += 1;
      else if (player.total < opponent.total) record.lost += 1;
      else record.drawn += 1;
    });
  }
  return [...records]
    .map(([playerName, record]) => ({
      playerName,
      ...record,
      played: record.won + record.drawn + record.lost,
      points: record.won * HEAD_TO_HEAD_POINTS.win + record.drawn * HEAD_TO_HEAD_POINTS.draw,
    }))
    .toSorted(
      (a, b) =>
        b.points - a.points ||
        b.won - a.won ||
        b.scored - a.scored ||
        a.playerName.localeCompare(b.playerName),
    )
    .map(({ scored: _scored, ...record }, index) => ({ ...record, rank: index + 1 }));
};

/**
 * A group's head-to-head: your match this week, your earlier ones, and the table. `weeks` runs newest
 * first, starting with the week in progress, which doesn't count in the table until it ends.
 */
export const buildHeadToHead = (weeks: readonly [HeadToHeadWeek, ...HeadToHeadWeek[]], you: string) => {
  const [current, ...finished] = weeks;
  return {
    thisWeek: meetingFor(current, you) ?? {
      weekStart: current.weekStart,
      opponent: null,
      yourTotal: 0,
      theirTotal: 0,
    },
    history: finished.flatMap((week) => meetingFor(week, you) ?? []),
    table: standings(current, finished),
  };
};
