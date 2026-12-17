'use client';

import { create } from 'zustand';

type TopUpState = {
  /** Coins the player is short by, or null while the modal is closed. 0 means "just top up". */
  readonly needed: number | null;
  readonly open: (needed: number) => void;
  readonly close: () => void;
};

export const useTopUpStore = create<TopUpState>()((set) => ({
  needed: null,
  open: (needed) => set({ needed: Math.max(0, Math.ceil(needed)) }),
  close: () => set({ needed: null }),
}));

/** Opens the quick-buy coins modal over whatever the player is doing. Pass how many coins they're short. */
export const useOpenTopUp = (): ((needed: number) => void) => useTopUpStore((state) => state.open);
