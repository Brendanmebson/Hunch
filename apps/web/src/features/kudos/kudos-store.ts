'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';

type KudosState = {
  /** Kudos you've sent, by group, week and player: "groupId|2026-12-14|Tunde". */
  readonly sent: Readonly<Record<string, true>>;
  readonly toggle: (key: string) => void;
};

/** Which friends you've sent kudos to this week. Saved on this device; the demo friends don't reply. */
export const useKudosStore = create<KudosState>()(
  persist(
    (set) => ({
      sent: {},
      toggle: (key) =>
        set((state) => {
          const { [key]: wasSent, ...rest } = state.sent;
          return { sent: wasSent ? rest : { ...rest, [key]: true } };
        }),
    }),
    // Loaded after hydration (see AppProviders).
    { name: 'hunch-kudos', skipHydration: true },
  ),
);
