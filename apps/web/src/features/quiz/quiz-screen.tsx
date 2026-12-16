'use client';

import { MessageCircle } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Lives, ModeSwitch, useLives } from '@/features/games/endless';
import { useGameStore } from '@/features/games/game-store';
import { whatsAppShareUrl } from '@/features/groups/invite';
import { useFinishGame } from '@/features/games/use-finish-game';
import { GameLayout } from '@/features/games/game-layout';
import { resultLink } from '@/features/share/share-links';
import { cn } from '@/lib/cn';
import { endlessPass, quizFor, type DailyQuestion } from './daily-quiz';

// v2: the quiz went from five questions to ten, so older saved answers no longer line up.
const STORE_KEY = 'hunch-quiz-v2';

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

/** Endless: random questions until the third wrong answer. Nothing is saved or paid out. */
const EndlessQuiz = ({ onRunning }: { readonly onRunning: (isRunning: boolean) => void }) => {
  const [queue, setQueue] = useState<DailyQuestion[]>([]);
  const [asked, setAsked] = useState(0);
  const [picked, setPicked] = useState<string | undefined>();
  const [score, setScore] = useState(0);
  const lives = useLives();
  const best = useGameStore((state) => state.endlessBest.quiz ?? 0);
  useEffect(() => setQueue(endlessPass(Math.random)), []);

  const item = queue[asked % Math.max(queue.length, 1)];
  const isOver = lives.isOut;
  useEffect(() => onRunning(asked > 0 || picked !== undefined), [asked, picked, onRunning]);

  const pick = (option: string) => {
    if (!item || picked !== undefined || isOver) return;
    setPicked(option);
    if (option === item.answer) setScore((count) => count + 1);
    else {
      lives.lose();
      if (lives.isLast) useGameStore.getState().recordEndlessRun('quiz', score);
    }
  };

  const next = () => {
    const nextAsked = asked + 1;
    // The whole bank has been asked: shuffle it and go round again.
    if (nextAsked % queue.length === 0) setQueue(endlessPass(Math.random));
    setAsked(nextAsked);
    setPicked(undefined);
  };

  const replay = () => {
    setQueue(endlessPass(Math.random));
    setAsked(0);
    setPicked(undefined);
    setScore(0);
    lives.reset();
  };

  const share = () => {
    const card = {
      headline: `I got ${score} in a row`,
      sub: 'Hunch football quiz, endless mode',
      badge: 'Endless quiz',
    };
    const text = `I got ${score} right before running out of lives on Hunch’s endless football quiz. Beat that: ${resultLink(window.location.origin, card)}`;
    window.open(whatsAppShareUrl(text), '_blank', 'noopener');
  };

  if (!item) return <div className="h-64 animate-pulse rounded-xl bg-surface" />;
  return (
    <div className="grid gap-3">
      <p className="flex items-center justify-between text-small font-semibold">
        <Lives left={lives.left} />
        <span className="tabular-nums">
          Right: {score} · Best: {Math.max(best, isOver ? score : 0)}
        </span>
      </p>
      <QuestionCard item={item} number={asked + 1} picked={picked} onPick={pick} />
      {picked !== undefined && !isOver ? (
        <Button size="lg" className="w-full" onClick={next}>
          Next question
        </Button>
      ) : null}
      {isOver && picked !== undefined ? (
        <div role="status" className="rounded-xl bg-pitch p-4 text-chalk">
          <p className="font-display text-heading font-bold">Out of lives. You got {score} right.</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <Button size="sm" className="bg-referee text-referee-ink hover:bg-referee/90" onClick={share}>
              <MessageCircle aria-hidden="true" />
              Challenge the group
            </Button>
            <Button size="sm" className="bg-white/10 text-chalk hover:bg-white/20" onClick={replay}>
              Play again
            </Button>
          </div>
        </div>
      ) : null}
    </div>
  );
};

const DailyQuiz = () => {
  // Read after mounting: the date and the saved answers belong to this browser.
  const [state, setState] = useState<{ date: string; picks: string[] } | null>(null);
  const finish = useFinishGame('quiz');
  useEffect(() => {
    const date = lagosDate();
    setState({ date, picks: readPicks(date) });
  }, []);

  if (!state)
    return (
      <div className="mx-auto mt-8 h-96 max-w-[640px] animate-pulse lg:max-w-[1272px] rounded-xl bg-surface" />
    );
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
    <>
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
    </>
  );
};

/** Ten football questions a day, the same for everyone, or an endless run on three lives. */
export const QuizScreen = () => {
  const [isEndless, setEndless] = useState(false);
  const [isRunning, setRunning] = useState(false);
  return (
    <GameLayout
      game="quiz"
      title="Daily quiz"
      note={
        isEndless
          ? 'Endless: keep answering until you lose three lives.'
          : 'Ten questions, the same for everyone. New ones tomorrow.'
      }
    >
      <ModeSwitch
        game="quiz"
        isEndless={isEndless}
        isLocked={isEndless && isRunning}
        onChange={setEndless}
        endlessNote="Three lives. Every wrong answer costs one."
      />
      {isEndless ? <EndlessQuiz onRunning={setRunning} /> : <DailyQuiz />}
    </GameLayout>
  );
};
