'use client';

import { YOU } from '@hunch/supabase';
import type { ChatMessage, Group } from '@hunch/types';
import { useQueries } from '@tanstack/react-query';
import { useEffect, useMemo } from 'react';
import { useDataSource } from '@/lib/data/data-source-context';
import { queryKeys, useGroupsQuery } from '@/lib/data/queries';
import { useChatReadStore } from '@/stores/chat-read-store';

export type GroupActivity = {
  readonly group: Group;
  /** Sent time of the newest message in the group, or null if nobody has posted yet. */
  readonly lastSentAt: string | null;
  /** Messages from other players the player hasn't seen yet. */
  readonly unreadCount: number;
};

const unreadSince = (messages: readonly ChatMessage[], readUpTo: string | undefined): number =>
  messages.filter((message) => message.author !== YOU && (!readUpTo || message.sentAt > readUpTo)).length;

/**
 * Every group with its latest message and unread count. A group's first sighting counts as
 * read, so people don't see a backlog of old messages as new.
 */
export const useGroupActivity = (): { readonly activity: readonly GroupActivity[] } => {
  const dataSource = useDataSource();
  const { data: groups } = useGroupsQuery();
  const readUpTo = useChatReadStore((state) => state.readUpTo);
  const markRead = useChatReadStore((state) => state.markRead);
  const messageQueries = useQueries({
    queries: (groups ?? []).map((group) => ({
      queryKey: queryKeys.messages(group.id),
      queryFn: () => dataSource.listMessages(group.id),
    })),
  });

  const activity = useMemo<GroupActivity[]>(
    () =>
      (groups ?? []).map((group, index) => {
        const messages = messageQueries[index]?.data ?? [];
        const lastSentAt = messages.at(-1)?.sentAt ?? null;
        return {
          group,
          lastSentAt,
          unreadCount: unreadSince(messages, readUpTo[group.id]),
        };
      }),
    [groups, messageQueries, readUpTo],
  );

  // First sighting: anything already there counts as read.
  useEffect(() => {
    activity.forEach(({ group, lastSentAt }) => {
      if (!readUpTo[group.id] && lastSentAt) markRead(group.id, lastSentAt);
    });
  }, [activity, readUpTo, markRead]);

  return { activity };
};
