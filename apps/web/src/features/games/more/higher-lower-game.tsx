'use client';

import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/cn';
import { Lives, ModeSwitch, useLives } from '../endless';
import { GameOver } from '../game-over';
import { useGameStore } from '../game-store';
import { GameShell } from '../game-shell';
import { buzz, sounds } from '../sound';
import { useFinishGame } from '../use-finish-game';
import { useLater } from '../use-later';
import { lineAnswer, nextRound, questionOf, roughly, winnerOf, type Round } from './compare-logic';
import { HintButton } from './hint-button';
import { GameLoading } from './loading';

const REVEAL_MS = 1200;

const format = (value: number, unit: string): string =>
  `${value > 10_000 ? value.toLocaleString('en-GB') : value}${unit ? ` ${unit}` : ''}`;

/** What was tapped: a side of a pair, or yes or no. */
type Choice = 'a' | 'b' | 'yes' | 'no';

const isRight = (round: Round, choice: Choice): boolean =>
  round.kind === 'pair'
    ? (choice === 'a' ? round.a : round.b) === winnerOf(round)
    : (choice === 'yes') === lineAnswer(round);

/** A random football question after another. Get it right to keep the streak. */
export const HigherLowerGame = () => {
  const [round, setRound] = useState<Round | null>(null);
  const [streak, setStreak] = useState(0);
  const [picked, setPicked] = useState<Choice | null>(null);
  const [hint, setHint] = useState<string | null>(null);
  const [isOver, setOver] = useState(false);
  const [isEndless, setEndless] = useState(false);
  const lives = useLives();
  const finish = useFinishGame('higher-lower');
  const later = useLater();

  useEffect(() => setRound(nextRound(Math.random)), []);

  const choose = (choice: Choice) => {
    if (!round || picked) return;
    setPicked(choice);
    if (isRight(round, choice)) {
      sounds.cheer();
      buzz(30);
      later(REVEAL_MS, () => {
        setStreak((count) => count + 1);
        setRound(nextRound(Math.random));
        setPicked(null);
        setHint(null);
      });
      return;
    }
    sounds.groan();
    buzz(80);
    // Endless: a wrong answer costs a life, and the run goes on until there are none.
    if (isEndless && !lives.isLast) {
      lives.lose();
      later(REVEAL_MS, () => {
        setRound(nextRound(Math.random));
        setPicked(null);
        setHint(null);
      });
      return;
    }
    if (isEndless) {
      lives.lose();
      useGameStore.getState().recordEndlessRun('higher-lower', streak);
    }
    later(REVEAL_MS, () => {
      setOver(true);
      if (!isEndless) finish(streak);
    });
  };

  const replay = () => {
    setStreak(0);
    lives.reset();
    setOver(false);
    setPicked(null);
    setHint(null);
    setRound(nextRound(Math.random));
  };

  const showHint = () => {
    if (!round) return;
    setHint(
      round.kind === 'pair'
        ? `${round.a.name}: about ${format(roughly(round.a.value), round.duel.unit)}`
        : `${round.subject.name}: about ${format(roughly(round.subject.value), round.duel.unit)}`,
    );
  };

  return (
    <GameShell
      game="higher-lower"
      title="Higher or lower"
      note="Random football questions. Keep the streak going."
      steps={[
        'A question comes up: pick one of two, or say yes or no.',
        'Every right answer adds one to your streak. The first wrong one ends it, or in Endless mode costs a life of three.',
        'Stuck? A hint costs coins and shows roughly what one of the numbers is.',
      ]}
    >
      <ModeSwitch
        game="higher-lower"
        isEndless={isEndless}
        isLocked={picked !== null || streak > 0 || lives.left < 3}
        onChange={setEndless}
        endlessNote="Three lives: a wrong answer costs one."
      />
      {!round ? (
        <GameLoading />
      ) : (
        <div className="grid gap-3">
          {isEndless ? <Lives left={lives.left} /> : null}
          <p className="flex items-start justify-between gap-3">
            <span className="font-display text-heading font-bold">{questionOf(round)}</span>
            <span className="shrink-0 rounded-full bg-pick px-3 py-1 text-small font-bold text-pick-ink tabular-nums">
              Streak {streak}
            </span>
          </p>
          {round.kind === 'pair' ? (
            <div className="grid gap-3 sm:grid-cols-2">
              {(['a', 'b'] as const).map((side) => {
                const contender = round[side];
                const isShown = picked !== null;
                const isWinner = isShown && winnerOf(round) === contender;
                return (
                  <button
                    key={contender.name}
                    type="button"
                    disabled={isShown || isOver}
                    onClick={() => choose(side)}
                    className={cn(
                      'grid min-h-32 place-items-center rounded-xl border-2 border-line bg-surface p-4 text-center enabled:hover:border-pick',
                      isWinner && 'border-win bg-win/15',
                      picked === side && !isWinner && 'border-danger bg-danger/10',
                    )}
                  >
                    <span className="font-display text-heading font-bold">{contender.name}</span>
                    {isShown ? (
                      <span className="text-title font-semibold tabular-nums">
                        {format(contender.value, round.duel.unit)}
                      </span>
                    ) : (
                      <span className="text-small text-mute">Tap to pick</span>
                    )}
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="grid gap-3">
              <div className="grid min-h-24 place-items-center rounded-xl border-2 border-line bg-surface p-4 text-center">
                <span className="font-display text-heading font-bold">{round.subject.name}</span>
                {picked ? (
                  <span
                    role="status"
                    className={cn(
                      'text-title font-semibold tabular-nums',
                      isRight(round, picked) ? 'text-win' : 'text-danger',
                    )}
                  >
                    {format(round.subject.value, round.duel.unit)}
                  </span>
                ) : null}
              </div>
              <div className="grid grid-cols-2 gap-3">
                {(['yes', 'no'] as const).map((answer) => (
                  <Button
                    key={answer}
                    size="lg"
                    disabled={picked !== null || isOver}
                    className={cn(
                      picked !== null && (answer === 'yes') === lineAnswer(round) && 'bg-win text-white',
                      picked === answer && !isRight(round, answer) && 'bg-danger text-white',
                    )}
                    onClick={() => choose(answer)}
                  >
                    {answer === 'yes' ? 'Yes' : 'No'}
                  </Button>
                ))}
              </div>
            </div>
          )}
          {hint ? (
            <p role="status" className="rounded-xl bg-referee/20 px-3 py-2 text-small font-semibold">
              Hint: {hint}
            </p>
          ) : picked === null && !isOver ? (
            <HintButton game="higher-lower" onBought={showHint} />
          ) : null}
          {isOver ? (
            <GameOver
              headline={
                isEndless
                  ? `I got ${streak} right on endless higher or lower`
                  : `I got ${streak} in a row on higher or lower`
              }
              game="higher or lower"
              gameId="higher-lower"
              score={streak}
              onReplay={replay}
            />
          ) : null}
        </div>
      )}
    </GameShell>
  );
};
