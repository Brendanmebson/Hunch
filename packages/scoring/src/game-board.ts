/**
 * Mini game leaderboards and history for a group. Bragging rights only: scores come
 * from the browser and can be faked, so nothing is paid or won from them.
 */
export type GamePlay = {
  readonly playerName: string;
  /** Lagos date, YYYY-MM-DD. */
  readonly date: string;
  /** The player's best score that day. */
  readonly score: number;
};

export type GameBoardRow = {
  readonly rank: number;
  readonly playerName: string;
  readonly best: number;
  /** Days played in the range. */
  readonly days: number;
};

export type GameBoard = {
  readonly rows: readonly GameBoardRow[];
  /** Newest first. */
  readonly history: readonly GamePlay[];
};

export const GAME_BOARD_SIZE = 10;
export const GAME_HISTORY_SIZE = 10;

/**
 * Ranks each player by their best score since a date (null for all time); more days
 * played breaks a tie. The top ten are shown, plus `alwaysShow` wherever they rank.
 */
export const buildGameBoard = (
  plays: readonly GamePlay[],
  since: string | null,
  alwaysShow: string,
): GameBoard => {
  const inRange = plays.filter((play) => since === null || play.date >= since);
  const totals = new Map<string, { best: number; days: number }>();
  for (const { playerName, score } of inRange) {
    const total = totals.get(playerName) ?? { best: 0, days: 0 };
    totals.set(playerName, { best: Math.max(total.best, score), days: total.days + 1 });
  }
  const ranked = [...totals]
    .map(([playerName, total]) => ({ playerName, ...total }))
    .toSorted((a, b) => b.best - a.best || b.days - a.days || a.playerName.localeCompare(b.playerName))
    .map((row, index) => ({ ...row, rank: index + 1 }));
  return {
    rows: ranked.filter((row) => row.rank <= GAME_BOARD_SIZE || row.playerName === alwaysShow),
    history: inRange
      .toSorted((a, b) => b.date.localeCompare(a.date) || b.score - a.score)
      .slice(0, GAME_HISTORY_SIZE),
  };
};
