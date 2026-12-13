'use client';

import type { GameId } from '@hunch/scoring';
import { useCallback } from 'react';
import { toast } from 'sonner';
import { useRecordGamePlayMutation } from '@/lib/data/queries';

/** Saves a finished go and says so when it earned coins. */
export const useFinishGame = (game: GameId): ((score: number) => void) => {
  const { mutate } = useRecordGamePlayMutation();
  return useCallback(
    (score: number) =>
      mutate(
        { game, score },
        {
          onSuccess: (coins) => {
            if (coins) toast.success(`+${coins} coins`);
          },
        },
      ),
    [game, mutate],
  );
};
