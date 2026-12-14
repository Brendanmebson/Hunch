'use client';

import type { GameId } from '@hunch/scoring';
import { useCallback } from 'react';
import { toast } from 'sonner';
import { useRecordGamePlayMutation } from '@/lib/data/queries';
import { useGameStore } from './game-store';

/** Saves a finished go and says so when it earned coins. */
export const useFinishGame = (game: GameId): ((score: number) => void) => {
  const { mutate } = useRecordGamePlayMutation();
  return useCallback(
    (score: number) => {
      const previous = useGameStore.getState().best[game];
      useGameStore.getState().recordScore(game, score);
      // Nothing to beat on the first go.
      if (previous !== undefined && score > previous) toast.success(`New best: ${score}`);
      mutate(
        { game, score },
        {
          onSuccess: (coins) => {
            if (coins) toast.success(`+${coins} coins`);
          },
        },
      );
    },
    [game, mutate],
  );
};
