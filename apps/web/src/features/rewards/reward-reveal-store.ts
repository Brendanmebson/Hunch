'use client';

import { create } from 'zustand';

export type RewardReveal = {
  /** What it was for: a mission, a match, a game. */
  readonly title: string;
  /** The coins that were always coming. */
  readonly base: number;
  /** What was actually paid, the base plus any surprise bonus. */
  readonly total: number;
};

type RewardRevealState = {
  readonly current: RewardReveal | null;
  readonly show: (reveal: RewardReveal) => void;
  readonly clear: () => void;
};

export const useRewardRevealStore = create<RewardRevealState>()((set) => ({
  current: null,
  show: (reveal) => set({ current: reveal }),
  clear: () => set({ current: null }),
}));

/** Opens the reward reveal. Call it with what a claim paid. */
export const useRevealReward = (): ((reveal: RewardReveal) => void) =>
  useRewardRevealStore((state) => state.show);
