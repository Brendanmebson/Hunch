'use client';

import { matchweekOf } from '@hunch/football-api';
import { isPickWindowOpen } from '@hunch/scoring';
import type { Fixture, PickSet } from '@hunch/types';
import Link from 'next/link';
import { PageHeader } from '@/components/page-header';
import { Button } from '@/components/ui/button';
import { useDataSource } from '@/lib/data/data-source-context';
import { useFixturesQuery, useMyPicksQuery } from '@/lib/data/queries';
import { useNow } from '@/lib/use-now';
import { hunchweekLabel, SlipTicket, type SlipState } from './slip-ticket';

/** Hunch's matchweeks run in the app's time zone, so slips group by the same days the Today tab uses. */
const APP_TIME_ZONE = 'Africa/Lagos';

type SlipRow = {
  readonly fixture: Fixture;
  readonly picks: PickSet;
  readonly state: SlipState;
  /** First calendar day of the Hunchweek the match falls in (YYYY-MM-DD). */
  readonly weekKey: string;
  readonly weekLabel: string;
};

type HunchweekGroup = {
  readonly key: string;
  readonly label: string;
  readonly rows: readonly SlipRow[];
};

const stateOf = (fixture: Fixture, now: Date): SlipState => {
  if (fixture.status.kind === 'finished') return 'finished';
  return isPickWindowOpen(fixture, now) ? 'open' : 'locked';
};

/** Slips grouped by Hunchweek, soonest week first; within a week, by kick-off. */
const groupByHunchweek = (rows: readonly SlipRow[]): HunchweekGroup[] => {
  const byKey = new Map<string, HunchweekGroup>();
  [...rows]
    .sort((a, b) => a.fixture.kickoffAt.localeCompare(b.fixture.kickoffAt))
    .forEach((row) => {
      const group = byKey.get(row.weekKey);
      if (group) byKey.set(row.weekKey, { ...group, rows: [...group.rows, row] });
      else byKey.set(row.weekKey, { key: row.weekKey, label: row.weekLabel, rows: [row] });
    });
  return [...byKey.values()].sort((a, b) => a.key.localeCompare(b.key));
};

/** Every match you've saved a Hunch Slip on, as tickets grouped by Hunchweek. */
export const SlipsScreen = () => {
  const dataSource = useDataSource();
  const now = useNow(dataSource.now);
  const { data: fixtures } = useFixturesQuery();
  const { data: savedPicks } = useMyPicksQuery();

  const rows: SlipRow[] = (fixtures ?? []).flatMap((fixture) => {
    const picks = savedPicks?.[fixture.id];
    if (!picks || !Object.keys(picks).length) return [];
    const week = matchweekOf(new Date(fixture.kickoffAt), APP_TIME_ZONE).dates;
    const first = week[0] ?? fixture.kickoffAt.slice(0, 10);
    const last = week.at(-1) ?? first;
    return [
      {
        fixture,
        picks,
        state: stateOf(fixture, now),
        weekKey: first,
        weekLabel: hunchweekLabel(first, last),
      },
    ];
  });
  const groups = groupByHunchweek(rows);

  return (
    <section className="mx-auto max-w-[760px] px-4 pt-8 pb-24 sm:px-6 lg:max-w-[1320px]">
      <PageHeader title="Hunch Slips">
        One slip per match. Change it any time before the deadline; it locks at kick-off.
      </PageHeader>
      {!fixtures || !savedPicks ? (
        <div className="h-40 animate-pulse rounded-xl bg-surface" aria-busy="true" />
      ) : groups.length ? (
        <div className="grid gap-8">
          {groups.map((group) => (
            <div key={group.key}>
              <h2 className="mb-3 font-display text-heading font-bold">{group.label}</h2>
              <div className="grid gap-3 lg:grid-cols-2 lg:items-start xl:grid-cols-3">
                {group.rows.map((row) => (
                  <SlipTicket
                    key={row.fixture.id}
                    fixture={row.fixture}
                    picks={row.picks}
                    state={row.state}
                  />
                ))}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="rounded-xl border border-line bg-surface p-8 text-center">
          <p className="text-mute">No slips yet. Pick on a match from Today to start one.</p>
          <Button asChild className="mt-4">
            <Link href="/today">See today’s matches</Link>
          </Button>
        </div>
      )}
    </section>
  );
};
