'use client';

import { motion } from 'motion/react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { CharacterLine } from './characters';
import { Flash, PowerMeter, Ripple, Scoreboard } from './effects';
import {
  FieldBall,
  FieldKeeper,
  FieldScene,
  FieldShooter,
  GOAL_BOX,
  inGoal,
  KEEPER_M,
  makeLens,
  Standing,
  WALL_DISTANCE_M,
} from './field';
import { Player, RUN_UP_MS, type Pose } from './figures';
import { Lives, ModeSwitch, useLives } from './endless';
import { GameOver } from './game-over';
import { useGameStore } from './game-store';
import { GameControls, GameShell } from './game-shell';
import { buzz, sounds } from './sound';
import { useFinishGame } from './use-finish-game';
import { useLater } from './use-later';
import { useSweep } from './use-sweep';

const KICKS = 5;
/** How long the ball is in the air. */
const BALL_MS = 550;
type Step = 'aim' | 'power' | 'run' | 'struck';
type Result = 'goal' | 'saved' | 'wall' | 'wide' | 'over';

/** Where on the pitch, across, the goal and the wall are, in percent. */
const GOAL = { from: GOAL_BOX.left, to: GOAL_BOX.left + GOAL_BOX.width } as const;
/** The aim swings this far either side, a little past each post. */
const AIM = { from: 14, to: 86 } as const;
const WALL = { from: 41, to: 59 } as const;
/** Under this the ball can't clear the wall; over the second it clears the bar. */
const POWER = { clearsWall: 55, tooMuch: 86, beatsKeeper: 72 } as const;
const KEEPER_REACH = 8;
/** A free kick from 20 m, seen from a camera 48 m behind the goal line. */
const BALL_Z = 20;
const LENS = makeLens(48);
const WALL_Z = BALL_Z - WALL_DISTANCE_M;
const BALL_FROM_TOP = LENS.y(BALL_Z);
/** Three players shoulder to shoulder, 0.6 m apart. */
const WALL_PLAYERS = [
  { who: 'bobo', metres: -0.6 },
  { who: 'kaka', metres: 0 },
  { who: 'musa', metres: 0.6 },
] as const;
/** The middle of the wall, a little over half its height, where a blocked ball stops. */
const WALL_BLOCK_TOP = LENS.y(WALL_Z) - KEEPER_M * LENS.perMetre(WALL_Z) * 1.6 * 0.6;
/** Where the keeper stands to dive, in percent across, inside the goal. */
const keeperSpot = () => GOAL.from + (GOAL.to - GOAL.from) * (0.2 + Math.random() * 0.6);
const toAim = (sweep: number): number => AIM.from + (sweep / 100) * (AIM.to - AIM.from);

const judge = (aim: number, power: number, keeper: number): Result => {
  if (aim < GOAL.from || aim > GOAL.to) return 'wide';
  if (power > POWER.tooMuch) return 'over';
  if (power < POWER.clearsWall && aim > WALL.from && aim < WALL.to) return 'wall';
  if (power < 30) return 'wall';
  if (power < POWER.beatsKeeper && Math.abs(aim - keeper) < KEEPER_REACH) return 'saved';
  return 'goal';
};

const WORDS: Readonly<Record<Result, readonly [string, readonly string[]]>> = {
  goal: [
    'Goal!',
    ['Top class. You’ve been training.', 'Into the corner. Lovely.', 'The keeper never saw it.'],
  ],
  saved: [
    'Saved!',
    ['More power, or put it further from the keeper.', 'Good effort. The keeper guessed it.', 'So close!'],
  ],
  wall: [
    'Hit the wall!',
    ['Get it up and over them. More power.', 'The wall says no.', 'Too low. They’re tall!'],
  ],
  wide: ['Wide!', ['The goal is that way. Watch your aim.', 'Wide of the post!', 'Missed the target.']],
  over: [
    'Over the bar!',
    ['Easy. You’re not clearing the stadium.', 'That one’s in the stands.', 'Too much power!'],
  ],
};
const pick = <T,>(options: readonly T[]): T => options[Math.floor(Math.random() * options.length)] as T;

