import { PASS_MAX_TIER } from '@hunch/scoring';
import type { ReactNode } from 'react';
import { DivisionBadge, CalledItIcon, StreakIcon, ZoneMarker } from '@/components/progress-icons';
import { cn } from '@/lib/cn';
import { APP_OVERVIEW_SECTION } from './content';
import { Reveal } from './reveal';
import { PersonAvatar, PersonName } from './sample-person';
import { SectionHeading } from './section-heading';

type CardProps = {
  readonly title: string;
  readonly icon?: ReactNode;
  readonly children: ReactNode;
};

/** The same card the app's home screen uses, drawn without a link. */
const OverviewCard = ({ title, icon, children }: CardProps) => (
  <article className="flex h-full flex-col rounded-xl border border-line bg-surface p-4">
    <h3 className="flex items-center gap-2 font-display text-title font-bold">
      {icon}
      {title}
    </h3>
    <div className="mt-3 flex flex-1 flex-col text-small">{children}</div>
  </article>
);

const Mute = ({ className, children }: { readonly className?: string; readonly children: ReactNode }) => (
  <span className={cn('text-mute', className)}>{children}</span>
);

const TodayCard = () => (
  <>
    <span>
      <b className="font-display text-heading font-bold tabular-nums">4</b> matches still open · 1 live
    </span>
    <Mute className="mt-1">You’ve picked 2 of 4.</Mute>
  </>
);

const PassCard = () => (
  <>
    <span className="flex items-baseline justify-between gap-2">
      <span className="font-display text-heading font-bold">
        Tier 7<span className="font-sans text-small font-medium text-mute"> of {PASS_MAX_TIER}</span>
      </span>
      <span className="rounded-full bg-referee px-2.5 py-0.5 text-caption font-bold text-referee-ink">
        2 to claim
      </span>
    </span>
    <span className="mt-2 block h-2 overflow-hidden rounded-full bg-soft" aria-hidden="true">
      <span className="block h-full w-3/5 rounded-full bg-pitch" />
    </span>
    <Mute className="mt-2">220 XP to tier 8. Pick matches to earn it.</Mute>
  </>
);

const MissionsCard = () => (
  <>
    <span className="font-display text-heading font-bold">2 of 3 done today</span>
    <Mute className="mt-1">Side quests, penalties and keepy-ups.</Mute>
  </>
);

const CheckInCard = () => (
  <>
    <span>
      <b className="font-display text-heading font-bold tabular-nums">3</b> day streak
    </span>
    <span aria-hidden="true" className="mt-2 grid grid-cols-7 gap-1">
      {[1, 2, 3, 4, 5, 6, 7].map((day) => (
        <span
          key={day}
          className={cn(
            'rounded-md py-1.5 text-center text-micro font-bold',
            day <= 3 ? 'bg-referee text-referee-ink' : 'bg-soft text-mute',
          )}
        >
          {day}
        </span>
      ))}
    </span>
  </>
);

const QuizCard = () => (
  <>
    <span className="font-display text-heading font-bold">10 questions</span>
    <Mute className="mt-1">The same for everyone, new every day.</Mute>
  </>
);

const TABLE_ROWS = [
  { rank: 1, who: 'first', points: 42, you: false },
  { rank: 2, who: 'you', points: 38, you: true },
  { rank: 3, who: 'second', points: 35, you: false },
] as const;

const TableCard = () => (
  <span className="grid gap-1.5">
    {TABLE_ROWS.map((row) => (
      <span
        key={row.who}
        className={cn(
          'grid grid-cols-[1.5rem_1.5rem_minmax(0,1fr)_auto] items-center gap-2',
          row.you && 'font-bold',
        )}
      >
        <span className="text-right text-mute tabular-nums">{row.rank}</span>
        <PersonAvatar who={row.who} className="size-6" />
        <span className="truncate">
          <PersonName who={row.who} />
        </span>
        <span className="font-display font-bold tabular-nums">{row.points} pts</span>
      </span>
    ))}
  </span>
);

const HeadToHeadCard = () => (
  <span className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-2">
    <span className="flex min-w-0 items-center gap-2 font-semibold">
      <PersonAvatar who="you" className="size-8" />
      You
    </span>
    <span className="font-display text-heading font-bold tabular-nums">
      14<span className="px-1 text-mute">–</span>11
    </span>
    <span className="flex min-w-0 items-center justify-end gap-2 font-semibold">
      <PersonName who="second" />
      <PersonAvatar who="second" className="size-8" />
    </span>
  </span>
);

const DivisionCard = () => (
  <span className="flex items-center gap-3">
    <DivisionBadge tier={4} className="h-12 w-10" />
    <span className="min-w-0">
      <span className="block font-semibold">Division One</span>
      <span className="flex items-center gap-1.5 text-mute">
        <ZoneMarker zone="promotion" />
        3rd of 20 · 31 pts
      </span>
    </span>
  </span>
);

const RunCard = () => (
  <span className="flex items-end gap-6">
    <span>
      <span className="block font-display text-[2rem] leading-none font-bold tabular-nums">6</span>
      <Mute className="text-caption">right in a row</Mute>
    </span>
    <span>
      <span className="flex items-center gap-1 font-display text-[2rem] leading-none font-bold tabular-nums">
        3
        <CalledItIcon className="size-5" />
      </span>
      <Mute className="text-caption">called this week</Mute>
    </span>
  </span>
);

/** The app home's snippet cards, laid out as a landing section. */
export const AppOverview = () => (
  <section aria-labelledby="app-overview-title" className="px-4 pt-20 sm:px-6 sm:pt-28">
    <SectionHeading
      id="app-overview-title"
      title={APP_OVERVIEW_SECTION.title}
      body={APP_OVERVIEW_SECTION.body}
    />
    <div className="mx-auto mt-10 grid max-w-[72rem] gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {[
        { title: 'Today', body: <TodayCard /> },
        { title: 'Missions and games', body: <MissionsCard /> },
        { title: 'Daily check-in', body: <CheckInCard /> },
        { title: 'Season pass', body: <PassCard /> },
        { title: `${APP_OVERVIEW_SECTION.groupName} table`, body: <TableCard /> },
        { title: 'Head-to-head', body: <HeadToHeadCard /> },
        { title: 'Your division', body: <DivisionCard /> },
        { title: 'Your run', body: <RunCard />, icon: <StreakIcon className="size-6" /> },
        { title: 'Daily quiz', body: <QuizCard /> },
      ].map((card, index) => (
        <Reveal key={card.title} delay={index * 0.05}>
          <OverviewCard title={card.title} {...(card.icon ? { icon: card.icon } : {})}>
            {card.body}
          </OverviewCard>
        </Reveal>
      ))}
    </div>
  </section>
);
