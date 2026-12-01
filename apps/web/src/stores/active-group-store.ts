'use client';

import { GLOBAL_GROUP_ID } from '@hunch/supabase';
import type { Group } from '@hunch/types';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { useGroupsQuery } from '@/lib/data/queries';

type ActiveGroupState = {
  readonly groupId: string;
  readonly selectGroup: (groupId: string) => void;
};

/** The group the player is looking at. Saved so it survives reloads. */
export const useActiveGroupStore = create<ActiveGroupState>()(
  persist(
    (set) => ({
      groupId: GLOBAL_GROUP_ID,
      selectGroup: (groupId) => set({ groupId }),
    }),
    // Loaded after hydration (see AppProviders) so the first client render matches the server.
    { name: 'hunch-active-group', skipHydration: true },
  ),
);

/** The active group, falling back to Global if the saved one is gone. Null while groups load. */
export const useActiveGroup = (): Group | null => {
  const groupId = useActiveGroupStore((state) => state.groupId);
  const { data: groups } = useGroupsQuery();
  if (!groups) return null;
  return groups.find((group) => group.id === groupId) ?? groups[0] ?? null;
};
