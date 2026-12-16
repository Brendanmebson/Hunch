import { dailyPick } from './daily';

export const WORD_LENGTH = 5;
export const WORD_TRIES = 6;

/** Five letter football words, so the answer is always on theme. */
export const WORDS: readonly string[] = [
  'GOALS', 'PITCH', 'CROSS', 'SHOOT', 'SAVES', 'DERBY', 'FOULS', 'CARDS', 'FIELD', 'MATCH', 'SCORE',
  'PRESS', 'BOOTS', 'TEAMS', 'SHIRT', 'WINGS', 'BENCH', 'FINAL', 'CHEER', 'STRIP', 'MEDAL', 'SQUAD',
  'COACH', 'TOUCH', 'SPACE', 'DRIVE', 'CHIPS', 'CLEAN', 'FLAGS', 'POSTS', 'LOANS', 'TRIAL', 'ULTRA',
  'AGENT', 'SHOTS', 'FIRST', 'GLORY', 'CHANT', 'SCARF', 'BADGE', 'CLASH', 'TITLE', 'TRAIN', 'SKILL',
  'STAND', 'EXTRA', 'HEELS', 'BLOCK', 'CHASE', 'ROUND',
];

export type Letter = 'hit' | 'near' | 'miss';

/** Green for the right letter in the right place, yellow for a letter elsewhere, counted once each. */
export const gradeWord = (guess: string, answer: string): Letter[] => {
  const result: Letter[] = Array.from({ length: guess.length }, () => 'miss');
  const spare = new Map<string, number>();
  for (const [index, letter] of [...answer].entries()) {
    if (guess[index] === letter) result[index] = 'hit';
    else spare.set(letter, (spare.get(letter) ?? 0) + 1);
  }
  for (const [index, letter] of [...guess].entries()) {
    const left = spare.get(letter) ?? 0;
    if (result[index] === 'hit' || left === 0) continue;
    result[index] = 'near';
    spare.set(letter, left - 1);
  }
  return result;
};

export const wordFor = (date: string): string => dailyPick(WORDS, date, 5);

/** Solved on try 1 scores 6, on try 6 scores 1, not solved scores 0. */
export const wordScore = (tries: number, isSolved: boolean): number => (isSolved ? WORD_TRIES + 1 - tries : 0);
