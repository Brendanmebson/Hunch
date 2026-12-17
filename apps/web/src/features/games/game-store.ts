'use client';

import type { GameId } from '@hunch/scoring';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

type GameStore = {
  readonly isMuted: boolean;
  /** The best score seen on this device, per game. */
  readonly best: Readonly<Partial<Record<GameId, number>>>;
  /** Longest endless penalty streak on this device. */
  readonly bestEndless: number;
  readonly recordEndless: (streak: number) => void;
  /** Longest endless run on this device, per game. Kept apart from the daily best: endless earns no coins. */
  readonly endlessBest: Readonly<Partial<Record<GameId, number>>>;
  readonly recordEndlessRun: (game: GameId, score: number) => void;
  readonly toggleMuted: () => void;
  readonly recordScore: (game: GameId, score: number) => void;
};

export const useGameStore = create<GameStore>()(
  persist(
    (set) => ({
      isMuted: false,
      best: {},
      bestEndless: 0,
      recordEndless: (streak) =>
        set((state) => (streak > state.bestEndless ? { bestEndless: streak } : state)),
      endlessBest: {},
      recordEndlessRun: (game, score) =>
        set((state) =>
          score > (state.endlessBest[game] ?? 0)
            ? { endlessBest: { ...state.endlessBest, [game]: score } }
            : state,
        ),
      toggleMuted: () => set((state) => ({ isMuted: !state.isMuted })),
      recordScore: (game, score) =>
        set((state) =>
          score > (state.best[game] ?? 0) ? { best: { ...state.best, [game]: score } } : state,
        ),
    }),
    // Loaded by GameShell after hydration, so the first client render matches the server.
    { name: 'hunch-games', skipHydration: true },
  ),
);
