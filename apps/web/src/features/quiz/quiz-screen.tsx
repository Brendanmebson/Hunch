'use client';

import { MessageCircle } from 'lucide-react';
import { useEffect, useState } from 'react';
import { PageHeader } from '@/components/page-header';
import { Button } from '@/components/ui/button';
import { whatsAppShareUrl } from '@/features/groups/invite';
import { useFinishGame } from '@/features/games/use-finish-game';
import { GameBoardPanel } from '@/features/games/game-board';
import { resultLink } from '@/features/share/share-links';
import { cn } from '@/lib/cn';
import { quizFor, type DailyQuestion } from './daily-quiz';

const STORE_KEY = 'hunch-quiz';

/** Today's date in Lagos, the app's clock. */
const lagosDate = (): string =>
  new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Lagos' }).format(new Date());

const readPicks = (date: string): string[] => {
  try {
    const stored: unknown = JSON.parse(window.localStorage.getItem(STORE_KEY) ?? 'null');
    if (typeof stored !== 'object' || stored === null || !('date' in stored) || !('picks' in stored))
      return [];
    if (stored.date !== date || !Array.isArray(stored.picks)) return [];
    return stored.picks.filter((pick): pick is string => typeof pick === 'string');
  } catch {
    return [];
  }
};

const QuestionCard = ({
  item,
  number,
  picked,
  onPick,
}: {
  readonly item: DailyQuestion;
  readonly number: number;
  readonly picked: string | undefined;
  readonly onPick: (option: string) => void;
}) => (
  <fieldset className="rounded-xl border border-line bg-surface p-4">
    <legend className="sr-only">Question {number}</legend>
    <p className="font-semibold">
      {number}. {item.question}
    </p>
    <div className="mt-3 grid gap-2 sm:grid-cols-2">
      {item.options.map((option) => {
        const isRight = picked !== undefined && option === item.answer;
        const isWrong = picked === option && option !== item.answer;
        return (
          <button
            key={option}
            type="button"
            disabled={picked !== undefined}
            onClick={() => onPick(option)}
            className={cn(
              'min-h-11 rounded-lg border border-line px-3 py-2 text-left text-small font-medium enabled:hover:border-pick',
              isRight && 'border-pick bg-pick text-pick-ink',
              isWrong && 'border-danger text-danger',
            )}
          >
            {option}
            {isRight ? ' ✓' : isWrong ? ' ✗' : ''}
          </button>
        );
      })}
    </div>
  </fieldset>
);

/** Five football questions a day, the same for everyone: something to argue about when nothing is on. */
export const QuizScreen = () => {
  // Read after mounting: the date and the saved answers belong to this browser.
  const [state, setState] = useState<{ date: string; picks: string[] } | null>(null);
  const finish = useFinishGame('quiz');
  useEffect(() => {
    const date = lagosDate();
    setState({ date, picks: readPicks(date) });
  }, []);

  if (!state) return <div className="mx-auto mt-8 h-96 max-w-[640px] animate-pulse rounded-xl bg-surface" />;
  const quiz = quizFor(state.date);
  const score = quiz.filter((item, index) => state.picks[index] === item.answer).length;
  const isDone = state.picks.length >= quiz.length;

  const pick = (option: string) => {
    const picks = [...state.picks, option];
    setState({ date: state.date, picks });
    if (picks.length === quiz.length)
      finish(quiz.filter((item, index) => picks[index] === item.answer).length);
    try {
      window.localStorage.setItem(STORE_KEY, JSON.stringify({ date: state.date, picks }));
    } catch {
      // Private browsing: the quiz still works, it just isn't remembered.
    }
  };

  const share = () => {
    const card = {
      headline: `I got ${score} of ${quiz.length}`,
      sub: 'Today’s Hunch football quiz',
      badge: 'Daily quiz',
    };
    const text = `I got ${score}/${quiz.length} on today’s Hunch football quiz. Beat that: ${resultLink(window.location.origin, card)}`;
    window.open(whatsAppShareUrl(text), '_blank', 'noopener');
  };

  return (
    <section className="mx-auto max-w-[640px] px-4 pt-8 pb-24 sm:px-6">
      <PageHeader title="Daily quiz">Five questions, the same for everyone. New ones tomorrow.</PageHeader>
      <div className="grid gap-3">
        {quiz.slice(0, state.picks.length + 1).map((item, index) => (
          <QuestionCard
            key={item.question}
            item={item}
            number={index + 1}
            picked={state.picks[index]}
            onPick={pick}
          />
        ))}
      </div>
      {isDone ? (
        <div
          role="status"
          className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-pitch p-4 text-chalk"
        >
          <p className="font-display text-heading font-bold">
            You got {score} of {quiz.length}
          </p>
          <Button size="sm" className="bg-referee text-referee-ink hover:bg-referee/90" onClick={share}>
            <MessageCircle aria-hidden="true" />
            Challenge the group
          </Button>
        </div>
      ) : null}
      <GameBoardPanel game="quiz" />
    </section>
  );
};
