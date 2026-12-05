'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';

type ChatReadState = {
  /** Per group: the sent time of the newest message the player has seen. */
  readonly readUpTo: Readonly<Record<string, string>>;
  readonly markRead: (groupId: string, sentAt: string) => void;
};

/** What the player has seen in each group's chat. Saved so unread counts survive reloads. */
export const useChatReadStore = create<ChatReadState>()(
  persist(
    (set) => ({
      readUpTo: {},
      markRead: (groupId, sentAt) =>
        set((state) =>
          state.readUpTo[groupId] === sentAt ? state : { readUpTo: { ...state.readUpTo, [groupId]: sentAt } },
        ),
    }),
    // Loaded after hydration (see AppProviders), like the active group.
    { name: 'hunch-chat-read', skipHydration: true },
  ),
);
