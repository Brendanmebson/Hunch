'use client';

import { motion } from 'motion/react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { CharacterLine } from './characters';
import { Flash, PowerMeter, Ripple, Scoreboard } from './effects';
import { arrivalScale, FieldBall, FieldScene, FieldShooter, GOAL_BOX, makeLens } from './field';
import { RUN_UP_MS, type Pose } from './figures';
import { GameOver } from './game-over';
import { GameControls, GameShell } from './game-shell';
import { buzz, sounds } from './sound';
import { useFinishGame } from './use-finish-game';
import { useLater } from './use-later';
import { useSweep } from './use-sweep';

const SHOTS = 5;
/** The power that hits the bar, and how far either side still counts. It narrows each shot. */
const SWEET = 70;
const FIRST_MARGIN = 9;
const PERIOD_MS = 1600;

/** A shot from 16 m, seen from a camera 36 m behind the goal line. */
const BALL_Z = 16;
const LENS = makeLens(36);
const BALL_FROM_TOP = LENS.y(BALL_Z);

/** Stop the power bar on the mark and rattle the crossbar. */
export const CrossbarGame = () => {
  const [shots, setShots] = useState<readonly number[]>([]);
  const [isAiming, setAiming] = useState(true);
  /** The power stopped on while you run up to the ball. */
  const [runUp, setRunUp] = useState<number | null>(null);
  const later = useLater();
  const finish = useFinishGame('crossbar');
  const margin = (index: number) => FIRST_MARGIN - index;
  const isHit = (power: number, index: number) => Math.abs(power - SWEET) <= margin(index);
  const hits = shots.filter(isHit).length;
  const isOver = shots.length >= SHOTS;
  const sweep = useSweep(isAiming && !isOver && runUp === null, PERIOD_MS - shots.length * 120);
  const last = isAiming && !isOver ? undefined : shots.at(-1);
  const lastHit = last !== undefined && isHit(last, shots.length - 1);
  const target = Math.min(shots.length, SHOTS - 1);

  const strike = (power: number) => {
    const next = [...shots, power];
    const hit = isHit(power, shots.length);
    sounds.kick();
    if (hit) {
      sounds.post(0.45);
      sounds.cheer(0.55);
    } else sounds.groan(0.55);
    buzz(hit ? [30, 60, 90] : 40);
    setShots(next);
    setRunUp(null);
    setAiming(false);
    if (next.length === SHOTS) finish(next.filter(isHit).length);
  };

  const act = () => {
    if (runUp !== null) return;
    if (!isAiming) {
      sounds.tap();
      return setAiming(true);
    }
    const power = sweep;
    sounds.tap();
    setRunUp(power);
    later(RUN_UP_MS, () => strike(power));
  };

  const pose: Pose = runUp !== null ? 'run' : last === undefined ? 'stand' : 'kick';
  /** How high up the pitch the ball ends, in percent from the top. The bar is at 22. */
  const endTop = (power: number) =>
    lastHit ? GOAL_BOX.top - 1 : Math.min(72, Math.max(3, GOAL_BOX.top - (power - SWEET) * 0.8));

  const line =
    last === undefined
      ? 'Bet you can’t hit the bar. I can, blindfolded.'
      : lastHit
        ? 'Kai! Right on the bar!'
        : last > SWEET
          ? 'Over! Softer.'
          : 'Too low. Give it more.';

  return (
    <GameShell
      game="crossbar"
      title="Crossbar challenge"
      note="Five shots at the bar."
      steps={[
        'Press Shoot while the power is on the white mark.',
        'The mark gets narrower and the bar moves faster with each shot.',
      ]}
    >
      <CharacterLine who="kaka" line={line} />
      <FieldScene lens={LENS}>
        <motion.div
          key={`bar-${shots.length}-${lastHit}`}
          className="pointer-events-none absolute z-[2]"
          style={{ left: `${GOAL_BOX.left}%`, width: `${GOAL_BOX.width}%`, top: `${GOAL_BOX.top}%` }}
          animate={lastHit ? { y: [0, -3, 2, -1, 0] } : { y: 0 }}
          transition={{ delay: 0.45, duration: 0.35 }}
        >
          <span className="block h-1.5 w-full rounded-sm bg-white shadow-sm" />
        </motion.div>
        <FieldShooter lens={LENS} z={BALL_Z} pose={pose} />
        <FieldBall
          key={`ball-${shots.length}-${last === undefined}`}
          lens={LENS}
          z={BALL_Z}
          spin={last === undefined ? 0 : 620}
          initial={{ left: '50%', top: `${BALL_FROM_TOP}%`, scale: 1 }}
          animate={
            last === undefined
              ? { top: `${BALL_FROM_TOP}%` }
              : { top: `${endTop(last)}%`, scale: arrivalScale(LENS, BALL_Z) }
          }
          transition={{ duration: 0.5, ease: 'easeOut' }}
        />
        {lastHit ? (
          <motion.div
            key={`ring-${shots.length}`}
            className="absolute inset-0"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.45, duration: 0.01 }}
          >
            <Ripple x="50%" y={`${GOAL_BOX.top + 1}%`} />
          </motion.div>
        ) : null}
        {last === undefined ? null : (
          <Flash
            key={`flash-${shots.length}`}
            text={lastHit ? 'Crossbar!' : 'Missed!'}
            isGood={lastHit}
            delay={0.45}
          />
        )}
      </FieldScene>

      <PowerMeter
        value={runUp ?? (isAiming && !isOver ? sweep : (shots.at(-1) ?? 0))}
        zone={{ from: SWEET - margin(target), width: margin(target) * 2 }}
      />
      <Scoreboard
        message={
          last === undefined ? `Shot ${Math.min(shots.length + 1, SHOTS)}` : lastHit ? 'Crossbar!' : 'Missed.'
        }
        detail={`${hits} hits · ${shots.length} of ${SHOTS} taken`}
        results={shots.map(isHit)}
        total={SHOTS}
      />
      {isOver ? (
        <GameOver
          headline={`I hit the bar ${hits} of ${SHOTS} times`}
          game="crossbar challenge"
          gameId="crossbar"
          score={hits}
          onReplay={() => {
            setShots([]);
            setAiming(true);
          }}
        />
      ) : (
        <GameControls>
          <Button size="lg" className="w-full" disabled={runUp !== null} onClick={act}>
            {isAiming ? 'Shoot' : 'Next shot'}
          </Button>
        </GameControls>
      )}
    </GameShell>
  );
};
