'use client';

import { ArrowUp, ArrowUpLeft, ArrowUpRight } from 'lucide-react';
import { motion } from 'motion/react';
import { useState } from 'react';
import { PageHeader } from '@/components/page-header';
import { Attempts, Flash } from './effects';
import { Football } from './football-art';
import { CharacterLine } from './characters';
import { GameBoardPanel } from './game-board';
import { GameOver } from './game-over';
import { HowToPlay } from './how-to-play';
import { Keeper } from './keeper-art';
import { Goal, Stadium } from './scene';
import { useFinishGame } from './use-finish-game';

const KICKS = 5;
const SIDES = ['Left', 'Middle', 'Right'] as const;
const SPOTS = ['20%', '50%', '80%'] as const;
const ARROWS = [ArrowUpLeft, ArrowUp, ArrowUpRight] as const;
/** Where the keeper ends up: flat to either side, or up in the middle. */
const DIVES = [
  { left: '23%', rotate: -55, y: -16 },
  { left: '50%', rotate: 0, y: -18 },
  { left: '77%', rotate: 55, y: -16 },
] as const;

type Kick = { readonly shot: number; readonly dive: number };

const isGoal = (kick: Kick): boolean => kick.shot !== kick.dive;

/** Five penalties. Pick a side; the keeper dives at random. */
export const PenaltyGame = () => {
  const [kicks, setKicks] = useState<readonly Kick[]>([]);
  const finish = useFinishGame('penalties');
  const last = kicks.at(-1);
  const goals = kicks.filter(isGoal).length;
  const isOver = kicks.length >= KICKS;

  const shoot = (shot: number) => {
    if (isOver) return;
    const next = [...kicks, { shot, dive: Math.floor(Math.random() * SIDES.length) }];
    setKicks(next);
    if (next.length === KICKS) finish(next.filter(isGoal).length);
  };

  return (
    <section className="mx-auto max-w-[640px] px-4 pt-8 pb-24 sm:px-6">
      <PageHeader title="Penalty shootout">Five kicks against the keeper.</PageHeader>
      <HowToPlay
        steps={[
          'Choose Left, Middle or Right to take a kick.',
          'The keeper chooses a side at the same moment. Send it where they don’t go.',
          'You get five kicks. Score 3 or more for 2 coins, once a day, and all five for the side quest.',
        ]}
      />

      <CharacterLine
        who="musa"
        line={!last ? 'Try your luck.' : isGoal(last) ? 'Lucky. Do it again.' : 'Not today, my friend!'}
      />
      <Stadium horizon={70} className="h-64">
        <Goal className="inset-x-4 top-5 bottom-[4.5rem]" hit={last && isGoal(last) ? kicks.length : 0} />
        <span
          aria-hidden="true"
          className="absolute bottom-6 left-1/2 h-1.5 w-3 -translate-x-1/2 rounded-[50%] bg-white/90"
        />

        <motion.div
          key={`keeper-${kicks.length}`}
          className="absolute bottom-16 -ml-12 w-24"
          initial={{ left: '50%', rotate: 0, y: 0 }}
          animate={(last && DIVES[last.dive]) || { left: '50%', rotate: 0, y: 0 }}
          transition={{ duration: 0.4, ease: 'easeOut' }}
        >
          <Keeper className="w-full" />
        </motion.div>

        <motion.div
          key={`ball-${kicks.length}`}
          className="absolute -ml-5 size-10"
          initial={{ left: '50%', bottom: '0.75rem', scale: 1 }}
          animate={
            last
              ? {
                  left: SPOTS[last.shot] ?? '50%',
                  // A save stops at the gloves; a goal carries on into the net.
                  bottom: isGoal(last) ? '8.5rem' : '6.5rem',
                  scale: 0.7,
                }
              : { left: '50%', bottom: '0.75rem', scale: 1 }
          }
          transition={{ duration: 0.45, ease: 'easeOut' }}
        >
          <Football className="size-full drop-shadow-lg" spin={last ? 540 : 0} />
        </motion.div>
        {last ? (
          <Flash key={kicks.length} text={isGoal(last) ? 'Goal!' : 'Saved!'} isGood={isGoal(last)} />
        ) : null}
      </Stadium>

      <p role="status" className="mt-3 flex items-center justify-between gap-3 font-semibold">
        <span>{last ? (isGoal(last) ? 'Goal!' : 'Saved!') : 'Take your first kick.'}</span>
        <span className="tabular-nums">
          {goals} of {kicks.length} scored
        </span>
      </p>
      <Attempts results={kicks.map(isGoal)} total={KICKS} />

      {isOver ? (
        <GameOver
          headline={`I scored ${goals} of ${KICKS}`}
          game="penalty shootout"
          onReplay={() => setKicks([])}
        />
      ) : (
        <div className="mt-4 grid grid-cols-3 gap-2">
          {SIDES.map((side, index) => {
            const Arrow = ARROWS[index] ?? ArrowUp;
            return (
              <button
                key={side}
                type="button"
                onClick={() => shoot(index)}
                className="flex min-h-16 flex-col items-center justify-center rounded-xl border-b-4 border-black/35 bg-pitch font-display text-title font-bold text-chalk transition-transform active:translate-y-0.5 active:scale-[0.97]"
              >
                <Arrow aria-hidden="true" className="size-6 text-referee" />
                {side}
              </button>
            );
          })}
        </div>
      )}
      <GameBoardPanel game="penalties" />
    </section>
  );
};
