'use client';

import { create } from 'zustand';

/** Chrome's offer to install, which isn't in TypeScript's DOM types yet. */
export type InstallPromptEvent = Event & {
  readonly prompt: () => Promise<unknown>;
};

type InstallState = {
  /** Held so the player can install when they choose. Null if the browser hasn't offered. */
  readonly offer: InstallPromptEvent | null;
  readonly setOffer: (offer: InstallPromptEvent | null) => void;
};

export const useInstallStore = create<InstallState>()((set) => ({
  offer: null,
  setOffer: (offer) => set({ offer }),
}));
