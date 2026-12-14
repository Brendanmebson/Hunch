'use client';

import { motion } from 'motion/react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/cn';
import { CharacterLine } from './characters';
import { Flash, Ripple, Scoreboard } from './effects';
import { Glove, Player } from './figures';
import { Football } from './football-art';
import { GameOver } from './game-over';
import { GameShell } from './game-shell';
import { Goal, Stadium } from './scene';
import { buzz, sounds } from './sound';
import { useFinishGame } from './use-finish-game';

const SHOTS = 10;
/** Six spots in the goal, three across and two up. */
const SPOTS = [
  { name: 'Top left', left: '24%', top: '22%' },
  { name: 'Top middle', left: '50%', top: '22%' },
  { name: 'Top right', left: '76%', top: '22%' },
  { name: 'Low left', left: '24%', top: '52%' },
  { name: 'Low middle', left: '50%', top: '52%' },
  { name: 'Low right', left: '76%', top: '52%' },
] as const;
/** The first shot takes this long to arrive; each one after is quicker. */
const FIRST_FLIGHT_MS = 1400;
const QUICKER_MS = 80;
const BETWEEN_MS = 800;

const flightMs = (shot: number): number => FIRST_FLIGHT_MS - shot * QUICKER_MS;

type Shot = { readonly target: number; readonly saved: boolean | null };

/** You're in goal. Tap where the ball is heading before it gets there. */
export const SavesGame = () => {
  const [shots, setShots] = useState<readonly Shot[]>([]);
  const [glove, setGlove] = useState<number | null>(null);
  const gloveRef = useRef<number | null>(null);
  const finish = useFinishGame('saves');
  const current = shots.at(-1);
  const saves = shots.filter((shot) => shot.saved).length;
  const isFlying = current?.saved === null;
  const isOver = shots.length === SHOTS && !isFlying;

  const shoot = useCallback(() => {
    gloveRef.current = null;
    setGlove(null);
    sounds.kick();
    setShots((list) => [...list, { target: Math.floor(Math.random() * SPOTS.length), saved: null }]);
  }, []);

  useEffect(() => {
    if (!current) return;
    if (current.saved === null) {
      const arrive = setTimeout(
        () => {
          const saved = gloveRef.current === current.target;
          if (saved) {
            sounds.block();
            sounds.cheer(0.05);
          } else sounds.groan();
          buzz(saved ? [30, 60, 90] : 120);
          setShots((list) => [...list.slice(0, -1), { ...current, saved }]);
        },
        flightMs(shots.length - 1),
      );
      return () => clearTimeout(arrive);
    }
    if (shots.length < SHOTS) {
      const next = setTimeout(shoot, BETWEEN_MS);
      return () => clearTimeout(next);
    }
    finish(shots.filter((shot) => shot.saved).length);
    return undefined;
  }, [current, shots, shoot, finish]);

  const dive = (spot: number) => {
    // One dive a shot.
    if (!isFlying || gloveRef.current !== null) return;
    gloveRef.current = spot;
    setGlove(spot);
    sounds.tap();
  };

  const line = !current
    ? 'I never miss. Put your gloves on.'
    : isFlying
      ? 'Catch this one!'
      : current.saved
        ? 'What?! How did you get that?'
        : 'Ha! Fetch it from the net.';

  return (
    <GameShell
      game="saves"
      title="Goalkeeper"
      note="Ten shots. Stop as many as you can."
      steps={[
        'Press Start. Tunde shoots at one of six spots.',
        'Watch the ball and tap that spot before it arrives. You get one dive a shot.',
        'The shots get quicker.',
      ]}
    >
      <CharacterLine who="tunde" line={line} />
      <Stadium horizon={70} className="h-72">
        <Goal
          className="inset-x-7 top-4 bottom-[28%] sm:inset-x-10"
          hit={current?.saved === false ? shots.length : 0}
        />
        {/* Tunde steps into every shot. */}
        <motion.div
          key={`striker-${shots.length}`}
          className="absolute bottom-0 left-[24%] z-10 w-14 sm:w-16"
          initial={{ x: -18 }}
          animate={{ x: current ? 14 : -18 }}
          transition={{ duration: 0.2 }}
        >
          <Player who="tunde" className="w-full" />
        </motion.div>
        {SPOTS.map((spot, index) => (
          <button
            key={spot.name}
            type="button"
            aria-label={`Dive ${spot.name.toLowerCase()}`}
            onPointerDown={() => dive(index)}
            onClick={(event) => event.detail === 0 && dive(index)}
            className={cn(
              'absolute z-10 grid size-14 sm:size-16 -translate-1/2 touch-none place-items-center rounded-full border-2 border-white/15 bg-[radial-gradient(circle,rgb(255_255_255/0.22)_0_5px,transparent_6px)] transition-[border-color,background-color,transform] active:scale-90',
              isFlying && 'border-white/45 hover:border-referee',
              glove === index && 'border-referee bg-referee/40',
            )}
            style={{ left: spot.left, top: spot.top }}
          >
            {glove === index ? (
              <motion.span initial={{ scale: 0.4 }} animate={{ scale: 1 }} className="flex">
                <Glove className="w-7 sm:w-8" />
                <Glove className="-ml-1.5 w-7 -scale-x-100 sm:w-8" />
              </motion.span>
            ) : null}
          </button>
        ))}
        {current ? (
          <motion.div
            key={shots.length}
            className="pointer-events-none absolute z-20 -mt-3.5 -ml-3.5 size-7 sm:-mt-4.5 sm:-ml-4.5 sm:size-9"
            initial={{ left: '50%', top: '94%', scale: 1.4 }}
            animate={{
              left: SPOTS[current.target]?.left ?? '50%',
              top: SPOTS[current.target]?.top ?? '50%',
              scale: 0.8,
            }}
            transition={{ duration: flightMs(shots.length - 1) / 1000, ease: 'linear' }}
          >
            <Football
              className="size-full drop-shadow-lg"
              spin={720}
              spinSeconds={flightMs(shots.length - 1) / 1000}
            />
          </motion.div>
        ) : null}
        {current && current.saved === true ? (
          <Ripple
            key={`stop-${shots.length}`}
            x={SPOTS[current.target]?.left ?? '50%'}
            y={SPOTS[current.target]?.top ?? '50%'}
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
      </Stadium>
      <Scoreboard
        message={
          !current ? 'Ready?' : current.saved === null ? 'Incoming!' : current.saved ? 'Saved!' : 'Goal!'
        }
        detail={`${saves} saved · shot ${shots.length} of ${SHOTS}`}
        results={shots.flatMap((shot) => (shot.saved === null ? [] : [shot.saved]))}
        total={SHOTS}
      />
      {isOver ? (
        <GameOver
          headline={`I saved ${saves} of ${SHOTS}`}
          game="goalkeeper"
          onReplay={() => {
            setShots([]);
            setGlove(null);
          }}
        />
      ) : shots.length ? null : (
        <Button
          size="lg"
          className="mt-3 w-full"
          onClick={() => {
            sounds.whistle();
            shoot();
          }}
        >
          Start
        </Button>
      )}
    </GameShell>
  );
};
