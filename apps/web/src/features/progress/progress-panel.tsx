'use client';

import {
  divisionName,
  headToHeadState,
  PROMOTION_PLACES,
  RELEGATION_PLACES,
  tierAfter,
  TOP_TIER,
  UPSET_BONUS_POINTS,
  UPSET_MAX_SHARE,
  type DivisionTier,
} from '@hunch/scoring';
import { YOU, type DivisionStanding, type HeadToHeadMeeting, type PlayerProgress } from '@hunch/supabase';
import { Fragment } from 'react';
import { DivisionLadder } from '@/components/division-ladder';
import {
  CalledItIcon,
  DivisionBadge,
  HeadToHeadIcon,
  StreakIcon,
  ZoneMarker,
} from '@/components/progress-icons';
import { Button } from '@/components/ui/button';
import { PlayerName } from '@/features/looks/player-name';
import { cn } from '@/lib/cn';
import { useProgressQuery } from '@/lib/data/queries';

const DAY_MS = 24 * 60 * 60 * 1000;

const ZONE_LABELS = {
  promotion: 'Promotion place',
  safe: '',
  relegation: 'Relegation place',
} as const;

/** "4 days left", "Last day", for the countdown to promotion and relegation. */
const timeLeft = (endsAt: string, now: number): string => {
  const days = Math.ceil((Date.parse(endsAt) - now) / DAY_MS);
  if (days <= 1) return 'Last day';
  return `${days} days left`;
};

const percent = (share: number): string => `${Math.max(1, Math.round(share * 100))}%`;

/** Where the player would end up if the week finished now. */
const outlookFor = (
  you: DivisionStanding | undefined,
  tier: DivisionTier,
  rows: readonly DivisionStanding[],
): string => {
  if (!you) return 'Make a pick to join the table.';
  if (rows.every((row) => row.total === 0)) return 'The race starts when the week’s first matches finish.';
  const size = rows.length;
  if (you.zone === 'promotion') return `On course for ${divisionName(tierAfter(tier, 'promotion'))}.`;
  if (you.zone === 'relegation') {
    const places = you.rank - (size - RELEGATION_PLACES);
    return `In the drop zone. Climb ${places} ${places === 1 ? 'place' : 'places'} to stay up.`;
  }
  if (tier === TOP_TIER) return 'Holding your place in the Top Flight.';
  const places = you.rank - PROMOTION_PLACES;
  return `${places} ${places === 1 ? 'place' : 'places'} off promotion.`;
};

const DivisionCard = ({ progress }: { readonly progress: PlayerProgress }) => {
  const { division } = progress;
  const rows = division.rows;
  const you = rows.find((row) => row.playerName === YOU);
  const lastPromotion = rows.findLastIndex((row) => row.zone === 'promotion');
  const firstRelegation = rows.findIndex((row) => row.zone === 'relegation');

  return (
    <section aria-labelledby="division-title" className="rounded-xl border border-line bg-surface">
      <header className="flex items-center gap-3.5 border-b border-line p-4">
        <DivisionBadge tier={division.tier} />
        <div className="min-w-0 flex-1">
          <p className="text-caption font-semibold text-mute">
            This week’s division · {timeLeft(division.endsAt, Date.now())}
          </p>
          <h2 id="division-title" className="font-display text-heading leading-tight font-bold">
            {division.name}
          </h2>
          <p className="text-small text-mute">{outlookFor(you, division.tier, rows)}</p>
        </div>
      </header>
      <table className="w-full border-collapse text-small">
        <caption className="sr-only">
          {division.name} this week. Top {PROMOTION_PLACES} go up, bottom {RELEGATION_PLACES} go down.
        </caption>
        <thead>
          <tr className="text-caption text-mute [&>th]:px-3 [&>th]:py-2 [&>th]:font-semibold">
            <th scope="col" className="w-12 text-right">
              #
            </th>
            <th scope="col" className="text-left">
              Player
            </th>
            <th scope="col" className="text-right">
              <span className="sr-only">Called it</span>
              <CalledItIcon className="ml-auto size-4" />
            </th>
            <th scope="col" className="text-right">
              Pts
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row, index) => {
            const isYou = row.playerName === YOU;
            return (
              <Fragment key={row.playerName}>
                {index === firstRelegation && firstRelegation > 0 ? <ZoneDivider label="Drop zone" /> : null}
                <tr
                  aria-current={isYou ? 'true' : undefined}
                  className={cn(
                    '[&>td]:px-3 [&>td]:py-2',
                    row.zone === 'promotion' && 'bg-win/[0.06]',
                    row.zone === 'relegation' && 'bg-danger/[0.05]',
                    isYou && 'bg-pick/10 font-bold',
                  )}
                >
                  <td className="text-right tabular-nums">
                    <span className="inline-flex items-center gap-1.5">
                      <ZoneMarker zone={row.zone} />
                      {row.rank}
                    </span>
                    {ZONE_LABELS[row.zone] ? (
                      <span className="sr-only">, {ZONE_LABELS[row.zone]}</span>
                    ) : null}
                  </td>
                  <td className="max-w-[11rem] break-words">
                    <PlayerName name={row.playerName} picture />
                  </td>
                  <td className="text-right text-mute tabular-nums">{row.calledIt || ''}</td>
                  <td className="text-right font-display text-body font-bold tabular-nums">{row.total}</td>
                </tr>
                {index === lastPromotion && lastPromotion < rows.length - 1 ? (
                  <ZoneDivider label="Promotion" />
                ) : null}
              </Fragment>
            );
          })}
        </tbody>
      </table>
      <p className="border-t border-line px-4 py-3 text-caption text-mute">
        Top {PROMOTION_PLACES} go up and bottom {RELEGATION_PLACES} go down when the week ends on Sunday
        night. Points are the table’s, plus {UPSET_BONUS_POINTS} for every pick you called.
      </p>
      <div className="border-t border-line p-4">
        <p className="mb-2 text-caption font-semibold text-mute">All divisions</p>
        <DivisionLadder tier={division.tier} showNames />
      </div>
    </section>
  );
};

