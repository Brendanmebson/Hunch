'use client';

import { GAME_RULES } from '@hunch/scoring';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { CharacterLine, type CharacterId } from './characters';
import { Confetti } from './effects';
import { Player, Runner } from './figures';
import { Football } from './football-art';
import { GameOver } from './game-over';
import { GameShell } from './game-shell';
import { useFinishGame } from './use-finish-game';

const HEIGHT = 380;
/** Where your ball sits, from the top, and how near a defender has to be to take it. */
const BALL_Y = 320;
const TACKLE = 40;
const LANES = ['17%', '50%', '83%'] as const;
const DEFENDERS: readonly CharacterId[] = ['bobo', 'musa', 'tunde', 'amara'];
const START_SPEED = 160;
const FASTER_PER_DEFENDER = 7;
const GAP = 190;
/** Twice the width of a mown stripe, so the grass can scroll without a seam. */
const STRIPES = 120;

type Defender = { readonly id: number; readonly lane: number; y: number; passed: boolean };

/** Weave past defenders. The longer you keep the ball, the faster they come. */
export const DribbleGame = () => {
  const [phase, setPhase] = useState<'ready' | 'playing' | 'over'>('ready');
  const [lane, setLane] = useState(1);
  const [defenders, setDefenders] = useState<readonly Defender[]>([]);
  const [score, setScore] = useState(0);
  const laneRef = useRef(1);
  const court = useRef<HTMLDivElement>(null);
  const finish = useFinishGame('dribble');

  const move = useCallback((by: number) => {
    laneRef.current = Math.min(LANES.length - 1, Math.max(0, laneRef.current + by));
    setLane(laneRef.current);
  }, []);

  useEffect(() => {
    if (phase !== 'playing') return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'ArrowLeft') move(-1);
      if (event.key === 'ArrowRight') move(1);
    };
    window.addEventListener('keydown', onKey);
    let frame = 0;
    let previous = performance.now();
    let nextId = 0;
    let beaten = 0;
    let ground = 0;
    let list: Defender[] = [];
    const step = (time: number) => {
      const seconds = Math.min((time - previous) / 1000, 0.032);
      previous = time;
      const speed = START_SPEED + beaten * FASTER_PER_DEFENDER;
      ground = (ground + speed * seconds) % STRIPES;
      if (court.current) court.current.style.backgroundPositionY = `${ground}px`;
      for (const defender of list) {
        defender.y += speed * seconds;
        if (!defender.passed && defender.y > BALL_Y + TACKLE) {
          defender.passed = true;
          beaten += 1;
          setScore(beaten);
        }
      }
      list = list.filter((defender) => defender.y < HEIGHT + 40);
      const newest = list.at(-1);
      if (!newest || newest.y > GAP)
        list.push({
          id: (nextId += 1),
          lane: Math.floor(Math.random() * LANES.length),
          y: -40,
          passed: false,
        });
      setDefenders(list.map((defender) => ({ ...defender })));
      const caught = list.some(
        (defender) => defender.lane === laneRef.current && Math.abs(defender.y - BALL_Y) < TACKLE,
      );
      if (caught) {
        setPhase('over');
        finish(Math.min(beaten, GAME_RULES.dribble.max));
        return;
      }
      frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('keydown', onKey);
    };
  }, [phase, move, finish]);

  const start = () => {
    laneRef.current = 1;
    setLane(1);
    setDefenders([]);
    setScore(0);
    setPhase('playing');
    court.current?.scrollIntoView({ block: 'center' });
  };

  return (
    <GameShell
      game="dribble"
      title="Dribble run"
      note="How many can you get past?"
      steps={[
        'Press Start. Defenders run at you.',
        'Tap Left or Right to change lane, or use the arrow keys.',
        'Each defender you pass is a point. Run into one and it’s over.',
      ]}
    >
      <CharacterLine
        who="bobo"
        line={phase === 'over' ? 'Thank you for the ball.' : 'Nobody passes me. Nobody.'}
      />
      <div
        ref={court}
        className="relative overflow-hidden rounded-xl bg-[repeating-linear-gradient(#1b713f_0_60px,#218048_60px_120px)] bg-[length:100%_120px]"
        style={{ height: HEIGHT }}
      >
        <span aria-hidden="true" className="absolute inset-y-0 left-2 w-1 bg-white/70" />
        <span aria-hidden="true" className="absolute inset-y-0 right-2 w-1 bg-white/70" />
        {defenders.map((defender) => (
          <div
            key={defender.id}
            className="absolute -mt-9 -ml-6"
            style={{ left: LANES[defender.lane], top: defender.y }}
          >
            <Player
              who={DEFENDERS[defender.id % DEFENDERS.length] ?? 'bobo'}
              isRunning={phase === 'playing'}
            />
          </div>
        ))}
        <div
          className="absolute -ml-9 transition-[left] duration-150"
          style={{ left: LANES[lane], top: BALL_Y - 8 }}
        >
          <Runner isRunning={phase === 'playing'} />
        </div>
        <div
          className="absolute -mt-5 -ml-4 size-10 transition-[left] duration-150"
          style={{ left: LANES[lane], top: BALL_Y }}
        >
          <Football className="size-full drop-shadow-lg" spin={score * 360} />
        </div>
        {score > 0 && score % 10 === 0 ? <Confetti key={score} /> : null}
        <p className="absolute top-3 right-4 min-w-14 rounded-xl bg-ink/70 px-3 py-1 text-center font-display text-heading font-bold text-chalk tabular-nums">
          {score}
        </p>
      </div>
      {phase === 'playing' ? (
        <div className="mt-3 grid grid-cols-2 gap-2">
          <Button
            size="lg"
            onPointerDown={() => move(-1)}
            onClick={(event) => event.detail === 0 && move(-1)}
          >
            Left
          </Button>
          <Button size="lg" onPointerDown={() => move(1)} onClick={(event) => event.detail === 0 && move(1)}>
            Right
          </Button>
        </div>
      ) : phase === 'ready' ? (
        <Button size="lg" className="mt-3 w-full" onClick={start}>
          Start
        </Button>
      ) : (
        <GameOver headline={`I dribbled past ${score}`} game="dribble run" onReplay={start} />
      )}
    </GameShell>
  );
};
