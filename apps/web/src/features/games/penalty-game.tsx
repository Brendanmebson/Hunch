'use client';

import { ArrowUp, ArrowUpLeft, ArrowUpRight } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/cn';
import { Flash, Ripple, Scoreboard } from './effects';
import {
  arrivalScale,
  FieldBall,
  FieldKeeper,
  FieldScene,
  FieldShooter,
  GOAL_BOX,
  inGoal,
  makeLens,
  PENALTY_SPOT_M,
} from './field';
import { RUN_UP_MS, type Pose } from './figures';
import { CharacterLine } from './characters';
import { GameOver } from './game-over';
import { GameControls, GameShell } from './game-shell';
import { buzz, sounds } from './sound';
import { useGameStore } from './game-store';
import { useFinishGame } from './use-finish-game';
import { useLater } from './use-later';

const KICKS = 5;
const SIDES = ['Left', 'Middle', 'Right'] as const;
const ARROWS = [ArrowUpLeft, ArrowUp, ArrowUpRight] as const;
/** The camera sits 36 m behind the goal line, so the spot is 11 m out in front of the goal. */
const LENS = makeLens(36);
/** Across the goal, where a shot to each side ends up, and how high. */
const AIM = SIDES.map((_, index) => inGoal([-0.55, 0, 0.55][index] ?? 0, 0.45));
/** Where the keeper ends up for each side he can dive. */
const DIVE_AT = [
  { across: -0.55, up: 0.3 },
  { across: 0, up: 0.7 },
  { across: 0.55, up: 0.3 },
] as const;
const BALL_FROM_TOP = LENS.y(PENALTY_SPOT_M);
/** The ball is smaller by the time it reaches the goal. */
const ARRIVAL = arrivalScale(LENS, PENALTY_SPOT_M);
/** How long the result stays up before the ball goes back on the spot. */
const RESET_MS = 1700;
/** How long the ball takes to reach the goal: the keeper dives and the sounds follow this. */
const BALL_MS = 450;

type Kick = { readonly shot: number; readonly dive: number };
/** Choosing a side, running up, then watching where it went. */
type Phase = 'choose' | 'run' | 'struck';

const isGoal = (kick: Kick): boolean => kick.shot !== kick.dive;

const pick = <T,>(options: readonly T[]): T => options[Math.floor(Math.random() * options.length)] as T;
const START_LINES = ['Try your luck.', 'Nerves of steel, eh?', 'Go on, then. Hit it.'] as const;
const GOAL_LINES = [
  'Lucky. Do it again.',
  'Okay, that was clean.',
  'The keeper is crying.',
  'Beginner’s luck!',
] as const;
const SAVE_LINES = [
  'Not today, my friend!',
  'Too easy. Next!',
  'I read you like a book.',
  'Better luck next time.',
] as const;