/** A chalk line across the table where a zone ends. */
const ZoneDivider = ({ label }: { readonly label: string }) => (
  <tr aria-hidden="true">
    <td colSpan={4} className="px-3 py-0">
      <div className="flex items-center gap-2 text-caption font-semibold text-mute">
        <span className="h-px flex-1 border-t border-dashed border-line" />
        {label}
        <span className="h-px flex-1 border-t border-dashed border-line" />
      </div>
    </td>
  </tr>
);

const HEAD_TO_HEAD_WORDS = {
  leading: 'You’re ahead',
  level: 'All square',
  trailing: 'You’re behind',
} as const;

const RESULT_WORDS = {
  leading: 'Won',
  level: 'Drew',
  trailing: 'Lost',
} as const;

const WEEK_FORMAT = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short' });

/** One earlier week's head-to-head: the opponent, the totals and who won. */
const MeetingRow = ({ meeting }: { readonly meeting: HeadToHeadMeeting }) => {
  const weekLabel = WEEK_FORMAT.format(new Date(`${meeting.weekStart}T00:00:00`));
  if (!meeting.opponent) {
    return (
      <li className="flex items-center justify-between gap-3 rounded-md bg-soft px-2.5 py-2 text-small">
        <span className="text-mute">Week of {weekLabel}</span>
        <span className="text-mute">Bye week</span>
      </li>
    );
  }
  const result = headToHeadState(meeting.yourTotal, meeting.theirTotal);
  return (
    <li className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-2 rounded-md bg-soft px-2.5 py-2 text-small">
      <span className="min-w-0">
        <span className="block text-caption text-mute">
          Week of {weekLabel} · {RESULT_WORDS[result]}
        </span>
        <span className="block truncate font-semibold">
          <PlayerName name={YOU} picture />
        </span>
      </span>
      <span className="font-display text-body font-bold whitespace-nowrap tabular-nums">
        {meeting.yourTotal}
        <span className="px-1 text-mute">–</span>
        {meeting.theirTotal}
      </span>
      <span className="min-w-0 truncate text-right font-semibold">
        <PlayerName name={meeting.opponent} picture />
      </span>
    </li>
  );
};

