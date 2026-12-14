'use client';

import type { GameId } from '@hunch/scoring';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

type GameStore = {
  readonly isMuted: boolean;
  /** The best score seen on this device, per game. */
  readonly best: Readonly<Partial<Record<GameId, number>>>;
  readonly toggleMuted: () => void;
  readonly recordScore: (game: GameId, score: number) => void;
};

export const useGameStore = create<GameStore>()(
  persist(
    (set) => ({
      isMuted: false,
      best: {},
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
