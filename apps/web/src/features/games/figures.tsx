'use client';

import { clubByName, DEFAULT_OUTFIT, HAIR_COLOURS, SKIN_TONES, type Outfit } from '@hunch/scoring';
import { motion } from 'motion/react';
import { useEffect, useState, type CSSProperties } from 'react';
import { useProfileQuery } from '@/lib/data/queries';
import { cn } from '@/lib/cn';
import { AvatarFigure } from '@/features/profile/avatar-figure';
import { CAST, type CharacterId } from './characters';

const bob = (isRunning: boolean) =>
  isRunning
    ? { animate: { y: [0, -4, 0], rotate: [-3, 3, -3] }, transition: { repeat: Infinity, duration: 0.42 } }
    : { animate: { y: 0, rotate: 0 } };

/** A member of the cast, standing on the pitch. */
export const Player = ({
  who,
  className,
  isRunning = false,
  pose,
}: {
  readonly who: CharacterId;
  readonly className?: string;
  readonly isRunning?: boolean;
  /** An arm pose from the wardrobe, such as 'ps-wall' for a defender in the wall. */
  readonly pose?: string;
}) => (
  <span aria-hidden="true" className={cn('relative block w-14', className)}>
    <motion.span className="block origin-bottom" {...bob(isRunning)}>
      <AvatarFigure
        outfit={{ ...CAST[who].outfit, backdrop: 'bg-none', ...(pose ? { pose } : {}) }}
        clubColour={CAST[who].colour}
        className="block aspect-[4/5] w-full"
      />
    </motion.span>
  </span>
);

export type Pose = 'stand' | 'run' | 'kick';

const FALLBACK_CLUB_COLOUR = '#0d5c3a';

/** The arm poses that make a running or kicking figure swing its arms. */
const RUN_ARMS = ['ps-fist', 'ps-relaxed'] as const;

