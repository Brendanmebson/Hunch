'use client';

import { BALLON_DOR_CONTENDERS, currentSeasonPicks, EMPTY_SEASON_PICKS } from '@hunch/supabase';
import { maxSeasonPoints } from '@hunch/scoring';
import type { SeasonLeague } from '@hunch/types';
import { ChevronRight, Lock } from 'lucide-react';
import Link from 'next/link';
import { Crest, LeagueLogo } from '@/components/crest';
import { PlayerPhoto } from '@/components/player-photo';
import { closesLabel, seasonStatus } from '@/features/season/season-status';
import { cn } from '@/lib/cn';
import {
  useBallonDorPickQuery,
  useGroupBallonDorCallQuery,
  useGroupSeasonCallsQuery,
  useSeasonLeaguesQuery,
  useSeasonPicksQuery,
} from '@/lib/data/queries';
import { leagueLogoFor } from '@/lib/football-logos';
import { plural } from '@/lib/format';

const BADGE_COLOUR = '#0d5c3a';
const ROW =
  'flex min-h-12 items-center gap-3 rounded-lg px-2 py-1.5 transition-colors hover:bg-soft focus-visible:outline-3 focus-visible:outline-focus';

/**
 * Season predictions on Home, open all the time: every league's pick to win, one row each, in a tall
 * tile that fills two grid spots. Open the season page to change a pick. Once the season closes the
 * rows show what the group called instead.
 */
export const SeasonTile = ({ groupId }: { readonly groupId: string }) => {
  const { data: leagues } = useSeasonLeaguesQuery();
  const { data: picks } = useSeasonPicksQuery();
  const { data: calls } = useGroupSeasonCallsQuery(groupId);
  const { data: ballonDorPick } = useBallonDorPickQuery();
  const { data: ballonDorCall } = useGroupBallonDorCallQuery(groupId);

  if (!leagues || !picks) {
    return <div className="h-72 animate-pulse rounded-xl bg-surface sm:row-span-2" />;
  }
  // The deadline is a real date, so it's read off the real clock.
  const status = seasonStatus(leagues, Date.now());
  const winnerFor = (league: SeasonLeague): { club: string | null; share: number | null } => {
    if (status.isClosed) {
      const call = calls?.find((candidate) => candidate.league === league.league);
      return { club: call?.winner ?? null, share: call?.winner ? call.winnerShare : null };
    }
    return { club: currentSeasonPicks(league, picks[league.league] ?? EMPTY_SEASON_PICKS).winner, share: null };
  };
  const predicted = leagues.filter((league) => winnerFor(league).club !== null).length;
  const ballonDor = status.isClosed ? (ballonDorCall?.player ?? null) : (ballonDorPick ?? null);
  const ballonPlayer = BALLON_DOR_CONTENDERS.find((candidate) => candidate.name === ballonDor);
  const emptyText = status.isClosed ? 'No predictions' : 'Not picked';

  return (
    <section
      data-tour="season"
      aria-labelledby="season-tile-title"
      className={cn(
        'flex flex-col rounded-xl border border-line p-4 sm:row-span-2',
        status.isClosed ? 'bg-soft' : 'bg-surface',
      )}
    >
      <div className="flex flex-wrap items-center gap-2">
        <h2 id="season-tile-title" className="font-display text-title font-bold">
          Season predictions
        </h2>
        {status.isClosed ? (
          <span className="inline-flex items-center gap-1 rounded-full bg-ink px-2.5 py-0.5 text-caption font-bold text-canvas">
            <Lock aria-hidden="true" className="size-3" />
            In
          </span>
        ) : (
          <span className="rounded-full bg-referee px-2.5 py-0.5 text-caption font-bold text-referee-ink">
            {plural(status.daysLeft, 'day')} left
          </span>
        )}
      </div>
      <p className="mt-1 text-small text-mute">
        {status.isClosed
          ? 'What the group called. Settled in May.'
          : `${predicted} of ${plural(leagues.length, 'league')} picked. Worth up to ${maxSeasonPoints(leagues).toLocaleString('en-GB')} points. Closes ${closesLabel(status.closesAt)}.`}
      </p>

      <ul className="mt-3 grid flex-1 content-start gap-0.5">
        {leagues.map((league) => {
          const { club, share } = winnerFor(league);
          const logo = leagueLogoFor(league.league);
          return (
            <li key={league.league}>
              <Link href="/season" className={ROW}>
                {logo ? <LeagueLogo src={logo} className="size-7" /> : <span className="size-7" />}
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-small font-semibold">{league.league}</span>
                  <span className="block truncate text-caption text-mute">
                    {club ?? emptyText}
                    {share === null ? '' : ` · ${share}%`}
                  </span>
                </span>
                {club ? (
                  <Crest teamName={club} colour={BADGE_COLOUR} className="size-8 text-caption" />
                ) : (
                  <span
                    aria-hidden="true"
                    className="size-8 shrink-0 rounded-full border-2 border-dashed border-line"
                  />
                )}
              </Link>
            </li>
          );
        })}
        <li>
          <Link href="/season" className={ROW}>
            {ballonPlayer ? (
              <PlayerPhoto name={ballonPlayer.name} club={ballonPlayer.club} className="size-7" />
            ) : (
              <span aria-hidden="true" className="size-7 shrink-0 rounded-full border-2 border-dashed border-line" />
            )}
            <span className="min-w-0 flex-1">
              <span className="block truncate text-small font-semibold">Ballon d’Or</span>
              <span className="block truncate text-caption text-mute">{ballonPlayer?.name ?? emptyText}</span>
            </span>
          </Link>
        </li>
      </ul>

      <Link
        href="/season"
        className="mt-3 inline-flex min-h-11 items-center gap-1 text-small font-semibold hover:underline"
      >
        {status.isClosed ? 'See yours' : predicted || ballonDorPick ? 'Edit predictions' : 'Make predictions'}
        <ChevronRight aria-hidden="true" className="size-4" />
      </Link>
    </section>
  );
};