/** Five penalties. Pick a side, confirm it, and the keeper dives at random. */
export const PenaltyGame = () => {
  const [kicks, setKicks] = useState<readonly Kick[]>([]);
  const [phase, setPhase] = useState<Phase>('choose');
  const [choice, setChoice] = useState<number | null>(null);
  /** Endless: keep going until the first miss. */
  const [isEndless, setIsEndless] = useState(false);
  const [line, setLine] = useState<string>(() => pick(START_LINES));
  const later = useLater();
  const finish = useFinishGame('penalties');
  const bestEndless = useGameStore((state) => state.bestEndless);
  const last = kicks.at(-1);
  /** The kick on screen now: none once the ball is back on the spot. */
  const live = phase === 'struck' ? last : undefined;
  const goals = kicks.filter(isGoal).length;
  const isOver =
    phase === 'choose' &&
    kicks.length > 0 &&
    (isEndless ? last !== undefined && !isGoal(last) : kicks.length >= KICKS);
  const pose: Pose = phase === 'run' ? 'run' : phase === 'struck' ? 'kick' : 'stand';

  const choose = (side: number) => {
    if (phase !== 'choose' || isOver) return;
    sounds.tap();
    setChoice(side);
  };

  const strike = (shot: number) => {
    const kick = { shot, dive: Math.floor(Math.random() * SIDES.length) };
    const next = [...kicks, kick];
    const scored = isGoal(kick);
    sounds.kick();
    // The reaction lands when the ball does, not when it's struck.
    later(BALL_MS, () => {
      if (scored) sounds.cheer(0.1);
      else {
        sounds.block(0.1);
        sounds.groan(0.3);
      }
      buzz(scored ? [30, 60, 90] : 40);
    });
    setKicks(next);
    setLine(pick(scored ? GOAL_LINES : SAVE_LINES));
    setPhase('struck');
    if (isEndless && !scored) useGameStore.getState().recordEndless(next.filter(isGoal).length);
    // Endless runs can pass five, but a go is only ever scored out of five.
    if (isEndless ? !scored : next.length === KICKS) finish(Math.min(next.filter(isGoal).length, KICKS));
    later(RESET_MS, () => {
      setPhase('choose');
      setChoice(null);
    });
  };

  const shoot = () => {
    if (phase !== 'choose' || choice === null) return;
    setPhase('run');
    later(RUN_UP_MS, () => strike(choice));
  };

  return (
    <GameShell
      game="penalties"
      title="Penalty shootout"
      note="Five kicks against the keeper."
      steps={[
        'Choose Left, Middle or Right, then press Shoot.',
        'The keeper picks a side at random. Pure luck, every kick.',
        'You get five kicks, or switch on Endless and keep going until you miss.',
      ]}
    >
      <CharacterLine who="musa" line={line} />
      <label className="mb-3 flex min-h-11 items-center justify-between gap-3 rounded-xl border border-line bg-surface px-4 text-small font-semibold">
        <span>
          Endless mode
          <span className="block text-caption font-normal text-mute">
            {bestEndless ? `Best streak on this device: ${bestEndless}` : 'Keep shooting until you miss'}
          </span>
        </span>
        <input
          type="checkbox"
          role="switch"
          className="size-5 accent-pick"
          checked={isEndless}
          disabled={kicks.length > 0}
          onChange={(event) => setIsEndless(event.target.checked)}
        />
      </label>
      <FieldScene lens={LENS} spot={PENALTY_SPOT_M} hit={live && isGoal(live) ? kicks.length : 0}>
        {/* The goal is split in three, so you can also aim by tapping it. */}
        {SIDES.map((side, index) => (
          <button
            key={side}
            type="button"
            aria-label={`Aim ${side.toLowerCase()}`}
            aria-pressed={choice === index}
            onClick={() => choose(index)}
            className="absolute z-20"
            style={{
              left: `${GOAL_BOX.left + (index * GOAL_BOX.width) / 3}%`,
              width: `${GOAL_BOX.width / 3}%`,
              top: `${GOAL_BOX.top}%`,
              height: `${GOAL_BOX.height}%`,
            }}
          />
        ))}
        {phase !== 'struck' && choice !== null ? (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute z-[2] aspect-square w-[5%] -translate-1/2 rounded-full border-[3px] border-referee bg-referee/25"
            style={{ left: `${AIM[choice]?.left}%`, top: `${AIM[choice]?.top}%` }}
          />
        ) : null}

        <FieldKeeper lens={LENS} dive={live ? DIVE_AT[live.dive] : null} />
        <FieldShooter lens={LENS} z={PENALTY_SPOT_M} pose={pose} />

        {live ? <Ripple key={`strike-${kicks.length}`} x="50%" y={`${BALL_FROM_TOP}%`} /> : null}

        <FieldBall
          key={`ball-${kicks.length}-${phase === 'struck'}`}
          lens={LENS}
          z={PENALTY_SPOT_M}
          spin={live ? 540 : 0}
          initial={{ left: '50%', top: `${BALL_FROM_TOP}%`, scale: 1 }}
          animate={
            live
              ? {
                  left: `${AIM[live.shot]?.left}%`,
                  // A save stops at the gloves; a goal carries on into the net.
                  top: `${AIM[live.shot]?.top}%`,
                  scale: isGoal(live) ? ARRIVAL * 0.9 : ARRIVAL,
                }
              : { left: '50%', top: `${BALL_FROM_TOP}%`, scale: 1 }
          }
          transition={{ duration: BALL_MS / 1000, ease: 'easeOut' }}
        />
        {live ? (
          <Flash
            key={`flash-${kicks.length}`}
            text={isGoal(live) ? 'Goal!' : 'Saved!'}
            isGood={isGoal(live)}
          />
        ) : null}
      </FieldScene>

      <Scoreboard
        message={
          live
            ? isGoal(live)
              ? 'Goal!'
              : 'Saved!'
            : `Kick ${isEndless ? kicks.length + 1 : Math.min(kicks.length + 1, KICKS)}`
        }
        detail={isEndless ? `${goals} in a row` : `${goals} of ${kicks.length} scored`}
        results={kicks.slice(-KICKS).map(isGoal)}
        total={KICKS}
      />

      {isOver ? (
        <GameOver
          headline={isEndless ? `I scored ${goals} penalties in a row` : `I scored ${goals} of ${KICKS}`}
          game="penalty shootout"
          gameId="penalties"
          score={goals}
          onReplay={() => {
            setKicks([]);
            setLine(pick(START_LINES));
          }}
        />
      ) : (
        <GameControls>
          <div className="grid grid-cols-3 gap-2">
            {SIDES.map((side, index) => {
              const Arrow = ARROWS[index] ?? ArrowUp;
              return (
                <button
                  key={side}
                  type="button"
                  aria-pressed={choice === index}
                  disabled={phase !== 'choose'}
                  onClick={() => choose(index)}
                  className={cn(
                    'flex min-h-14 flex-col items-center justify-center rounded-xl border-b-4 border-black/35 bg-pitch font-display text-title font-bold text-chalk transition-transform active:translate-y-0.5 active:scale-[0.97] disabled:opacity-60',
                    choice === index && 'ring-4 ring-referee',
                  )}
                >
                  <Arrow aria-hidden="true" className="size-5 text-referee" />
                  {side}
                </button>
              );
            })}
          </div>
          <Button
            size="lg"
            className="mt-3 w-full"
            disabled={choice === null || phase !== 'choose'}
            onClick={shoot}
          >
            {choice === null ? 'Pick a side' : 'Shoot'}
          </Button>
        </GameControls>
      )}
    </GameShell>
  );
};
