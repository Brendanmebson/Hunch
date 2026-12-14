'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';

type SeasonPromptState = {
  /** The deadline of the season whose big prompt was put away, so next season's shows again. */
  readonly dismissedFor: string | null;
  readonly dismiss: (closesAt: string) => void;
};

/** Whether "do it later" was pressed on the season predictions at the top of Home. */
export const useSeasonPromptStore = create<SeasonPromptState>()(
  persist(
    (set) => ({
      dismissedFor: null,
      dismiss: (closesAt) => set({ dismissedFor: closesAt }),
    }),
    // Loaded after hydration (see AppProviders), like the active group.
    { name: 'hunch-season-prompt', skipHydration: true },
  ),
);
