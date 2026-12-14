'use client';

import type { PickSet } from '@hunch/types';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { removePick, toggleBanker, togglePick, withDraft, type Drafts } from './slip-logic';

const NO_PICKS: PickSet = {};

type SlipState = {
  /** Unsaved picks per match. Kept on this device until the player saves. */
  readonly drafts: Drafts;
  readonly isOpen: boolean;
  /** `saved` is the player's saved picks on this one match. */
  readonly toggle: (
    fixtureId: string,
    marketKey: string,
    optionKey: string,
    saved: PickSet | undefined,
  ) => void;
  readonly remove: (fixtureId: string, marketKey: string, saved: PickSet | undefined) => void;
  readonly setBanker: (fixtureId: string, marketKey: string, saved: PickSet | undefined) => void;
  readonly forget: (fixtureIds: readonly string[]) => void;
  readonly clear: () => void;
  readonly setOpen: (isOpen: boolean) => void;
};

export const useSlipStore = create<SlipState>()(
  persist(
    (set) => ({
      drafts: {},
      isOpen: false,
      toggle: (fixtureId, marketKey, optionKey, saved) =>
        set(({ drafts }) => {
          const next = togglePick(drafts[fixtureId] ?? saved ?? NO_PICKS, marketKey, optionKey);
          return { drafts: withDraft(drafts, fixtureId, next, saved) };
        }),
      remove: (fixtureId, marketKey, saved) =>
        set(({ drafts }) => {
          const next = removePick(drafts[fixtureId] ?? saved ?? NO_PICKS, marketKey);
          return { drafts: withDraft(drafts, fixtureId, next, saved) };
        }),
      setBanker: (fixtureId, marketKey, saved) =>
        set(({ drafts }) => {
          const next = toggleBanker(drafts[fixtureId] ?? saved ?? NO_PICKS, marketKey);
          return { drafts: withDraft(drafts, fixtureId, next, saved) };
        }),
      forget: (fixtureIds) =>
        set(({ drafts }) =>
          fixtureIds.some((fixtureId) => fixtureId in drafts)
            ? {
                drafts: Object.fromEntries(
                  Object.entries(drafts).filter(([fixtureId]) => !fixtureIds.includes(fixtureId)),
                ),
              }
            : {},
        ),
      clear: () => set({ drafts: {} }),
      setOpen: (isOpen) => set({ isOpen }),
    }),
    {
      name: 'hunch-slip',
      partialize: ({ drafts }) => ({ drafts }),
      // Loaded after hydration (see AppProviders) so the first client render matches the server.
      skipHydration: true,
    },
  ),
);

/**
 * The option a player has on one market: the draft while the match is open,
 * the saved pick once it has kicked off. Returns a string so a market card only
 * re-renders when its own pick changes.
 */
export const useDraftOption = (
  fixtureId: string,
  marketKey: string,
  savedOption: string | undefined,
  isLocked: boolean,
) =>
  useSlipStore((state) => {
    const draft = isLocked ? undefined : state.drafts[fixtureId];
    return draft ? draft[marketKey] : savedOption;
  });
