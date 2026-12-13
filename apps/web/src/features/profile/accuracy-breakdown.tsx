'use client';

import { marketMapFor } from '@hunch/markets';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { useFixturesQuery, useMyCallsQuery } from '@/lib/data/queries';
import { plural } from '@/lib/format';
import { accuracyByCategory, hitRate, overallAccuracy } from './accuracy';

/** Everyone sees their overall hit rate. Pro adds where they're strong and weak, market by market. */
export const AccuracyBreakdown = ({ hasPro }: { readonly hasPro: boolean }) => {
  const { data: calls } = useMyCallsQuery();
  const { data: fixtures } = useFixturesQuery();
  const fixture = fixtures?.[0];
  if (!calls || !fixtures)
    return <div className="h-24 animate-pulse rounded-xl bg-surface" aria-busy="true" />;
  if (!calls.length)
    return <p className="text-small text-mute">Nothing settled yet. Your hit rate starts after full time.</p>;
  const overall = overallAccuracy(calls);
  const rows = hasPro && fixture ? accuracyByCategory(calls, marketMapFor(fixture)) : [];

  return (
    <div className="rounded-xl border border-line bg-surface p-4">
      <p className="font-display text-heading font-bold tabular-nums">
        {hitRate(overall)}%
        <span className="font-sans text-small font-medium text-mute">
          {' '}
          right, from {plural(overall.total, 'call')}
        </span>
      </p>
      {hasPro ? (
        <ul className="mt-4 grid gap-3">
          {rows.map((row) => (
            <li key={row.category}>
              <span className="flex justify-between gap-3 text-small">
                <span className="font-semibold">{row.category}</span>
                <span className="text-mute tabular-nums">
                  {row.right} of {row.total} · {hitRate(row)}%
                </span>
              </span>
              <span className="mt-1 block h-2 overflow-hidden rounded-full bg-soft" aria-hidden="true">
                <span
                  className="block h-full origin-left rounded-full bg-pitch"
                  style={{ transform: `scaleX(${hitRate(row) / 100})` }}
                />
              </span>
            </li>
          ))}
        </ul>
      ) : (
        <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
          <p className="text-small text-mute">Pro shows where you’re sharp and where you’re guessing.</p>
          <Button asChild size="sm">
            <Link href="/shop">See Pro</Link>
          </Button>
        </div>
      )}
    </div>
  );
};
