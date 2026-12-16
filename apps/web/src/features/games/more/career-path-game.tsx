'use client';

import { ArrowRight } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/cn';
import { Lives, ModeSwitch, useLives } from '../endless';
import { GameOver } from '../game-over';
import { useGameStore } from '../game-store';
import { GameControls, GameShell } from '../game-shell';
import { sounds } from '../sound';
import { useFinishGame } from '../use-finish-game';
import { buildCareerRounds, type CareerRound } from './career-logic';
import { ClubCrest } from './club-crest';
import { HintButton } from './hint-button';
import { GameLoading } from './loading';

/** Name the player from the clubs he played for, in order. */
export const CareerPathGame = () => {
  const [rounds, setRounds] = useState<CareerRound[] | null>(null);
  const [answers, setAnswers] = useState<readonly string[]>([]);
  /** The pick for this round, waiting for "Next". */
  const [picked, setPicked] = useState<string | null>(null);
  /** Wrong names dropped by a hint, for this player. */
  const [dropped, setDropped] = useState<readonly string[]>([]);
  const [isEndless, setEndless] = useState(false);
  const lives = useLives();
  const finish = useFinishGame('career-path');
  useEffect(() => setRounds(buildCareerRounds(Math.random)), []);

  const index = Math.min(answers.length, (rounds?.length ?? 1) - 1);
  const current = rounds?.[index];
  const score = rounds ? rounds.filter((round, at) => answers[at] === round.career.name).length : 0;
  // Endless ends once the last life is gone and the answer has been seen.
  const isOver = isEndless ? lives.isOut && picked === null : rounds !== null && answers.length >= rounds.length;

  const pick = (name: string) => {
    if (picked || !current) return;
    setPicked(name);
    if (name === current.career.name) sounds.cheer();
    else {
      sounds.groan();
      if (isEndless) {
        lives.lose();
        if (lives.isLast) useGameStore.getState().recordEndlessRun('career-path', score);
      }
    }
  };

  const next = () => {
    if (!rounds || !picked) return;
    const all = [...answers, picked];
    setAnswers(all);
    setPicked(null);
    setDropped([]);
    if (isEndless) {
      // Out of players? Deal another batch, so the run never stops until the lives do.
      if (all.length >= rounds.length) setRounds([...rounds, ...buildCareerRounds(Math.random, 8)]);
      return;
    }
    if (all.length === rounds.length) finish(rounds.filter((round, at) => all[at] === round.career.name).length);
  };

  const replay = () => {
    setRounds(buildCareerRounds(Math.random, isEndless ? 8 : undefined));
    setAnswers([]);
    setPicked(null);
    setDropped([]);
    lives.reset();
  };

  const changeMode = (endless: boolean) => {
    setEndless(endless);
    setRounds(buildCareerRounds(Math.random, endless ? 8 : undefined));
  };

  /** Takes two wrong names away, leaving the right one and one other. */
  const halve = () => {
    if (!current) return;
    setDropped(current.options.filter((option) => option !== current.career.name).slice(0, 2));
  };

  return (
    <GameShell
      game="career-path"
      title="Career path"
      note="Who played for all of these?"
      steps={[
        'You see the clubs a player has been at, oldest first.',
        'Tap the name you think it is.',
        'Five players a go. In Endless mode you keep going until three wrong names have cost you all your lives.',
      ]}
    >
      <ModeSwitch
        game="career-path"
        isEndless={isEndless}
        isLocked={answers.length > 0 || picked !== null}
        onChange={changeMode}
        endlessNote="Three lives: a wrong name costs one."
      />
      {!rounds || !current ? (
        <GameLoading />
      ) : isOver ? (
        <GameOver
          headline={isEndless ? `I named ${score} careers in a row` : `I named ${score} of ${rounds.length} careers`}
          game="career path"
          gameId="career-path"
          score={score}
          onReplay={replay}
        />
      ) : (
        <div className="grid gap-3">
          {isEndless ? (
            <p className="flex items-center justify-between text-small font-semibold">
              <Lives left={lives.left} />
              <span className="tabular-nums">Right: {score}</span>
            </p>
          ) : (
            <p className="text-small font-semibold text-mute">
              Player {index + 1} of {rounds.length}
            </p>
          )}
          <ol className="flex flex-wrap items-center gap-x-2 gap-y-3 rounded-xl border border-line bg-surface p-4">
            {current.career.clubs.map((club, at) => (
              <li key={`${club}-${at}`} className="flex items-center gap-2">
                {at > 0 ? <ArrowRight aria-hidden="true" className="size-4 text-mute" /> : null}
                <span className="grid justify-items-center gap-1">
                  <ClubCrest club={club} className="size-12 text-small" />
                  <span className="max-w-20 text-center text-caption leading-tight font-medium">{club}</span>
                </span>
              </li>
            ))}
          </ol>
          <div className="grid gap-2 sm:grid-cols-2">
            {current.options.filter((option) => !dropped.includes(option)).map((option) => {
              const isRight = picked !== null && option === current.career.name;
              const isWrong = picked === option && option !== current.career.name;
              return (
                <button
                  key={option}
                  type="button"
                  disabled={picked !== null}
                  onClick={() => pick(option)}
                  className={cn(
                    'min-h-12 rounded-lg border border-line bg-surface px-3 py-2 text-left font-medium enabled:hover:border-pick',
                    isRight && 'border-win bg-win/15',
                    isWrong && 'border-danger text-danger',
                  )}
                >
                  {option}
                  {isRight ? ' ✓' : isWrong ? ' ✗' : ''}
                </button>
              );
            })}
          </div>
          {picked === null && dropped.length === 0 ? (
            <HintButton game="career-path" label="Remove two wrong names" onBought={halve} />
          ) : null}
          <GameControls>
            <Button size="lg" className="w-full" disabled={!picked} onClick={next}>
              {lives.isOut ? 'See score' : !isEndless && answers.length + 1 === rounds.length ? 'See score' : 'Next player'}
            </Button>
          </GameControls>
        </div>
      )}
    </GameShell>
  );
};
