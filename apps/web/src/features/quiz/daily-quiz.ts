import { QUESTIONS, type Question } from './questions';

export const QUIZ_LENGTH = 5;

export type DailyQuestion = {
  readonly question: string;
  readonly options: readonly string[];
  readonly answer: string;
};

const dayNumber = (date: string): number => Math.floor(Date.parse(`${date}T00:00:00Z`) / 86_400_000);

/**
 * The same five questions, in the same order, for everyone on a date (YYYY-MM-DD), so scores compare.
 * The bank is walked five at a time, so nothing repeats until it has all been asked.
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
