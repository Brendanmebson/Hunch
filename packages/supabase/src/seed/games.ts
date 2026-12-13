import { hashString, seededRandom } from '@hunch/markets';
import {
  buildGameBoard,
  GAME_RULES,
  weekStartOf,
  type GameBoard,
  type GameId,
  type GamePlay,
} from '@hunch/scoring';
import type { Group } from '@hunch/types';
import { YOU, type GameRange } from '../data-source';
import type { SeedPlayerState } from './state';

const DAY_MS = 24 * 60 * 60 * 1000;
/** Days of sample history, and how many members of a big group get any. */
const SAMPLE_DAYS = 14;
const SAMPLE_PLAYERS = 40;
/** The share of days a sample member plays a given game. */
const PLAY_SHARE = 0.3;

/** A believable score: up to the game's maximum, or a few dozen for the endless ones. */
const sampleScore = (game: GameId, roll: number): number => {
  const { max } = GAME_RULES[game];
  return 1 + Math.floor(max > 10 ? roll * roll * 30 : roll * max);
};

/** Other members' scores, made up but the same every time they're asked for. */
const samplePlays = (group: Group, game: GameId, today: string): GamePlay[] => {
  const dates = Array.from({ length: SAMPLE_DAYS }, (_, back) =>
    new Date(Date.parse(`${today}T00:00:00Z`) - back * DAY_MS).toISOString().slice(0, 10),
  );
  return [...new Set(group.memberNames)].slice(0, SAMPLE_PLAYERS).flatMap((playerName) =>
    dates.flatMap((date): GamePlay[] => {
      const random = seededRandom(hashString(`${group.id}|${game}|${date}|${playerName}`));
      return random() < PLAY_SHARE ? [{ playerName, date, score: sampleScore(game, random()) }] : [];
    }),
  );
};

export const seedGameBoard = (input: {
  readonly group: Group;
  readonly game: GameId;
  readonly range: GameRange;
  readonly today: string;
  readonly gamePlays: SeedPlayerState['gamePlays'];
}): GameBoard => {
  const { group, game, range, today, gamePlays } = input;
  const mine = Object.entries(gamePlays).flatMap(([key, score]): GamePlay[] => {
    const [date = '', played = ''] = key.split('|');
    return played === game ? [{ playerName: YOU, date, score }] : [];
  });
  return buildGameBoard(
    [...samplePlays(group, game, today), ...mine],
    range === 'week' ? weekStartOf(today) : null,
    YOU,
  );
};
