'use client';

import { GLOBAL_GROUP_ID } from '@hunch/supabase';
import type { Group } from '@hunch/types';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { useGroupsQuery } from '@/lib/data/queries';

type ActiveGroupState = {
  readonly groupId: string;
  /** Whether the player has picked a group themselves. Until then a private group of friends is shown first. */
  readonly hasChosen: boolean;
  readonly selectGroup: (groupId: string) => void;
};

/** The group the player is looking at. Saved so it survives reloads. */
export const useActiveGroupStore = create<ActiveGroupState>()(
  persist(
    (set) => ({
      groupId: GLOBAL_GROUP_ID,
      hasChosen: false,
      selectGroup: (groupId) => set({ groupId, hasChosen: true }),
    }),
    // Loaded after hydration (see AppProviders) so the first client render matches the server.
    { name: 'hunch-active-group', skipHydration: true },
  ),
);

/** The active group, falling back to Global if the saved one is gone. Null while groups load. */
export const useActiveGroup = (): Group | null => {
  const groupId = useActiveGroupStore((state) => state.groupId);
  const hasChosen = useActiveGroupStore((state) => state.hasChosen);
  const { data: groups } = useGroupsQuery();
  if (!groups) return null;
  // Rankings are friendlier among friends than among everyone, so start in a private group if there is one.
  if (!hasChosen) {
    const friends = groups.find((group) => group.kind === 'private');
    if (friends) return friends;
  }
  return groups.find((group) => group.id === groupId) ?? groups[0] ?? null;
};
