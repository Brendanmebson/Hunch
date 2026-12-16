'use client';

import { motion } from 'motion/react';
import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';
import { GoalKeeper, RUN_UP_MS, Runner, type Pose } from './figures';
import { Football } from './football-art';
import { Goal, Stadium } from './scene';

/**
 * A pitch drawn to scale, seen from behind the player taking the kick.
 *
 * Real sizes (FIFA Laws of the Game): goal 7.32 m wide and 2.44 m high, penalty spot 11 m out,
 * six-yard line 5.5 m, penalty area 16.5 m, its arc 9.15 m from the spot, ball 22 cm, a free-kick
 * wall 9.15 m from the ball. A grown player is about 1.8 m and a keeper 1.85 m.
 *
 * The scene is a simple perspective: a camera `distance` metres behind the goal line, 2.5 m up.
 * Everything is placed by `lens`, which turns metres on the pitch into percent of the picture, so
 * a player, a ball and a post keep their real proportions at any screen size.
 */

export const GOAL_WIDTH_M = 7.32;
export const GOAL_HEIGHT_M = 2.44;
export const PENALTY_SPOT_M = 11;
export const SIX_YARD_M = 5.5;
export const PENALTY_AREA_M = 16.5;
export const ARC_RADIUS_M = 9.15;
export const WALL_DISTANCE_M = 9.15;
export const PLAYER_M = 1.8;
export const KEEPER_M = 1.85;
export const BALL_M = 0.22;

const CAMERA_HEIGHT_M = 2.5;
/** The picture is this much wider than tall. */
export const ASPECT = 1.6;
/** How much of the picture's width the goal takes up. Small enough to leave room for the pitch. */
const GOAL_WIDTH_PCT = 44;
const PCT_PER_M_AT_GOAL = GOAL_WIDTH_PCT / GOAL_WIDTH_M;
/** Where the goal line sits, in percent of the picture's width from the top. */
const GOAL_LINE_FROM_TOP_W = 31.25;
/** A figure's body is this many times its width (the drawing is 4:5, with feet just above its bottom edge). */
const BODY_PER_WIDTH = 1.125;

export type Lens = {
  /** Percent of the picture's width that one metre covers, at `z` metres out from the goal line. */
  readonly perMetre: (z: number) => number;
  /** Across the picture, in percent, for `metres` right of centre. */
  readonly x: (metres: number, z: number) => number;
  /** Down the picture, in percent of its height, for the ground at `z` metres out. */
  readonly y: (z: number) => number;
  /** A figure's drawn width, in percent of the picture's width, for a person `heightM` tall. */
  readonly figure: (heightM: number, z: number) => number;
  /** The ball's width, in percent. Never under 2.6, or it would be a dot on a phone. */
  readonly ball: (z: number) => number;
};

export const makeLens = (cameraDistance: number): Lens => {
  const perMetre = (z: number) => (PCT_PER_M_AT_GOAL * cameraDistance) / (cameraDistance - z);
  return {
    perMetre,
    x: (metres, z) => 50 + metres * perMetre(z),
    y: (z) => (GOAL_LINE_FROM_TOP_W + CAMERA_HEIGHT_M * (perMetre(z) - PCT_PER_M_AT_GOAL)) * ASPECT,
    figure: (heightM, z) => (heightM * perMetre(z)) / BODY_PER_WIDTH,
    ball: (z) => Math.max(2.6, BALL_M * perMetre(z)),
  };
};

/** The goal's frame in the picture, in percent. */
export const GOAL_BOX = {
  left: 50 - GOAL_WIDTH_PCT / 2,
  width: GOAL_WIDTH_PCT,
  top: (GOAL_LINE_FROM_TOP_W - GOAL_HEIGHT_M * PCT_PER_M_AT_GOAL) * ASPECT,
  height: GOAL_HEIGHT_M * PCT_PER_M_AT_GOAL * ASPECT,
  /** The line the keeper stands on. */
  floor: GOAL_LINE_FROM_TOP_W * ASPECT,
} as const;

/** A point in the goal: `across` from -1 (left post) to 1 (right post), `up` from 0 (grass) to 1 (bar). */
export const inGoal = (across: number, up: number) => ({
  left: 50 + across * (GOAL_BOX.width / 2),
  top: GOAL_BOX.floor - up * GOAL_BOX.height,
});

const MARKING = 'rgb(255 255 255 / 0.6)';

/** The goal line, the six-yard and penalty-area lines, the spot and the arc, to scale. */
const FieldLines = ({ lens, spot }: { readonly lens: Lens; readonly spot?: number | undefined }) => {
  /** Height in the picture's own units, where the viewBox is 100 wide and 100 / ASPECT tall. */
  const at = (z: number) => lens.y(z) / ASPECT;
  const across = (z: number) => `M0 ${at(z)}H100`;
  const arc: string[] = [];
  for (let degrees = -53; degrees <= 53; degrees += 2) {
    const turn = (degrees * Math.PI) / 180;
    const z = PENALTY_SPOT_M + ARC_RADIUS_M * Math.cos(turn);
    arc.push(`${arc.length ? 'L' : 'M'}${lens.x(ARC_RADIUS_M * Math.sin(turn), z)} ${at(z)}`);
  }
  return (
    <svg
      viewBox={`0 0 100 ${100 / ASPECT}`}
      preserveAspectRatio="none"
      className="size-full fill-none"
      stroke={MARKING}
    >
      <path
        vectorEffect="non-scaling-stroke"
        strokeWidth="2"
        d={[across(0), across(SIX_YARD_M), across(PENALTY_AREA_M), arc.join('')].join('')}
      />
      {spot === undefined ? null : (
        <ellipse
          cx="50"
          cy={at(spot)}
          rx={lens.ball(spot) * 0.5}
          ry={lens.ball(spot) * 0.2}
          fill={MARKING}
          stroke="none"
        />
      )}
    </svg>
  );
};

