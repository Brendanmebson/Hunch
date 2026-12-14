'use client';

import { ArrowUp, ArrowUpLeft, ArrowUpRight } from 'lucide-react';
import { motion } from 'motion/react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/cn';
import { Flash, Ripple, Scoreboard } from './effects';
import { KickTaker, RUN_UP_MS, type Pose } from './figures';
import { Football } from './football-art';
import { CharacterLine } from './characters';
import { GameOver } from './game-over';
import { GameShell } from './game-shell';
import { Keeper } from './keeper-art';
import { Goal, Stadium } from './scene';
import { buzz, sounds } from './sound';
import { useFinishGame } from './use-finish-game';
import { useLater } from './use-later';

const KICKS = 5;
const SIDES = ['Left', 'Middle', 'Right'] as const;
/** Across the pitch, where a shot to each side ends up. The goal runs from 18% to 82%. */
const SPOTS = ['28%', '50%', '72%'] as const;
const ARROWS = [ArrowUpLeft, ArrowUp, ArrowUpRight] as const;
/** Where the keeper ends up: flat to either side, or up in the middle. */
const DIVES = [
  { left: '29%', rotate: -55, y: -6 },
  { left: '50%', rotate: 0, y: -10 },
  { left: '71%', rotate: 55, y: -6 },
] as const;
const READY = { left: '50%', rotate: 0, y: 0 } as const;
/** How long the result stays up before the ball goes back on the spot. */
const RESET_MS = 1700;

type Kick = { readonly shot: number; readonly dive: number };
/** Choosing a side, running up, then watching where it went. */
type Phase = 'choose' | 'run' | 'struck';

const isGoal = (kick: Kick): boolean => kick.shot !== kick.dive;

/** Five penalties. Pick a side, confirm it, and the keeper dives at random. */
export const PenaltyGame = () => {
  const [kicks, setKicks] = useState<readonly Kick[]>([]);
  const [phase, setPhase] = useState<Phase>('choose');
  const [choice, setChoice] = useState<number | null>(null);
  const later = useLater();
  const finish = useFinishGame('penalties');
  const last = kicks.at(-1);
  /** The kick on screen now: none once the ball is back on the spot. */
  const live = phase === 'struck' ? last : undefined;
  const goals = kicks.filter(isGoal).length;
  const isOver = kicks.length >= KICKS && phase === 'choose';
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
    if (scored) sounds.cheer(0.4);
    else {
      sounds.block(0.4);
      sounds.groan(0.5);
    }
    buzz(scored ? [30, 60, 90] : 40);
    setKicks(next);
    setPhase('struck');
    if (next.length === KICKS) finish(next.filter(isGoal).length);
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
        'The keeper chooses a side at the same moment. Send it where they don’t go.',
        'You get five kicks. Score all five for the side quest.',
      ]}
    >
      <CharacterLine
        who="musa"
        line={!last ? 'Try your luck.' : isGoal(last) ? 'Lucky. Do it again.' : 'Not today, my friend!'}
      />
      <Stadium horizon={44} className="h-80">
        <Goal
          className="top-[22%] bottom-[53%] left-[18%] right-[18%]"
          hit={live && isGoal(live) ? kicks.length : 0}
        />
        {/* The goal is split in three, so you can also aim by tapping it. */}
        {SIDES.map((side, index) => (
          <button
            key={side}
            type="button"
            aria-label={`Aim ${side.toLowerCase()}`}
            aria-pressed={choice === index}
            onClick={() => choose(index)}
            className="absolute top-[22%] bottom-[53%] z-20 w-[21.33%]"
            style={{ left: `${18 + index * 21.33}%` }}
          />
        ))}
        <span
          aria-hidden="true"
          className="absolute bottom-[13%] left-1/2 h-1.5 w-3 -translate-x-1/2 rounded-[50%] bg-white/90"
        />
        {phase !== 'struck' && choice !== null ? (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-[36%] size-7 -translate-1/2 rounded-full border-[3px] border-referee bg-referee/25"
            style={{ left: SPOTS[choice] }}
          />
        ) : null}

        <motion.div
          className="absolute bottom-[52%] -ml-6 w-12"
          initial={false}
          animate={(live && DIVES[live.dive]) || READY}
          transition={{ duration: 0.35, ease: 'easeOut' }}
        >
          <Keeper className="w-full" />
        </motion.div>

        <KickTaker pose={pose} />

        {live ? <Ripple key={`strike-${kicks.length}`} x="50%" y="84%" /> : null}

        <motion.div
          key={`ball-${kicks.length}-${phase === 'struck'}`}
          className="absolute -ml-3.5 size-7"
          initial={{ left: '50%', bottom: '14%', scale: 1 }}
          animate={
            live
              ? {
                  left: SPOTS[live.shot] ?? '50%',
                  // A save stops at the gloves; a goal carries on into the net.
                  bottom: isGoal(live) ? '63%' : '58%',
                  scale: 0.65,
                }
              : { left: '50%', bottom: '14%', scale: 1 }
          }
          transition={{ duration: 0.45, ease: 'easeOut' }}
        >
          <Football className="size-full drop-shadow-lg" spin={live ? 540 : 0} />
        </motion.div>
        {live ? (
          <Flash
            key={`flash-${kicks.length}`}
            text={isGoal(live) ? 'Goal!' : 'Saved!'}
            isGood={isGoal(live)}
          />
        ) : null}
      </Stadium>

      <Scoreboard
        message={live ? (isGoal(live) ? 'Goal!' : 'Saved!') : `Kick ${Math.min(kicks.length + 1, KICKS)}`}
        detail={`${goals} of ${kicks.length} scored`}
        results={kicks.map(isGoal)}
        total={KICKS}
      />

      {isOver ? (
        <GameOver
          headline={`I scored ${goals} of ${KICKS}`}
          game="penalty shootout"
          onReplay={() => setKicks([])}
        />
      ) : (
        <>
          <div className="mt-4 grid grid-cols-3 gap-2">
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
        </>
      )}
    </GameShell>
  );
};