/** Switches between a few poses on a timer, so a figure's arms keep moving. */
const useCycle = <T,>(options: readonly T[], ms: number, isOn: boolean): T => {
  const [index, setIndex] = useState(0);
  useEffect(() => {
    if (!isOn || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const timer = window.setInterval(() => setIndex((value) => value + 1), ms);
    return () => window.clearInterval(timer);
  }, [isOn, ms]);
  return options[(isOn ? index : 0) % options.length] as T;
};

/**
 * You, in your own character, shown with a run-up and a kick: leaning in as you run, arms
 * swinging, then rocking back and hopping through the ball.
 */
export const Runner = ({
  className,
  isRunning,
  pose = isRunning ? 'run' : 'stand',
}: {
  readonly className?: string;
  readonly isRunning: boolean;
  readonly pose?: Pose;
}) => {
  const { data: profile } = useProfileQuery();
  const arms = useCycle(RUN_ARMS, 170, pose === 'run');
  const outfit = {
    ...(profile?.outfit ?? DEFAULT_OUTFIT),
    backdrop: 'bg-none',
    pose: pose === 'run' ? arms : pose === 'kick' ? 'ps-cheer' : 'ps-relaxed',
  };
  const motionFor = {
    stand: { rotate: 0, y: 0, x: 0 },
    run: { rotate: [4, 9, 4], y: [0, -5, 0], x: 0 },
    kick: { rotate: -14, y: [0, -12, -4], x: 4 },
  }[pose];
  return (
    <span aria-hidden="true" className={cn('relative block w-14', className)}>
      <motion.span
        className="block origin-bottom"
        animate={motionFor}
        transition={
          pose === 'run' ? { repeat: Infinity, duration: 0.34 } : { duration: 0.18, ease: 'easeOut' }
        }
      >
        <AvatarFigure
          outfit={outfit}
          view="back"
          clubColour={clubByName(profile?.favouriteClub ?? '')?.colour ?? FALLBACK_CLUB_COLOUR}
          className="block aspect-[4/5] w-full"
        />
      </motion.span>
    </span>
  );
};

const pickOne = <T,>(options: readonly T[]): T => options[Math.floor(Math.random() * options.length)] as T;

/** A different keeper each time: skin, hair and hair colour are drawn at random. */
const randomKeeperLook = (): Partial<Outfit> => ({
  skin: pickOne(SKIN_TONES).id,
  hair: pickOne(['hs-buzz', 'hs-fade', 'hs-afro', 'hs-locs', 'hs-braids', 'hs-bald', 'hs-curly']),
  hairColour: pickOne(HAIR_COLOURS).id,
});

/** Arms down most of the time, now and then a hand or both go up, slowly, and come back down. */
const useIdleArms = (isOn: boolean): string => {
  const [pose, setPose] = useState('ps-fist');
  useEffect(() => {
    if (!isOn || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let timer = 0;
    const wait = () => {
      timer = window.setTimeout(
        () => {
          setPose(pickOne(['ps-wave', 'ps-cheer', 'ps-wave']));
          timer = window.setTimeout(() => {
            setPose('ps-fist');
            wait();
          }, 1100);
        },
        3500 + Math.random() * 4500,
      );
    };
    wait();
    return () => window.clearTimeout(timer);
  }, [isOn]);
  return isOn ? pose : 'ps-fist';
};

/** The goalkeeper in gloves, a new face every time. He stands still, lifts a hand now and then, and throws his arms wide when he dives. */
export const GoalKeeper = ({
  className,
  isDiving = false,
}: {
  readonly className?: string;
  readonly isDiving?: boolean;
}) => {
  const [look, setLook] = useState<Partial<Outfit>>({});
  // Chosen after mount, so the server and the first client render match.
  useEffect(() => setLook(randomKeeperLook()), []);
  const idle = useIdleArms(!isDiving);
  return (
    <span
      aria-hidden="true"
      className={cn('relative block w-14', className)}
      style={{ '--arm-ms': isDiving ? '220ms' : '800ms' } as CSSProperties}
    >
      <motion.span
        className="block origin-bottom"
        animate={isDiving ? { y: [0, -8, -2] } : { y: 0 }}
        transition={{ duration: 0.35, ease: 'easeOut' }}
      >
        <AvatarFigure
          outfit={{ ...CAST.keeper.outfit, ...look, backdrop: 'bg-none', pose: isDiving ? 'ps-cheer' : idle }}
          clubColour={CAST.keeper.colour}
          className="block aspect-[4/5] w-full"
        />
      </motion.span>
    </span>
  );
};

/** How long the run-up takes before the ball is struck. */
export const RUN_UP_MS = 550;

/**
 * You at the bottom of the frame, half out of shot until you take the kick, then
 * running up to the ball in the middle.
 */
export const KickTaker = ({ pose }: { readonly pose: Pose }) => {
  const isAway = pose === 'stand';
  return (
    <motion.div
      className="pointer-events-none absolute bottom-0 left-1/2 z-10 -ml-[4.5rem] w-[4.5rem] sm:-ml-24 sm:w-24"
      initial={false}
      animate={isAway ? { x: -20, y: '46%', scale: 1.1 } : { x: 30, y: '-12%', scale: 0.9 }}
      transition={{ duration: isAway ? 0.3 : RUN_UP_MS / 1000, ease: 'easeIn' }}
    >
      <Runner isRunning={pose === 'run'} pose={pose} className="w-full" />
    </motion.div>
  );
};

/** A keeper's glove. */
export const Glove = ({ className }: { readonly className?: string }) => (
  <svg viewBox="0 0 40 44" className={className} aria-hidden="true">
    <path
      d="M9 27 4 19q0-4 4-3l4 5V7q3-4 5 0v11V4q3-4 6 0v14V6q3-4 6 0v14l1-9q4-3 5 1l-2 18q-2 7-7 8H16q-5-2-7-11z"
      fill="#fff"
      stroke="#14141a"
      strokeWidth="2"
      strokeLinejoin="round"
    />
    <path d="M14 36h17v6H16z" fill="#ffd23f" stroke="#14141a" strokeWidth="2" strokeLinejoin="round" />
  </svg>
);
