'use client';

import { hasTooManyPicks, picksContradict } from '@hunch/markets';
import { isPickWindowOpen } from '@hunch/scoring';
import type { Fixture, PickSet } from '@hunch/types';
import { useEffect, useMemo } from 'react';
import { useDataSource } from '@/lib/data/data-source-context';
import { useFixturesQuery, useMyPicksQuery } from '@/lib/data/queries';
import { useSquadFixtures } from '@/lib/data/use-squad-fixtures';
import { useNow } from '@/lib/use-now';
import { countPicks } from './slip-logic';
import { useSlipStore } from './slip-store';

export type SlipEntry = {
  readonly fixture: Fixture;
  readonly picks: PickSet;
  readonly contradicts: boolean;
  /** Only picks drafted before the limit can be over it. */
  readonly isOverLimit: boolean;
};

const NO_FIXTURES: readonly Fixture[] = [];
const NO_SAVED_PICKS: Readonly<Record<string, PickSet>> = {};

/**
 * The slip as the drawer shows it: matches still open for picks, with
 * contradictions flagged. Drafts for matches that have kicked off can never be
 * saved, so they're dropped.
 */
export const useSlip = () => {
  const dataSource = useDataSource();
  const drafts = useSlipStore((state) => state.drafts);
  const forget = useSlipStore((state) => state.forget);
  const { data: listed } = useFixturesQuery();
  const { data: savedPicks } = useMyPicksQuery();
  const now = useNow(dataSource.now);
  // Full matches where a player is picked, so the slip can name them rather than give a shirt number.
  const fixtures = useSquadFixtures(listed ?? NO_FIXTURES, drafts);

  const closedDraftIds = useMemo(
    () =>
      fixtures
        .filter((fixture) => drafts[fixture.id] && !isPickWindowOpen(fixture, now))
        .map((fixture) => fixture.id),
    [fixtures, drafts, now],
  );
  useEffect(() => {
    if (closedDraftIds.length) forget(closedDraftIds);
  }, [closedDraftIds, forget]);

  return useMemo(() => {
    const entries: SlipEntry[] = fixtures.flatMap((fixture) => {
      const picks = drafts[fixture.id];
      if (!picks || !isPickWindowOpen(fixture, now)) return [];
      return [
        { fixture, picks, contradicts: picksContradict(fixture, picks), isOverLimit: hasTooManyPicks(picks) },
      ];
    });
    const savedMatchCount = Object.entries(savedPicks ?? {}).filter(
      ([fixtureId, picks]) => Object.keys(picks).length > 0 && !drafts[fixtureId],
    ).length;
    return {
      entries,
      pickCount: countPicks(
        drafts,
        entries.map((entry) => entry.fixture.id),
      ),
      hasContradiction: entries.some((entry) => entry.contradicts),
      isOverLimit: entries.some((entry) => entry.isOverLimit),
      savedMatchCount,
      savedPicks: savedPicks ?? NO_SAVED_PICKS,
    };
  }, [drafts, fixtures, now, savedPicks]);
};