/** Stop the aim, stop the power, beat the wall and the keeper. */
export const FreeKickGame = () => {
  const [step, setStep] = useState<Step>('aim');
  const [aim, setAim] = useState(50);
  const [keeper, setKeeper] = useState(50);
  const [power, setPower] = useState(0);
  const [results, setResults] = useState<readonly Result[]>([]);
  const [talk, setTalk] = useState('Pick your spot, then strike it clean.');
  const later = useLater();
  const [isEndless, setEndless] = useState(false);
  const lives = useLives();
  const finish = useFinishGame('free-kick');
  const isOver = isEndless ? lives.isOut : results.length >= KICKS;
  const aimSweep = toAim(useSweep(step === 'aim' && !isOver, 1900));
  const powerSweep = useSweep(step === 'power', 1500);
  const goals = results.filter((result) => result === 'goal').length;
  const last = step === 'struck' || isOver ? results.at(-1) : undefined;

  /** The kick sounds now; the crowd and the keeper react when the ball arrives. */
  const play = (result: Result) => {
    sounds.kick();
    later(BALL_MS, () => {
      if (result === 'goal') sounds.cheer(0.1);
      else {
        if (result === 'saved' || result === 'wall') sounds.block(result === 'wall' ? 0.05 : 0.1);
        sounds.groan(0.3);
      }
      buzz(result === 'goal' ? [30, 60, 90] : 40);
    });
  };

  const strike = (kickPower: number) => {
    const dive = keeperSpot();
    const result = judge(aim, kickPower, dive);
    const next = [...results, result];
    play(result);
    setKeeper(dive);
    setTalk(pick(WORDS[result][1]));
    setResults(next);
    setStep('struck');
    if (isEndless) {
      if (result !== 'goal') {
        lives.lose();
        if (lives.isLast) useGameStore.getState().recordEndlessRun('free-kick', goals);
      }
    } else if (next.length === KICKS) finish(next.filter((made) => made === 'goal').length);
  };

  const act = () => {
    if (step === 'aim') {
      sounds.tap();
      setAim(aimSweep);
      setStep('power');
    } else if (step === 'power') {
      const kickPower = powerSweep;
      sounds.tap();
      setPower(kickPower);
      setStep('run');
      later(RUN_UP_MS, () => strike(kickPower));
    } else if (step === 'struck') {
      sounds.whistle();
      setStep('aim');
    }
  };

  const struck = last !== undefined;
  const endLeft = last === 'wall' ? 50 : aim;
  const endTop =
    last === 'wall'
      ? WALL_BLOCK_TOP
      : last === 'over'
        ? inGoal(0, 1.5).top
        : last === 'saved'
          ? inGoal(0, 0.5).top
          : inGoal(0, power > 70 ? 0.75 : 0.45).top;
  const reach = last === 'wall' ? LENS.perMetre(WALL_Z) : LENS.perMetre(0);
  const pose: Pose = step === 'run' ? 'run' : struck ? 'kick' : 'stand';
  /** Out wide on the way, then back in. A blocked shot goes straight into the wall. */
  const bend = last === 'wall' ? 0 : aim < 50 ? -6 : 6;
  const ballTarget = {
    left: ['50%', `${(50 + endLeft) / 2 + bend}%`, `${endLeft}%`],
    top: [`${BALL_FROM_TOP}%`, `${(BALL_FROM_TOP + endTop) / 2 - 6}%`, `${endTop}%`],
    scale: [1, 0.85 * (reach / LENS.perMetre(BALL_Z)), reach / LENS.perMetre(BALL_Z)],
  };

  return (
    <GameShell
      game="free-kick"
      title="Free kick"
      note={isEndless ? 'Endless: three misses and you’re out.' : 'Five kicks, a wall and a keeper.'}
      steps={[
        'Press Set aim while the arrow is where you want to shoot.',
        'Press Shoot to stop the power bar.',
        'Low power hits the wall or gets saved. Too much goes over. The best strikes are just under the top.',
      ]}
    >
      <CharacterLine who="amara" line={talk} />
      <ModeSwitch
        game="free-kick"
        isEndless={isEndless}
        isLocked={results.length > 0}
        onChange={setEndless}
        endlessNote="Three lives: every miss or save costs one."
      />
      <FieldScene lens={LENS} hit={last === 'goal' ? results.length : 0}>
        <FieldKeeper lens={LENS} dive={struck ? { across: (keeper - 50) / 22, up: 0.3 } : null} />
        <motion.div
          key={`wall-${results.length}-${struck}`}
          aria-hidden="true"
          animate={struck ? { y: [0, -14, 0] } : { y: 0 }}
          transition={{ duration: 0.55 }}
        >
          {WALL_PLAYERS.map(({ who, metres }) => (
            <Standing key={who} lens={LENS} z={WALL_Z} metres={metres} heightM={KEEPER_M}>
              <Player who={who} pose="ps-wall" className="w-full" />
            </Standing>
          ))}
        </motion.div>
        {struck || isOver ? null : (
          <>
            <svg
              aria-hidden="true"
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
              className="pointer-events-none absolute inset-0 size-full"
            >
              <path
                d={`M50 ${BALL_FROM_TOP} ${step === 'aim' ? aimSweep : aim} ${inGoal(0, 0.7).top}`}
                stroke="#ffd23f"
                strokeWidth="3"
                strokeDasharray="6 7"
                vectorEffect="non-scaling-stroke"
                fill="none"
              />
            </svg>
            <span
              aria-hidden="true"
              className="absolute aspect-square w-[5%] -translate-1/2 rounded-full border-[3px] border-referee bg-referee/25"
              style={{ left: `${step === 'aim' ? aimSweep : aim}%`, top: `${inGoal(0, 0.7).top}%` }}
            />
          </>
        )}
        <FieldShooter lens={LENS} z={BALL_Z} pose={pose} />
        {struck ? <Ripple key={`strike-${results.length}`} x="50%" y={`${BALL_FROM_TOP}%`} /> : null}
        <FieldBall
          key={results.length + (struck ? 'shot' : 'set')}
          lens={LENS}
          z={BALL_Z}
          spin={struck ? 540 : 0}
          initial={{ left: '50%', top: `${BALL_FROM_TOP}%`, scale: 1 }}
          animate={struck ? ballTarget : { left: '50%', top: `${BALL_FROM_TOP}%` }}
          transition={{ duration: 0.55, ease: 'easeOut' }}
        />
        {last ? (
          <Flash
            key={`flash-${results.length}`}
            text={WORDS[last][0]}
            isGood={last === 'goal'}
            delay={0.45}
          />
        ) : null}
      </FieldScene>

      <PowerMeter value={step === 'power' ? powerSweep : step === 'aim' ? 0 : power} />
      <Scoreboard
        message={last ? WORDS[last][0] : step === 'aim' ? 'Aim' : 'Power'}
        detail={
          isEndless
            ? `${goals} goals · ${lives.left} lives left`
            : `${goals} goals · kick ${Math.min(results.length + (step === 'struck' ? 0 : 1), KICKS)} of ${KICKS}`
        }
        results={results.map((result) => result === 'goal').slice(-KICKS)}
        total={KICKS}
      />
      {isOver ? (
        <GameOver
          headline={isEndless ? `I scored ${goals} free kicks on endless` : `I scored ${goals} of ${KICKS} free kicks`}
          game="free kick"
          gameId="free-kick"
          score={goals}
          onReplay={() => {
            setResults([]);
            lives.reset();
            setTalk('Pick your spot, then strike it clean.');
            setStep('aim');
          }}
        />
      ) : (
        <GameControls>
          {isEndless ? (
            <p className="mb-2">
              <Lives left={lives.left} />
            </p>
          ) : null}
          <Button size="lg" className="w-full" disabled={step === 'run'} onClick={act}>
            {step === 'aim' ? 'Set aim' : step === 'struck' ? 'Next kick' : 'Shoot'}
          </Button>
        </GameControls>
      )}
    </GameShell>
  );
};
