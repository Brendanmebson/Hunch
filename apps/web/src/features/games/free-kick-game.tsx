'use client';

import { motion } from 'motion/react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { CharacterLine } from './characters';
import { Attempts, Flash, PowerMeter } from './effects';
import { Player } from './figures';
import { Football } from './football-art';
import { GameOver } from './game-over';
import { GameShell } from './game-shell';
import { Keeper } from './keeper-art';
import { Goal, Stadium } from './scene';
import { useFinishGame } from './use-finish-game';
import { useSweep } from './use-sweep';

const KICKS = 5;
type Step = 'aim' | 'power' | 'struck';
type Result = 'goal' | 'saved' | 'wall' | 'wide' | 'over';

/** Where on the pitch, across, the goal and the wall are, in percent. */
const GOAL = { from: 12, to: 88 } as const;
const WALL = { from: 37, to: 63 } as const;
/** Under this the ball can't clear the wall; over the second it clears the bar. */
const POWER = { clearsWall: 55, tooMuch: 86, beatsKeeper: 72 } as const;
const KEEPER_REACH = 14;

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
  const finish = useFinishGame('free-kick');
  const isOver = results.length >= KICKS;
  const aimSweep = useSweep(step === 'aim' && !isOver, 1900);
  const powerSweep = useSweep(step === 'power', 1500);
  const goals = results.filter((result) => result === 'goal').length;
  const last = step === 'struck' || isOver ? results.at(-1) : undefined;

  const act = () => {
    if (step === 'aim') {
      setAim(aimSweep);
      setStep('power');
    } else if (step === 'power') {
      const dive = 28 + Math.random() * 44;
      const next = [...results, judge(aim, powerSweep, dive)];
      setPower(powerSweep);
      setKeeper(dive);
      setResults(next);
      setStep('struck');
      if (next.length === KICKS) finish(next.filter((result) => result === 'goal').length);
    } else setStep('aim');
  };

  const struck = last !== undefined;
  const ballTarget = {
    left: `${last === 'wall' ? 50 : aim}%`,
    top:
      last === 'wall'
        ? '62%'
        : last === 'over'
          ? '2%'
          : last === 'saved'
            ? '40%'
            : power > 70
              ? '22%'
              : '34%',
    scale: 0.7,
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
      <Stadium horizon={55} className="h-72">
        <Goal
          className="top-[14%] bottom-[45%]"
          style={{ left: `${GOAL.from}%`, right: `${100 - GOAL.to}%` }}
          hit={last === 'goal' ? results.length : 0}
        />
        <motion.div
          className="absolute top-[22%] -ml-8 w-16"
          animate={{ left: `${struck ? keeper : 50}%` }}
          transition={{ duration: 0.35 }}
        >
          <Keeper className="w-full" />
        </motion.div>
        <motion.div
          key={`wall-${results.length}-${struck}`}
          aria-hidden="true"
          className="absolute top-[47%] left-1/2 flex -translate-x-1/2"
          animate={struck ? { y: [0, -18, 0] } : { y: 0 }}
          transition={{ duration: 0.55 }}
        >
          {(['bobo', 'kaka', 'musa'] as const).map((who) => (
            <Player key={who} who={who} className="w-11" />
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
                d={`M50 88 ${step === 'aim' ? aimSweep : aim} 30`}
                stroke="#ffd23f"
                strokeWidth="3"
                strokeDasharray="6 7"
                vectorEffect="non-scaling-stroke"
              />
            </svg>
            <span
              aria-hidden="true"
              className="absolute top-[30%] size-8 -translate-1/2 rounded-full border-[3px] border-referee bg-referee/25"
              style={{ left: `${step === 'aim' ? aimSweep : aim}%` }}
            />
          </>
        )}
        <motion.div
          key={results.length + (struck ? 'shot' : 'set')}
          className="absolute z-20 -ml-5 size-10"
          initial={{ left: '50%', top: '84%', scale: 1 }}
          animate={struck ? ballTarget : { left: '50%', top: '84%' }}
          transition={{ duration: 0.55, ease: 'easeOut' }}
        >
          <Football className="size-full drop-shadow-lg" spin={struck ? 540 : 0} spinSeconds={0.55} />
        </motion.div>
        {last ? (
          <Flash key={results.length} text={WORDS[last][0]} isGood={last === 'goal'} delay={0.45} />
        ) : null}
      </Stadium>

      <PowerMeter value={step === 'power' ? powerSweep : step === 'struck' ? power : 0} />
      <p role="status" className="mt-2 flex justify-between font-semibold">
        <span>{last ? WORDS[last][0] : ''}</span>
        <span className="tabular-nums">
          {goals} goals · kick {Math.min(results.length + (step === 'struck' ? 0 : 1), KICKS)} of {KICKS}
        </span>
      </p>
      <Attempts results={results.map((result) => result === 'goal')} total={KICKS} />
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
        <Button size="lg" className="mt-3 w-full" onClick={act}>
          {step === 'aim' ? 'Set aim' : step === 'power' ? 'Shoot' : 'Next kick'}
        </Button>
      )}
    </GameShell>
  );
};
