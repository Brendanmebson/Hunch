import type { RandomSource } from '@hunch/markets';
import { PLAYERS, surnameOf, type Footballer } from './players';

export const SCRAMBLE_ROUNDS = 5;

/** Letters only, lower case, accents flattened, so "Ødegaard" can be typed "odegaard". */
export const normalise = (text: string): string =>
  text
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/ø/gi, 'o')
    .replace(/ı/g, 'i')
    .toLowerCase()
    .replace(/[^a-z]/g, '');

const SURNAME_COUNTS = PLAYERS.reduce(
  (counts, player) => counts.set(normalise(surnameOf(player)), (counts.get(normalise(surnameOf(player))) ?? 0) + 1),
  new Map<string, number>(),
);

/** Players whose surname is long enough to be fun and belongs to nobody else on the list. */
const CANDIDATES = PLAYERS.filter(
  (player) => normalise(surnameOf(player)).length >= 5 && SURNAME_COUNTS.get(normalise(surnameOf(player))) === 1,
);

export type Scramble = { readonly player: Footballer; readonly letters: string };

const jumble = (word: string, random: RandomSource): string => {
  const letters = [...word];
  for (let attempt = 0; attempt < 10; attempt++) {
    for (let index = letters.length - 1; index > 0; index--) {
      const swap = Math.floor(random() * (index + 1));
      [letters[index], letters[swap]] = [letters[swap] as string, letters[index] as string];
    }
    if (letters.join('') !== word) break;
  }
  return letters.join('');
};

export const buildScrambles = (random: RandomSource, count: number = SCRAMBLE_ROUNDS): Scramble[] => {
  const pool = [...CANDIDATES];
  return Array.from({ length: Math.min(count, pool.length) }, () => {
    const [player] = pool.splice(Math.floor(random() * pool.length), 1) as [Footballer];
    return { player, letters: jumble(normalise(surnameOf(player)).toUpperCase(), random) };
  });
};

export const isCorrectName = (answer: string, player: Footballer): boolean => {
  const typed = normalise(answer);
  return typed.length > 0 && (typed === normalise(surnameOf(player)) || typed === normalise(player.name));
};
