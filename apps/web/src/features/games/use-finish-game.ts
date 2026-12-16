'use client';

import { GAME_REWARD_COINS, type GameId } from '@hunch/scoring';
import { useCallback } from 'react';
import { toast } from 'sonner';
import { useRecordGamePlayMutation } from '@/lib/data/queries';
import { useRevealReward } from '@/features/rewards/reward-reveal-store';
import { useGameStore } from './game-store';

/** Saves a finished go and says so when it earned coins. */
export const useFinishGame = (game: GameId): ((score: number) => void) => {
  const { mutate } = useRecordGamePlayMutation();
  const reveal = useRevealReward();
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
            // The reward is always paid; a bigger one than usual earns the reveal.
            if (coins > GAME_REWARD_COINS) reveal({ title: 'Game target hit', base: GAME_REWARD_COINS, total: coins });
            else if (coins) toast.success(`+${coins} coins`);
          },
        },
      );
    },
    [game, mutate, reveal],
  );
};
