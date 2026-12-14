'use client';

import { buildGroupCall, type GroupCallSummary, type PlayerPicks } from '@hunch/markets';
import {
  addBonusPoints,
  buildTable,
  markGroupCalls,
  visibleTableRows,
  type CallRecord,
  type TableRow,
} from '@hunch/scoring';
import { YOU } from '@hunch/supabase';
import type { Fixture, Group, Outcome } from '@hunch/types';
import { useQueries } from '@tanstack/react-query';
import { useCallback, useMemo } from 'react';
import { useDataSource } from '@/lib/data/data-source-context';
import {
  queryKeys,
  useFixturesQuery,
  useGroupScoringQuery,
  useGroupSeasonPointsQuery,
} from '@/lib/data/queries';

/** Global is big, so it shows the top of the table and your own row. Private groups show everyone. */
const GLOBAL_ROWS_SHOWN = 10;

export type FinishedMatch = {
  readonly fixture: Fixture;
  readonly outcome: Outcome;
  readonly players: readonly PlayerPicks[];
  readonly call: GroupCallSummary;
  readonly record: CallRecord;
};

export type GroupTable = { readonly rows: readonly TableRow[]; readonly matches: readonly FinishedMatch[] };

export type GroupTableState =
  | { readonly status: 'loading' }
  | { readonly status: 'error'; readonly retry: () => void }
  | { readonly status: 'ready'; readonly table: GroupTable };

type QueryResultLike<T> = {
  readonly data?: T | undefined;
  readonly isError: boolean;
  readonly refetch: () => unknown;
};
type Collected<T> = {
  readonly values: readonly (T | undefined)[];
  readonly isError: boolean;
  readonly retry: () => void;
};

const collect = <T>(results: readonly QueryResultLike<T>[]): Collected<T> => ({
  values: results.map((result) => result.data),
  isError: results.some((result) => result.isError),
  retry: () => {
    for (const result of results) if (result.isError) void result.refetch();
  },
});

const isComplete = <T>(values: readonly (T | undefined)[]): values is readonly T[] =>
  values.every((value) => value !== undefined);

/** The group's table and the group call's record, over every finished match today. */
export const useGroupTable = (group: Group | null): GroupTableState => {
  const dataSource = useDataSource();
  const { data: fixtures } = useFixturesQuery();
  const finished = useMemo(
    () => (fixtures ?? []).filter((fixture) => fixture.status.kind === 'finished'),
    [fixtures],
  );
  const groupId = group?.id ?? '';
  const { data: scoring, isError: scoringFailed, refetch: retryScoring } = useGroupScoringQuery(groupId);

  // Season predictions are a bonus on top; the table doesn't wait for them.
  const { data: seasonPoints } = useGroupSeasonPointsQuery(groupId);

  const outcomes = useQueries({
    queries: finished.map((fixture) => ({
      queryKey: queryKeys.outcome(fixture.id),
      queryFn: () => dataSource.getOutcome(fixture.id),
    })),
    combine: useCallback((results: readonly QueryResultLike<Outcome | null>[]) => collect(results), []),
  });
  const picks = useQueries({
    queries: finished.map((fixture) => ({
      queryKey: queryKeys.groupPicks(groupId, fixture.id),
      queryFn: () => dataSource.listGroupPicks(groupId, fixture.id),
      enabled: Boolean(group),
    })),
    combine: useCallback(
      (results: readonly QueryResultLike<readonly PlayerPicks[]>[]) => collect(results),
      [],
    ),
  });

  return useMemo((): GroupTableState => {
    if (outcomes.isError || picks.isError || scoringFailed) {
      return {
        status: 'error',
        retry: () => {
          outcomes.retry();
          picks.retry();
          void retryScoring();
        },
      };
    }
    if (!group || !scoring || !fixtures || !isComplete(outcomes.values) || !isComplete(picks.values))
      return { status: 'loading' };

    const matches = finished.flatMap((fixture, index): FinishedMatch[] => {
      const outcome = outcomes.values[index];
      const players = picks.values[index];
      if (!outcome || !players) return [];
      const call = buildGroupCall(fixture, players);
      return [{ fixture, outcome, players, call, record: markGroupCalls(call.topCalls, outcome) }];
    });
    const allRows = buildTable(
      matches,
      (fixtureId) => matches.find((match) => match.fixture.id === fixtureId)?.players ?? [],
      scoring.rules,
    );
    const withYou = allRows.some((row) => row.playerName === YOU)
      ? allRows
      : [...allRows, { playerName: YOU, rank: allRows.length + 1, picks: 0, right: 0, points: 0 }];
    const boosted = addBonusPoints(withYou, seasonPoints ?? {});
    const rows = group.kind === 'global' ? visibleTableRows(boosted, YOU, GLOBAL_ROWS_SHOWN) : boosted;
    return { status: 'ready', table: { rows, matches } };
  }, [group, fixtures, finished, outcomes, picks, scoring, scoringFailed, retryScoring, seasonPoints]);
};
