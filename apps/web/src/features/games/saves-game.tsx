'use client';

import { motion } from 'motion/react';
import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/cn';
import { CharacterLine } from './characters';
import { Flash, Ripple, Scoreboard } from './effects';
import { Lives, ModeSwitch, useLives } from './endless';
import {
  arrivalScale,
  FieldBall,
  FieldKeeper,
  FieldScene,
  GOAL_BOX,
  inGoal,
  makeLens,
  PENALTY_SPOT_M,
  Standing,
} from './field';
import { Glove, Player } from './figures';
import { GameOver } from './game-over';
import { useGameStore } from './game-store';
import { GameControls, GameShell } from './game-shell';
import { buzz, sounds } from './sound';
import { useFinishGame } from './use-finish-game';
import { useLater } from './use-later';

const SHOTS = 10;
/** Six spots in the goal, three across and two up. */
const SPOTS = [
  { name: 'Top left', across: -0.667, up: 0.75 },
  { name: 'Top middle', across: 0, up: 0.75 },
  { name: 'Top right', across: 0.667, up: 0.75 },
  { name: 'Low left', across: -0.667, up: 0.25 },
  { name: 'Low middle', across: 0, up: 0.25 },
  { name: 'Low right', across: 0.667, up: 0.25 },
] as const;
/** Same camera as the penalty shootout: the ball starts on the spot, 11 m out. */
const LENS = makeLens(36);
const BALL_FROM_TOP = LENS.y(PENALTY_SPOT_M);
const ARRIVAL = arrivalScale(LENS, PENALTY_SPOT_M);
/** How long the ball takes to arrive. Fixed: the result is luck, not reflexes. */
const FLIGHT_MS = 900;
const BETWEEN_MS = 900;

type Shot = { readonly target: number; readonly saved: boolean | null };

const pick = <T,>(options: readonly T[]): T => options[Math.floor(Math.random() * options.length)] as T;
const START_LINES = [
  'I never miss. Put your gloves on.',
  'Guess right, if you can.',
  'Read my mind, keeper.',
] as const;
const SAVE_LINES = ['What?! How did you get that?', 'Lucky hands!', 'Okay, you read me.'] as const;
const GOAL_LINES = ['Ha! Fetch it from the net.', 'Wrong way, keeper!', 'Not even close.'] as const;