type FieldSceneProps = {
  readonly lens: Lens;
  /** Metres from the goal line to the spot to mark, if any. */
  readonly spot?: number;
  /** Bumped to make the net ripple. */
  readonly hit?: number;
  readonly className?: string;
  readonly children: ReactNode;
};

/** The stadium, with the goal and the lines in proportion. Games add their players and ball on top. */
export const FieldScene = ({ lens, spot, hit, className, children }: FieldSceneProps) => (
  <Stadium
    horizon={30}
    className={cn('aspect-[16/10]', className)}
    markings={<FieldLines lens={lens} spot={spot} />}
  >
    <Goal
      className="z-[1]"
      style={{
        left: `${GOAL_BOX.left}%`,
        width: `${GOAL_BOX.width}%`,
        top: `${GOAL_BOX.top}%`,
        height: `${GOAL_BOX.height}%`,
      }}
      hit={hit ?? 0}
    />
    {children}
  </Stadium>
);

/** Anything standing on the pitch: it's placed by its feet and sized from its real height. */
export const Standing = ({
  lens,
  z,
  metres = 0,
  heightM = PLAYER_M,
  className,
  children,
}: {
  readonly lens: Lens;
  readonly z: number;
  readonly metres?: number;
  readonly heightM?: number;
  readonly className?: string;
  readonly children: ReactNode;
}) => (
  <div
    className={cn('pointer-events-none absolute -translate-x-1/2 -translate-y-[96%]', className)}
    style={{ left: `${lens.x(metres, z)}%`, top: `${lens.y(z)}%`, width: `${lens.figure(heightM, z)}%` }}
  >
    {children}
  </div>
);

/** The ball, in its real size for how far out it is. Animate it with `left`, `top` and `scale`. */
export const FieldBall = ({
  lens,
  z,
  spin,
  className,
  ...motionProps
}: {
  readonly lens: Lens;
  readonly z: number;
  readonly spin: number;
  readonly className?: string;
} & Omit<React.ComponentProps<typeof motion.div>, 'children' | 'className' | 'style'>) => (
  <motion.div
    {...motionProps}
    className={cn('absolute z-20 aspect-square', className)}
    style={{ width: `${lens.ball(z)}%`, x: '-50%', y: '-80%' }}
  >
    <Football className="size-full drop-shadow-md" spin={spin} spinSeconds={0.5} />
  </motion.div>
);

/** How much smaller the ball is when it arrives at the goal than when it left. */
export const arrivalScale = (lens: Lens, fromZ: number): number => lens.perMetre(0) / lens.perMetre(fromZ);

const AT_REST = { x: -4, back: 4 } as const;
const AT_BALL = { x: -0.9, back: 0.8 } as const;

/**
 * You, seen from behind, lining up the kick: you wait off to one side, run across to the ball,
 * then swing through it. `z` is how far out the ball is.
 */
export const FieldShooter = ({
  lens,
  z,
  pose,
}: {
  readonly lens: Lens;
  readonly z: number;
  readonly pose: Pose;
}) => {
  const isAtBall = pose !== 'stand';
  const target = isAtBall ? AT_BALL : AT_REST;
  const standZ = z + target.back;
  return (
    <motion.div
      className="pointer-events-none absolute z-10"
      style={{ width: `${lens.figure(PLAYER_M, z + AT_BALL.back)}%`, x: '-50%', y: '-96%', originY: 0.96 }}
      initial={false}
      animate={{
        left: `${lens.x(target.x, standZ)}%`,
        top: `${lens.y(standZ)}%`,
        scale: lens.perMetre(standZ) / lens.perMetre(z + AT_BALL.back),
      }}
      transition={{ duration: isAtBall ? RUN_UP_MS / 1000 : 0.3, ease: 'easeIn' }}
    >
      <Runner isRunning={pose === 'run'} pose={pose} className="w-full" />
    </motion.div>
  );
};

/** The goalkeeper on his line, who throws himself at a point in the goal when `dive` is set. */
export const FieldKeeper = ({
  lens,
  dive,
}: {
  readonly lens: Lens;
  readonly dive?: { readonly across: number; readonly up: number } | null | undefined;
}) => {
  const aim = dive ? inGoal(dive.across, 0) : { left: 50, top: GOAL_BOX.floor };
  const lift = dive ? dive.up * GOAL_BOX.height * 0.35 : 0;
  return (
    <motion.div
      className="pointer-events-none absolute z-[5]"
      style={{ width: `${lens.figure(KEEPER_M, 0)}%`, x: '-50%', y: '-96%', originY: 0.96 }}
      initial={false}
      animate={{
        left: `${aim.left}%`,
        top: `${aim.top + 0.8 - lift}%`,
        rotate: dive ? Math.sign(dive.across) * 55 : 0,
      }}
      transition={{ duration: 0.4, ease: 'easeOut' }}
    >
      <GoalKeeper className="w-full" isDiving={Boolean(dive)} />
    </motion.div>
  );
};
