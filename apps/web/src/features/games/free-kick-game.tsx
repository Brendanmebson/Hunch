'use client';

import { motion } from 'motion/react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { CharacterLine } from './characters';
import { Flash, PowerMeter, Ripple, Scoreboard } from './effects';
import { KickTaker, Player, RUN_UP_MS, type Pose } from './figures';
import { Football } from './football-art';
import { GameOver } from './game-over';
import { GameShell } from './game-shell';
import { Keeper } from './keeper-art';
import { Goal, Stadium } from './scene';
import { buzz, sounds } from './sound';
import { useFinishGame } from './use-finish-game';
import { useLater } from './use-later';
import { useSweep } from './use-sweep';

const KICKS = 5;
type Step = 'aim' | 'power' | 'run' | 'struck';
type Result = 'goal' | 'saved' | 'wall' | 'wide' | 'over';

/** Where on the pitch, across, the goal and the wall are, in percent. */
const GOAL = { from: 18, to: 82 } as const;
/** The aim swings this far either side, a little past each post. */
const AIM = { from: 8, to: 92 } as const;
const WALL = { from: 37, to: 63 } as const;
/** Under this the ball can't clear the wall; over the second it clears the bar. */
const POWER = { clearsWall: 55, tooMuch: 86, beatsKeeper: 72 } as const;
const KEEPER_REACH = 12;
const toAim = (sweep: number): number => AIM.from + (sweep / 100) * (AIM.to - AIM.from);

const judge = (aim: number, power: number, keeper: number): Result => {
  if (aim < GOAL.from || aim > GOAL.to) return 'wide';
  if (power > POWER.tooMuch) return 'over';
  if (power < POWER.clearsWall && aim > WALL.from && aim < WALL.to) return 'wall';
  if (power < 30) return 'wall';
  if (power < POWER.beatsKeeper && Math.abs(aim - keeper) < KEEPER_REACH) return 'saved';
  return 'goal';
};

const WORDS: Readonly<Record<Result, readonly [string, string]>> = {
  goal: ['Goal!', 'Top class. You’ve been training.'],
  saved: ['Saved!', 'More power, or put it further from the keeper.'],
  wall: ['Hit the wall!', 'Get it up and over them. More power.'],
  wide: ['Wide!', 'The goal is that way. Watch your aim.'],
  over: ['Over the bar!', 'Easy. You’re not clearing the stadium.'],
};

