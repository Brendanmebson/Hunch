'use client';

import { buildGroupCall, type GroupCallSummary, type PlayerPicks } from '@hunch/markets';
import type { Fixture } from '@hunch/types';
import { useQueries, useQuery, type UseQueryResult } from '@tanstack/react-query';
import { useCallback, useMemo } from 'react';
import { useDataSource } from '@/lib/data/data-source-context';
import { queryKeys } from '@/lib/data/queries';

/**
 * Summaries cached on the pick list itself. React Query keeps a list's identity
 * until its data changes, so an unchanged fixture keeps the same summary object
 * and its card doesn't re-render.
 */
const summaryCache = new WeakMap<readonly PlayerPicks[], GroupCallSummary>();
const summaryFor = (fixture: Fixture, players: readonly PlayerPicks[]): GroupCallSummary => {
  const cached = summaryCache.get(players);
  if (cached) return cached;
  const summary = buildGroupCall(fixture, players);
  summaryCache.set(players, summary);
  return summary;
};

/** The group's call on one fixture. Undefined while picks load. */
export const useGroupCall = (groupId: string | undefined, fixture: Fixture | null | undefined) => {
  const dataSource = useDataSource();
  const fixtureId = fixture?.id ?? '';
  const { data: players } = useQuery({
    queryKey: queryKeys.groupPicks(groupId ?? '', fixtureId),
    queryFn: () => dataSource.listGroupPicks(groupId ?? '', fixtureId),
    enabled: Boolean(groupId && fixture),
  });
  return useMemo(() => (fixture && players ? summaryFor(fixture, players) : undefined), [fixture, players]);
};

export type GroupCalls = {
  readonly byFixture: ReadonlyMap<string, GroupCallSummary>;
  /** True until every fixture's picks have loaded or failed. */
  readonly isLoading: boolean;
};

/** The group's call on every fixture in a list. A fixture whose picks failed to load is left out. */
export const useGroupCalls = (
  groupId: string | undefined,
  fixtures: readonly Fixture[] | undefined,
): GroupCalls => {
  const dataSource = useDataSource();
  const list = useMemo(() => fixtures ?? [], [fixtures]);
  const combine = useCallback(
    (results: readonly UseQueryResult<GroupCallSummary>[]): GroupCalls => ({
      byFixture: new Map(
        list.flatMap((fixture, index) => {
          const summary = results[index]?.data;
          return summary ? [[fixture.id, summary] as const] : [];
        }),
      ),
      isLoading:
        fixtures === undefined || results.some((result) => result.isPending && result.fetchStatus !== 'idle'),
    }),
    [list, fixtures],
  );
  return useQueries({
    queries: list.map((fixture) => ({
      queryKey: queryKeys.groupPicks(groupId ?? '', fixture.id),
      queryFn: () => dataSource.listGroupPicks(groupId ?? '', fixture.id),
      select: (players: readonly PlayerPicks[]) => summaryFor(fixture, players),
      enabled: Boolean(groupId),
    })),
    combine,
  });
};
