'use client';

import type { PeopleSource } from '@hunch/supabase';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useEffect } from 'react';
import { useDataSource } from './data-source-context';
import { queryKeys } from './queries';
import { useHydratedQuery } from './use-hydrated-query';

/** Refreshes every people screen when a reply, a follow back or an answer arrives. */
const usePeopleUpdates = () => {
  const { people } = useDataSource();
  const queryClient = useQueryClient();
  useEffect(
    () => people.subscribe(() => void queryClient.invalidateQueries({ queryKey: queryKeys.people })),
    [people, queryClient],
  );
};

export const usePeopleAvailable = () => useDataSource().people.isAvailable;

export const usePlayerQuery = (username: string) => {
  const { people } = useDataSource();
  usePeopleUpdates();
  return useHydratedQuery({
    queryKey: queryKeys.player(username),
    queryFn: () => people.getPlayer(username),
  });
};

export const useMyFansQuery = () => {
  const { people } = useDataSource();
  usePeopleUpdates();
  return useHydratedQuery({ queryKey: queryKeys.myFans, queryFn: people.getMyFans });
};

export const usePlayerSearchQuery = (query: string) => {
  const { people } = useDataSource();
  return useHydratedQuery({
    queryKey: queryKeys.playerSearch(query),
    queryFn: () => people.search(query),
  });
};

export const useThreadsQuery = () => {
  const { people } = useDataSource();
  usePeopleUpdates();
  return useHydratedQuery({ queryKey: queryKeys.threads, queryFn: people.listThreads });
};

export const useThreadQuery = (username: string) => {
  const { people } = useDataSource();
  usePeopleUpdates();
  return useHydratedQuery({
    queryKey: queryKeys.thread(username),
    queryFn: () => people.getThread(username),
  });
};

/**
 * Runs one thing against another player. Coins, gifts and invites reach well beyond the
 * people screens, so everything they can touch is refreshed.
 */
export const usePeopleMutation = () => {
  const { people } = useDataSource();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (action: (source: PeopleSource) => Promise<void>) => action(people),
    onSuccess: () => {
      for (const queryKey of [
        queryKeys.people,
        queryKeys.coinBalance,
        queryKeys.groups,
        queryKeys.memberOutfits,
        queryKeys.memberPictures,
        ['messages'],
      ]) {
        void queryClient.invalidateQueries({ queryKey });
      }
    },
  });
};
