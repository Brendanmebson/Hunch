'use client';

import {
  hasTooManyPicks,
  MAX_PICKS_PER_WEEK,
  nextSpreadTier,
  picksContradict,
  spreadMultiplier,
} from '@hunch/markets';
import { isPickWindowOpen, pickWeekOf, weekLoads, type WeekLoad } from '@hunch/scoring';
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
  /** Changed on this device and not saved yet. */
  readonly isDraft: boolean;
  /** Kicked off: the picks stand and can't be changed. */
  readonly isLocked: boolean;
  readonly contradicts: boolean;
  /** Only picks drafted before the limit can be over it. */
  readonly isOverLimit: boolean;
};

const NO_FIXTURES: readonly Fixture[] = [];
const NO_SAVED_PICKS: Readonly<Record<string, PickSet>> = {};
const NO_PICKS: PickSet = {};

/**
 * The slip as the drawer shows it: this week's matches with picks, saved or not, each
 * with its picks under it. Drafts for matches that have kicked off can never be saved,
 * so they're dropped. The week's pick limit and match minimum are checked here too.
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
  const saved = savedPicks ?? NO_SAVED_PICKS;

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
    const currentWeek = pickWeekOf(now.toISOString());
    const kickoffs = Object.fromEntries(fixtures.map((fixture) => [fixture.id, fixture.kickoffAt]));
    const standing = Object.fromEntries(
      fixtures.map((fixture) => [
        fixture.id,
        (isPickWindowOpen(fixture, now) ? drafts[fixture.id] : undefined) ?? saved[fixture.id] ?? NO_PICKS,
      ]),
    );
    const loads = weekLoads(kickoffs, standing).filter((load) => load.week >= currentWeek);

    const entries: SlipEntry[] = fixtures
      .flatMap((fixture): SlipEntry[] => {
        const isLocked = !isPickWindowOpen(fixture, now);
        const draft = isLocked ? undefined : drafts[fixture.id];
        const picks = draft ?? saved[fixture.id];
        if (!picks || (!draft && Object.keys(picks).length === 0)) return [];
        if (pickWeekOf(fixture.kickoffAt) < currentWeek) return [];
        return [
          {
            fixture,
            picks,
            isDraft: draft !== undefined,
            isLocked,
            contradicts: !isLocked && picksContradict(fixture, picks),
            isOverLimit: !isLocked && hasTooManyPicks(picks),
          },
        ];
      })
      .sort((a, b) => a.fixture.kickoffAt.localeCompare(b.fixture.kickoffAt));

    const draftEntries = entries.filter((entry) => entry.isDraft);
    const draftWeeks = new Set(draftEntries.map((entry) => pickWeekOf(entry.fixture.kickoffAt)));
    const problemWeeks = loads.filter(
      (load) => draftWeeks.has(load.week) && (load.isOverLimit || load.isTooNarrow),
    );
    // The week the ball and the meter describe: the soonest one with anything on the slip.
    const primary: WeekLoad | null = loads[0] ?? null;
    const matches = primary?.matches ?? 0;
    const fullWeeks = new Set(loads.filter((load) => load.picks >= MAX_PICKS_PER_WEEK).map((l) => l.week));
    return {
      entries,
      loads,
      primary,
      multiplier: spreadMultiplier(matches),
      nextTier: nextSpreadTier(matches),
      problemWeeks,
      /** Matches in a week that already has its full pick allowance. */
      fullFixtureIds: new Set(
        fixtures
          .filter((fixture) => fullWeeks.has(pickWeekOf(fixture.kickoffAt)))
          .map((fixture) => fixture.id),
      ),
      pickCount: countPicks(
        drafts,
        draftEntries.map((entry) => entry.fixture.id),
      ),
      hasContradiction: entries.some((entry) => entry.contradicts),
      isOverLimit: entries.some((entry) => entry.isOverLimit),
      savedPicks: saved,
    };
  }, [drafts, fixtures, now, saved]);
};