/** Stop the aim, stop the power, beat the wall and the keeper. */
export const FreeKickGame = () => {
  const [step, setStep] = useState<Step>('aim');
  const [aim, setAim] = useState(50);
  const [keeper, setKeeper] = useState(50);
  const [power, setPower] = useState(0);
  const [results, setResults] = useState<readonly Result[]>([]);
  const later = useLater();
  const finish = useFinishGame('free-kick');
  const isOver = results.length >= KICKS;
  const aimSweep = toAim(useSweep(step === 'aim' && !isOver, 1900));
  const powerSweep = useSweep(step === 'power', 1500);
  const goals = results.filter((result) => result === 'goal').length;
  const last = step === 'struck' || isOver ? results.at(-1) : undefined;

  /** What each result sounds like, lined up with the ball arriving. */
  const play = (result: Result) => {
    sounds.kick();
    if (result === 'goal') sounds.cheer(0.5);
    else {
      if (result === 'saved' || result === 'wall') sounds.block(result === 'wall' ? 0.25 : 0.45);
      sounds.groan(0.55);
    }
    buzz(result === 'goal' ? [30, 60, 90] : 40);
  };

  const strike = (kickPower: number) => {
    const dive = 31 + Math.random() * 38;
    const result = judge(aim, kickPower, dive);
    const next = [...results, result];
    play(result);
    setKeeper(dive);
    setResults(next);
    setStep('struck');
    if (next.length === KICKS) finish(next.filter((made) => made === 'goal').length);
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
  const endTop = last === 'wall' ? 55 : last === 'over' ? 10 : last === 'saved' ? 32 : power > 70 ? 25 : 34;
  const pose: Pose = step === 'run' ? 'run' : struck ? 'kick' : 'stand';
  /** Out wide on the way, then back in. A blocked shot goes straight into the wall. */
  const bend = last === 'wall' ? 0 : aim < 50 ? -9 : 9;
  const ballTarget = {
    left: ['50%', `${(50 + endLeft) / 2 + bend}%`, `${endLeft}%`],
    top: ['82%', `${(82 + endTop) / 2 - 8}%`, `${endTop}%`],
    scale: [1, 0.85, 0.65],
  };

  return (
    <GameShell
      game="free-kick"
      title="Free kick"
      note="Five kicks, a wall and a keeper."
      steps={[
        'Press Set aim while the arrow is where you want to shoot.',
        'Press Shoot to stop the power bar.',
        'Low power hits the wall or gets saved. Too much goes over. The best strikes are just under the top.',
      ]}
    >
      <CharacterLine who="amara" line={last ? WORDS[last][1] : 'Pick your spot, then strike it clean.'} />
      <Stadium horizon={38} className="h-96">
        <Goal
          className="top-[20%] bottom-[58%]"
          style={{ left: `${GOAL.from}%`, right: `${100 - GOAL.to}%` }}
          hit={last === 'goal' ? results.length : 0}
        />
        <motion.div
          className="absolute bottom-[58%] -ml-6 w-12"
          animate={{ left: `${struck ? keeper : 50}%` }}
          transition={{ duration: 0.35 }}
        >
          <Keeper className="w-full" />
        </motion.div>
        <motion.div
          key={`wall-${results.length}-${struck}`}
          aria-hidden="true"
          className="absolute top-[50%] left-1/2 flex -translate-x-1/2"
          animate={struck ? { y: [0, -14, 0] } : { y: 0 }}
          transition={{ duration: 0.55 }}
        >
          {(['bobo', 'kaka', 'musa'] as const).map((who) => (
            <Player key={who} who={who} className="-mx-1.5 w-11" />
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
                d={`M50 85 ${step === 'aim' ? aimSweep : aim} 28`}
                stroke="#ffd23f"
                strokeWidth="3"
                strokeDasharray="6 7"
                vectorEffect="non-scaling-stroke"
              />
            </svg>
            <span
              aria-hidden="true"
              className="absolute top-[28%] size-7 -translate-1/2 rounded-full border-[3px] border-referee bg-referee/25"
              style={{ left: `${step === 'aim' ? aimSweep : aim}%` }}
            />
          </>
        )}
        <KickTaker pose={pose} />
        {struck ? <Ripple key={`strike-${results.length}`} x="50%" y="84%" /> : null}
        <motion.div
          key={results.length + (struck ? 'shot' : 'set')}
          className="absolute z-20 -ml-3.5 size-7"
          initial={{ left: '50%', top: '82%', scale: 1 }}
          animate={struck ? ballTarget : { left: '50%', top: '82%' }}
          transition={{ duration: 0.55, ease: 'easeOut' }}
        >
          <Football className="size-full drop-shadow-lg" spin={struck ? 540 : 0} spinSeconds={0.55} />
        </motion.div>
        {last ? (
          <Flash
            key={`flash-${results.length}`}
            text={WORDS[last][0]}
            isGood={last === 'goal'}
            delay={0.45}
          />
        ) : null}
      </Stadium>

      <PowerMeter value={step === 'power' ? powerSweep : step === 'aim' ? 0 : power} />
      <Scoreboard
        message={last ? WORDS[last][0] : step === 'aim' ? 'Aim' : 'Power'}
        detail={`${goals} goals · kick ${Math.min(results.length + (step === 'struck' ? 0 : 1), KICKS)} of ${KICKS}`}
        results={results.map((result) => result === 'goal')}
        total={KICKS}
      />
      {isOver ? (
        <GameOver
          headline={`I scored ${goals} of ${KICKS} free kicks`}
          game="free kick"
          onReplay={() => {
            setResults([]);
            setStep('aim');
          }}
        />
      ) : (
        <Button size="lg" className="mt-3 w-full" disabled={step === 'run'} onClick={act}>
          {step === 'aim' ? 'Set aim' : step === 'struck' ? 'Next kick' : 'Shoot'}
        </Button>
      )}
    </GameShell>
  );
};
