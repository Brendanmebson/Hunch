'use client';

import { GAME_REWARD_COINS, GAME_RULES, type GameId } from '@hunch/scoring';
import { Trophy, Volume2, VolumeX } from 'lucide-react';
import { useEffect, type ReactNode } from 'react';
import { GameLayout } from './game-layout';
import { useGameStore } from './game-store';
import { HowToPlay } from './how-to-play';

/** Your best so far, and the sound switch. */
const GameBar = ({ game }: { readonly game: GameId }) => {
  const best = useGameStore((state) => state.best[game]);
  const isMuted = useGameStore((state) => state.isMuted);
  const toggleMuted = useGameStore((state) => state.toggleMuted);
  const Speaker = isMuted ? VolumeX : Volume2;

  useEffect(() => {
    void useGameStore.persist.rehydrate();
  }, []);

  return (
    <div className="mb-3 flex items-center justify-between gap-3">
      <p className="inline-flex min-h-11 items-center gap-2 rounded-full border border-line bg-surface px-4 text-small font-semibold">
        <Trophy aria-hidden="true" className="size-4 text-referee-deep" />
        Your best: <span className="tabular-nums">{best ?? '–'}</span>
      </p>
      <button
        type="button"
        aria-pressed={!isMuted}
        aria-label="Sound"
        onClick={toggleMuted}
        className="grid size-11 place-items-center rounded-full border border-line bg-surface hover:border-pick"
      >
        <Speaker aria-hidden="true" className="size-5" />
      </button>
    </div>
  );
};

/** The layout every mini game shares, with its instructions. */
export const GameShell = ({
  game,
  title,
  note,
  steps,
  children,
}: {
  readonly game: GameId;
  readonly title: string;
  readonly note: string;
  readonly steps: readonly string[];
  readonly children: ReactNode;
}) => (
  <GameLayout
    game={game}
    title={title}
    note={note}
    intro={
      <HowToPlay
        steps={[
          ...steps,
          `Score ${GAME_RULES[game].coinTarget} or more for ${GAME_REWARD_COINS} coins, once a day.`,
        ]}
      />
    }
  >
    {/* A pitch wider than this stops looking like one on a big screen. */}
    <div className="mx-auto w-full max-w-[46rem]">
      <GameBar game={game} />
      {children}
    </div>
  </GameLayout>
);
