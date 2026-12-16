import { describe, expect, it } from 'vitest';
import { endlessPass, QUIZ_LENGTH, quizFor } from './daily-quiz';
import { QUESTIONS } from './questions';

describe('daily quiz', () => {
  it('gives everyone the same ten questions on a date, each with its answer among the options', () => {
    const quiz = quizFor('2026-12-13');
    expect(quiz).toEqual(quizFor('2026-12-13'));
    expect(quiz).toHaveLength(QUIZ_LENGTH);
    for (const item of quiz) expect(item.options).toContain(item.answer);
  });

  it('asks the whole bank before repeating', () => {
    const days = Math.floor(QUESTIONS.length / QUIZ_LENGTH);
    const asked = Array.from({ length: days }, (_, offset) =>
      quizFor(new Date(Date.UTC(2026, 11, 13 + offset)).toISOString().slice(0, 10)),
    ).flat();
    expect(new Set(asked.map((item) => item.question)).size).toBe(asked.length);
  });

  it('has no duplicate questions or options', () => {
    expect(new Set(QUESTIONS.map((entry) => entry.question)).size).toBe(QUESTIONS.length);
    for (const entry of QUESTIONS) expect(new Set(entry.options).size).toBe(4);
  });

  it('runs through the whole bank once per endless pass, answers intact', () => {
    const pass = endlessPass(Math.random);
    expect(pass).toHaveLength(QUESTIONS.length);
    expect(new Set(pass.map((item) => item.question)).size).toBe(QUESTIONS.length);
    for (const item of pass) expect(item.options).toContain(item.answer);
  });
});