/** This week's one-on-one with someone from your division (higher weekly total wins), and the earlier ones. */
export const HeadToHeadTile = ({ progress }: { readonly progress: PlayerProgress }) => {
  const { opponent, yourTotal, theirTotal } = progress.headToHead;
  const history = progress.headToHeadHistory;
  return (
    <section
      id="head-to-head"
      aria-labelledby="h2h-title"
      className="scroll-mt-24 rounded-xl border border-line bg-surface p-4"
    >
      <div className="flex items-center gap-2">
        <HeadToHeadIcon className="size-6" />
        <h2 id="h2h-title" className="text-small font-semibold text-mute">
          Head-to-head this week
        </h2>
      </div>
      {opponent ? (
        <>
          <div className="mt-3 grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-2">
            <p className="min-w-0 truncate font-semibold">
              <PlayerName name={YOU} picture />
            </p>
            <p className="font-display text-[2rem] leading-none font-bold whitespace-nowrap tabular-nums">
              {yourTotal}
              <span className="px-1.5 text-mute">–</span>
              {theirTotal}
            </p>
            <p className="min-w-0 truncate text-right font-semibold">
              <PlayerName name={opponent} picture />
            </p>
          </div>
          <p className="mt-2 text-small text-mute">
            {HEAD_TO_HEAD_WORDS[headToHeadState(yourTotal, theirTotal)]}. Highest total by Sunday night wins.
          </p>
        </>
      ) : (
        <p className="mt-2 text-small text-mute">
          No opponent this week: your division has an odd number of players. You’re back on next week.
        </p>
      )}
      <div className="mt-4 border-t border-line pt-3">
        <h3 className="text-caption font-semibold text-mute">Previous meetings</h3>
        {history.length ? (
          <ul className="mt-2 grid gap-1.5">
            {history.map((meeting) => (
              <MeetingRow key={meeting.weekStart} meeting={meeting} />
            ))}
          </ul>
        ) : (
          <p className="mt-2 text-small text-mute">
            Your past head-to-heads show up here after the first week ends.
          </p>
        )}
      </div>
    </section>
  );
};

const StreakTile = ({ progress }: { readonly progress: PlayerProgress }) => {
  const { current, best } = progress.streak;
  return (
    <section aria-labelledby="streak-title" className="rounded-xl border border-line bg-surface p-4">
      <div className="flex items-center gap-2">
        <StreakIcon className="size-6" />
        <h2 id="streak-title" className="text-small font-semibold text-mute">
          Right in a row
        </h2>
      </div>
      <p className="mt-2 font-display text-[2.5rem] leading-none font-bold tabular-nums">{current}</p>
      <p className="mt-1 text-small text-mute">
        {current === 0
          ? 'Your next right pick starts a run.'
          : current >= best
            ? 'Your best run yet. Keep it going.'
            : `Best run: ${best}.`}
      </p>
    </section>
  );
};

const CalledItTile = ({ progress }: { readonly progress: PlayerProgress }) => {
  const { calledIt } = progress;
  return (
    <section aria-labelledby="called-it-title" className="rounded-xl border border-line bg-surface p-4">
      <div className="flex items-center gap-2">
        <CalledItIcon className="size-6" />
        <h2 id="called-it-title" className="text-small font-semibold text-mute">
          Called it this week
        </h2>
      </div>
      <p className="mt-2 font-display text-[2.5rem] leading-none font-bold tabular-nums">{calledIt.length}</p>
      {calledIt.length ? (
        <ul className="mt-3 grid gap-2">
          {calledIt.map((pick) => (
            <li
              key={`${pick.fixtureId}|${pick.marketKey}`}
              className="rounded-md bg-soft px-2.5 py-2 text-small"
            >
              <span className="font-semibold">{pick.pickText}</span>
              <span className="block text-caption text-mute">
                Only {percent(pick.share)} saw it coming · +{UPSET_BONUS_POINTS}
              </span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-1 text-small text-mute">
          Get a pick right that fewer than {Math.round(UPSET_MAX_SHARE * 100)}% of players made, and it lands
          here for +{UPSET_BONUS_POINTS}.
        </p>
      )}
    </section>
  );
};

/** The week at a glance: division, run of right picks and called-it picks. */
export const ProgressPanel = () => {
  const { data: progress, isError, refetch } = useProgressQuery();

  if (isError) {
    return (
      <div className="mb-8 rounded-xl border border-line bg-surface p-5">
        <p role="alert" className="font-semibold">
          Couldn’t load your division.
        </p>
        <Button className="mt-3" onClick={() => void refetch()}>
          Try again
        </Button>
      </div>
    );
  }
  if (!progress) return <div className="mb-8 h-96 animate-pulse rounded-xl bg-surface" aria-busy="true" />;

  return (
    <div className="mb-10 grid gap-3 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
      <DivisionCard progress={progress} />
      <div className="grid content-start gap-3 sm:grid-cols-2 lg:grid-cols-1">
        <HeadToHeadTile progress={progress} />
        <StreakTile progress={progress} />
        <CalledItTile progress={progress} />
      </div>
    </div>
  );
};