/** You're in goal. Pick where you think the ball is going, confirm, then the shot is taken at random. */
export const SavesGame = () => {
  const [shots, setShots] = useState<readonly Shot[]>([]);
  const [glove, setGlove] = useState<number | null>(null);
  const [started, setStarted] = useState(false);
  const [talk, setTalk] = useState<string>(() => pick(START_LINES));
  const [isEndless, setEndless] = useState(false);
  const lives = useLives();
  const finish = useFinishGame('saves');
  const later = useLater();
  const current = shots.at(-1);
  const saves = shots.filter((shot) => shot.saved).length;
  const isFlying = current?.saved === null;
  // Endless goes on past ten shots, until the third goal is let in.
  const isOver = isEndless ? lives.isOut && !isFlying : shots.length === SHOTS && !isFlying;
  /** Waiting for you to pick a spot and confirm. */
  const isPicking = started && !isFlying && !isOver && (!current || current.saved !== null);
  const [isBetween, setIsBetween] = useState(false);
  const canPick = isPicking && !isBetween;

  const diveSpot = glove !== null && (isFlying || isBetween) ? (SPOTS[glove] ?? null) : null;

  const confirm = () => {
    if (!canPick || glove === null) return;
    const picked = glove;
    sounds.kick();
    const target = Math.floor(Math.random() * SPOTS.length);
    setShots((list) => [...list, { target, saved: null }]);
    later(FLIGHT_MS, () => {
      const saved = picked === target;
      if (saved) {
        sounds.block();
        sounds.cheer(0.05);
      } else sounds.groan();
      buzz(saved ? [30, 60, 90] : 120);
      setTalk(pick(saved ? SAVE_LINES : GOAL_LINES));
      if (isEndless && !saved) {
        lives.lose();
        if (lives.isLast) useGameStore.getState().recordEndlessRun('saves', saves);
      }
      setShots((list) => [...list.slice(0, -1), { target, saved }]);
      setIsBetween(true);
      later(BETWEEN_MS, () => {
        setIsBetween(false);
        setGlove(null);
      });
    });
  };

  useEffect(() => {
    if (isOver && !isEndless) finish(saves);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOver]);

  const dive = (spot: number) => {
    if (!canPick) return;
    setGlove(spot);
    sounds.tap();
  };

  return (
    <GameShell
      game="saves"
      title="Goalkeeper"
      note={isEndless ? 'Endless: three goals and you’re out.' : 'Ten shots. Stop as many as you can.'}
      steps={[
        'Press Start, then tap the spot where you think the ball will go.',
        'Press Confirm. Tunde then shoots at a random spot. Guess right and you save it.',
        'It’s pure luck: he doesn’t aim to beat you.',
      ]}
    >
      <CharacterLine who="tunde" line={talk} />
      <ModeSwitch
        game="saves"
        isEndless={isEndless}
        isLocked={started}
        onChange={setEndless}
        endlessNote="Three lives: every goal you let in costs one."
      />
      <FieldScene lens={LENS} spot={PENALTY_SPOT_M} hit={current?.saved === false ? shots.length : 0}>
        <FieldKeeper lens={LENS} dive={diveSpot} />
        {/* Tunde steps into every shot. */}
        <Standing lens={LENS} z={PENALTY_SPOT_M + 1.2} metres={-1.4} className="z-10">
          <motion.div
            key={`striker-${shots.length}`}
            initial={{ x: '-30%' }}
            animate={{ x: current ? '10%' : '-30%' }}
            transition={{ duration: 0.2 }}
          >
            <Player who="tunde" className="w-full" />
          </motion.div>
        </Standing>
        {/* The goal is tiled into six cells to tap. There are bigger buttons under the pitch too. */}
        {SPOTS.map((spot, index) => {
          const at = inGoal(spot.across, spot.up);
          return (
            <button
              key={spot.name}
              type="button"
              aria-label={`Dive ${spot.name.toLowerCase()}`}
              onClick={() => dive(index)}
              className={cn(
                'absolute z-10 grid place-items-center border border-white/15 transition-colors',
                canPick && 'border-white/40 hover:bg-white/10',
                glove === index && 'bg-referee/35',
              )}
              style={{
                left: `${GOAL_BOX.left + ((spot.across + 1) / 2) * GOAL_BOX.width - GOAL_BOX.width / 6}%`,
                width: `${GOAL_BOX.width / 3}%`,
                top: `${at.top - GOAL_BOX.height / 4}%`,
                height: `${GOAL_BOX.height / 2}%`,
              }}
            >
              {glove === index ? (
                <motion.span initial={{ scale: 0.4 }} animate={{ scale: 1 }} className="flex">
                  <Glove className="w-4 sm:w-6" />
                  <Glove className="-ml-1 w-4 -scale-x-100 sm:w-6" />
                </motion.span>
              ) : null}
            </button>
          );
        })}
        {current && !canPick ? (
          <FieldBall
            key={shots.length}
            lens={LENS}
            z={PENALTY_SPOT_M}
            spin={720}
            initial={{ left: '50%', top: `${BALL_FROM_TOP}%`, scale: 1 }}
            animate={{
              left: `${inGoal(SPOTS[current.target]?.across ?? 0, SPOTS[current.target]?.up ?? 0.5).left}%`,
              top: `${inGoal(SPOTS[current.target]?.across ?? 0, SPOTS[current.target]?.up ?? 0.5).top}%`,
              scale: ARRIVAL,
            }}
            transition={{ duration: FLIGHT_MS / 1000, ease: 'linear' }}
          />
        ) : null}
        {current && current.saved === true ? (
          <Ripple
            key={`stop-${shots.length}`}
            x={`${inGoal(SPOTS[current.target]?.across ?? 0, SPOTS[current.target]?.up ?? 0.5).left}%`}
            y={`${inGoal(SPOTS[current.target]?.across ?? 0, SPOTS[current.target]?.up ?? 0.5).top}%`}
          />
        ) : null}
        {current && current.saved !== null ? (
          <Flash
            key={`flash-${shots.length}`}
            text={current.saved ? 'Saved!' : 'Goal!'}
            isGood={current.saved}
            delay={0}
          />
        ) : null}
      </FieldScene>
      <Scoreboard
        message={
          !started
            ? 'Ready?'
            : !current || (current.saved !== null && !isBetween)
              ? 'Pick a spot'
              : current.saved === null
                ? 'Incoming!'
                : current.saved
                  ? 'Saved!'
                  : 'Goal!'
        }
        detail={isEndless ? `${saves} saved in a row` : `${saves} saved · shot ${shots.length} of ${SHOTS}`}
        results={shots.flatMap((shot) => (shot.saved === null ? [] : [shot.saved])).slice(-SHOTS)}
        total={SHOTS}
      />
      {isEndless && started && !isOver ? (
        <p className="mt-2 flex justify-start">
          <Lives left={lives.left} />
        </p>
      ) : null}
      {isOver ? (
        <GameOver
          headline={isEndless ? `I saved ${saves} shots on endless goalkeeper` : `I saved ${saves} of ${SHOTS}`}
          game="goalkeeper"
          gameId="saves"
          score={saves}
          onReplay={() => {
            setShots([]);
            lives.reset();
            setGlove(null);
            setTalk(pick(START_LINES));
          }}
        />
      ) : !started ? (
        <GameControls>
          <Button
            size="lg"
            className="w-full"
            onClick={() => {
              sounds.whistle();
              setStarted(true);
            }}
          >
            Start
          </Button>
        </GameControls>
      ) : (
        <GameControls>
          <div className="mb-2 grid grid-cols-3 gap-1.5">
            {SPOTS.map((spot, index) => (
              <button
                key={spot.name}
                type="button"
                disabled={!canPick}
                aria-pressed={glove === index}
                onClick={() => dive(index)}
                className={cn(
                  'min-h-11 rounded-lg border-b-4 border-black/35 bg-pitch text-small font-semibold text-chalk transition-transform active:translate-y-0.5 disabled:opacity-60',
                  glove === index && 'ring-4 ring-referee',
                )}
              >
                {spot.name}
              </button>
            ))}
          </div>
          <Button size="lg" className="w-full" disabled={!canPick || glove === null} onClick={confirm}>
            {isFlying || isBetween ? 'Shot taken…' : glove === null ? 'Tap a spot to dive' : 'Confirm'}
          </Button>
        </GameControls>
      )}
    </GameShell>
  );
};
