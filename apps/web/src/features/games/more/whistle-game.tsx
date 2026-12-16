'use client';

import { useEffect, useRef, useState } from 'react';
import { cn } from '@/lib/cn';
import { Lives, ModeSwitch, useLives } from '../endless';
import { GameOver } from '../game-over';
import { useGameStore } from '../game-store';
import { GameShell } from '../game-shell';
import { buzz, sounds } from '../sound';
import { useFinishGame } from '../use-finish-game';

const ROUNDS = 5;
/** Quicker than this counts as a good reaction. */
const GOOD_MS = 400;
const MIN_WAIT_MS = 1500;
const MAX_WAIT_MS = 4000;

type Phase = 'ready' | 'waiting' | 'go' | 'done';
/** Milliseconds for a reaction, or null for a false start. */
type Time = number | null;

/** Wait for the whistle, then tap as fast as you can. Tap early and it's a foul. */
export const WhistleGame = () => {
  const [phase, setPhase] = useState<Phase>('ready');
  const [times, setTimes] = useState<readonly Time[]>([]);
  const [message, setMessage] = useState('Tap when you’re ready.');
  const timer = useRef<number>(0);
  const startedAt = useRef(0);
  const [isEndless, setEndless] = useState(false);
  const lives = useLives();
  const finish = useFinishGame('whistle');
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const score = times.filter((time) => time !== null && time <= GOOD_MS).length;

  const record = (time: Time) => {
    const all = [...times, time];
    setTimes(all);
    if (isEndless) {
      // A foul or a slow tap costs a life; the run ends with the last one.
      if (time === null || time > GOOD_MS) {
        lives.lose();
        if (lives.isLast) {
          useGameStore.getState().recordEndlessRun('whistle', all.filter((value) => value !== null && value <= GOOD_MS).length);
          setPhase('done');
          return;
        }
      }
      setPhase('ready');
      return;
    }
    if (all.length >= ROUNDS) {
      setPhase('done');
      finish(all.filter((value) => value !== null && value <= GOOD_MS).length);
      return;
    }
    setPhase('ready');
  };

  const tap = () => {
    if (phase === 'ready') {
      setPhase('waiting');
      setMessage('Wait for the whistle…');
      timer.current = window.setTimeout(
        () => {
          startedAt.current = performance.now();
          setPhase('go');
          setMessage('TAP!');
          sounds.whistle();
        },
        MIN_WAIT_MS + Math.random() * (MAX_WAIT_MS - MIN_WAIT_MS),
      );
    } else if (phase === 'waiting') {
      window.clearTimeout(timer.current);
      buzz(80);
      sounds.groan();
      setMessage('Offside! You went before the whistle.');
      record(null);
    } else if (phase === 'go') {
      const time = Math.round(performance.now() - startedAt.current);
      setMessage(`${time} ms${time <= GOOD_MS ? ': sharp.' : ': too slow.'}`);
      if (time <= GOOD_MS) sounds.cheer();
      record(time);
    }
  };

  const replay = () => {
    setTimes([]);
    lives.reset();
    setPhase('ready');
    setMessage('Tap when you’re ready.');
  };

  return (
    <GameShell
      game="whistle"
      title="Whistle"
      note="Beat the referee's whistle."
      steps={[
        'Tap the pitch to start a round, then wait.',
        'When the whistle blows, tap as fast as you can.',
        `Under ${GOOD_MS} ms counts. Tap before the whistle and the round is lost.`,
        'Five rounds a go. In Endless mode a foul or a slow tap costs one of your three lives.',
      ]}
    >
      <ModeSwitch
        game="whistle"
        isEndless={isEndless}
        isLocked={times.length > 0 || phase !== 'ready'}
        onChange={setEndless}
        endlessNote="Three lives: a foul or a slow tap costs one."
      />
      {isEndless ? (
        <p className="mb-2 flex items-center justify-between text-small font-semibold">
          <Lives left={lives.left} />
          <span className="tabular-nums">Sharp: {score}</span>
        </p>
      ) : null}
      <button
        type="button"
        onClick={tap}
        disabled={phase === 'done'}
        className={cn(
          'grid h-72 w-full place-items-center rounded-2xl p-6 text-center text-white select-none',
          phase === 'go' ? 'bg-win' : phase === 'waiting' ? 'bg-danger' : 'bg-pitch',
        )}
      >
        <span className="font-display text-[2rem] leading-tight font-bold">{message}</span>
      </button>
      <ol className="mt-3 flex flex-wrap justify-center gap-2" aria-label="Rounds">
        {Array.from({ length: isEndless ? Math.min(times.length, 5) : ROUNDS }, (_, index) => {
          // Endless shows the latest five taps.
          const time = isEndless ? times.slice(-5)[index] : times[index];
          return (
            <li
              key={index}
              className={cn(
                'grid min-h-11 min-w-16 place-items-center rounded-lg border px-2 text-small font-semibold tabular-nums',
                time === undefined
                  ? 'border-line text-mute'
                  : time !== null && time <= GOOD_MS
                    ? 'border-win bg-win/15 text-win'
                    : 'border-danger text-danger',
              )}
            >
              {time === undefined ? '–' : time === null ? 'Foul' : `${time} ms`}
            </li>
          );
        })}
      </ol>
      {phase === 'done' ? (
        <GameOver
          headline={isEndless ? `I beat the whistle ${score} times on endless` : `I beat the whistle ${score} of ${ROUNDS} times`}
          game="whistle"
          gameId="whistle"
          score={score}
          onReplay={replay}
        />
      ) : null}
    </GameShell>
  );
};
