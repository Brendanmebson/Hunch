import { QUESTIONS, type Question } from './questions';

export const QUIZ_LENGTH = 10;

export type DailyQuestion = {
  readonly question: string;
  readonly options: readonly string[];
  readonly answer: string;
};

const dayNumber = (date: string): number => Math.floor(Date.parse(`${date}T00:00:00Z`) / 86_400_000);

/**
 * The same ten questions, in the same order, for everyone on a date (YYYY-MM-DD), so scores compare.
 * The bank is walked ten at a time, so nothing repeats until it has all been asked.
 */
export const quizFor = (date: string, bank: readonly Question[] = QUESTIONS): DailyQuestion[] => {
  const day = dayNumber(date);
  return Array.from({ length: Math.min(QUIZ_LENGTH, bank.length) }, (_, index) => {
    const entry = bank[(day * QUIZ_LENGTH + index) % bank.length] as Question;
    const answer = entry.options[0];
    // Rotate by day and position, so the right answer isn't always first.
    const shift = (day + index * 3) % entry.options.length;
    return {
      question: entry.question,
      options: [...entry.options.slice(shift), ...entry.options.slice(0, shift)],
      answer,
    };
  });
};

const shuffled = <T>(items: readonly T[], random: () => number): T[] => {
  const copy = [...items];
  for (let index = copy.length - 1; index > 0; index--) {
    const swap = Math.floor(random() * (index + 1));
    [copy[index], copy[swap]] = [copy[swap] as T, copy[index] as T];
  }
  return copy;
};

/** The whole bank in a random order, each with its options mixed: one pass of an endless run. */
export const endlessPass = (random: () => number, bank: readonly Question[] = QUESTIONS): DailyQuestion[] =>
  shuffled(bank, random).map((entry) => ({
    question: entry.question,
    options: shuffled(entry.options, random),
    answer: entry.options[0],
  }));
