'use client';

import { headToHeadState } from '@hunch/scoring';
import { YOU, type HeadToHeadMeeting } from '@hunch/supabase';
import { HeadToHeadIcon } from '@/components/progress-icons';
import { PlayerName } from '@/features/looks/player-name';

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
        <PlayerName name={meeting.opponent} picture linked />
      </span>
    </li>
  );
};

/** This week's one-on-one with someone from your division (higher weekly total wins), and the earlier ones. */
export const HeadToHeadTile = ({
  meeting,
  history,
}: {
  readonly meeting: HeadToHeadMeeting;
  readonly history: readonly HeadToHeadMeeting[];
}) => {
  const { opponent, yourTotal, theirTotal } = meeting;
  return (
    <section aria-labelledby="h2h-title" className="rounded-xl border border-line bg-surface p-4">
      <div className="flex items-center gap-2">
        <HeadToHeadIcon className="size-6" />
        <h3 id="h2h-title" className="text-small font-semibold text-mute">
          Your match this week
        </h3>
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
              <PlayerName name={opponent} picture linked />
            </p>
          </div>
          <p className="mt-2 text-small text-mute">
            {HEAD_TO_HEAD_WORDS[headToHeadState(yourTotal, theirTotal)]}. Highest total by Sunday night wins.
          </p>
        </>
      ) : (
        <p className="mt-2 text-small text-mute">
          No opponent this week: there’s an odd number of players. You’re back on next week.
        </p>
      )}
      <div className="mt-4 border-t border-line pt-3">
        <h4 className="text-caption font-semibold text-mute">Previous meetings</h4>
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
