'use client';

import type { Fixture, MatchEvent } from '@hunch/types';
import { ArrowDownLeft, ArrowUpRight } from 'lucide-react';
import { useMatchEventsQuery } from '@/lib/data/queries';
import { cn } from '@/lib/cn';

const minuteOf = (event: MatchEvent): string => `${event.minute}${event.extra ? `+${event.extra}` : ''}′`;

const LABEL: Readonly<Record<MatchEvent['kind'], string>> = {
  goal: 'Goal',
  penalty: 'Penalty',
  'own-goal': 'Own goal',
  yellow: 'Yellow card',
  'second-yellow': 'Second yellow',
  red: 'Red card',
  sub: 'Substitution',
};

const CardMark = ({ className }: { readonly className: string }) => (
  <span aria-hidden="true" className={cn('inline-block h-4 w-3 rounded-[2px]', className)} />
);

const Mark = ({ kind }: { readonly kind: MatchEvent['kind'] }) => {
  if (kind === 'yellow') return <CardMark className="bg-yellow-400" />;
  if (kind === 'red' || kind === 'second-yellow') return <CardMark className="bg-red-600" />;
  if (kind === 'sub') return <ArrowUpRight aria-hidden="true" className="size-4 text-pitch-deep" />;
  return (
    <span aria-hidden="true" className="text-small leading-none">
      ⚽
    </span>
  );
};

const Detail = ({ event }: { readonly event: MatchEvent }) => (
  <span className="min-w-0 break-words">
    <span className="font-semibold">{event.player ?? LABEL[event.kind]}</span>
    {event.kind === 'penalty' ? ' (pen)' : event.kind === 'own-goal' ? ' (og)' : ''}
    {event.kind === 'sub' && event.other ? (
      <span className="block text-mute">
        <ArrowDownLeft aria-hidden="true" className="mr-1 inline size-3.5 text-danger" />
        {event.other} on
      </span>
    ) : null}
  </span>
);

const Row = ({ event }: { readonly event: MatchEvent }) => (
  <li className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-start gap-2 border-b border-line py-2 text-small">
    <span className="text-right">{event.side === 'H' ? <Detail event={event} /> : null}</span>
    <span className="grid w-14 justify-items-center gap-0.5">
      <span className="font-display font-bold tabular-nums">{minuteOf(event)}</span>
      <span title={LABEL[event.kind]}>
        <span className="sr-only">{LABEL[event.kind]}</span>
        <Mark kind={event.kind} />
      </span>
    </span>
    <span>{event.side === 'A' ? <Detail event={event} /> : null}</span>
  </li>
);

type MatchTimelineProps = {
  readonly fixture: Fixture;
  /** Hold off asking the feed, e.g. on a card that hasn't been opened. */
  readonly enabled?: boolean;
};

/** Goals, yellow and red cards and substitutions in order, home on the left and away on the right. */
export const MatchTimeline = ({ fixture, enabled = true }: MatchTimelineProps) => {
  const { data: events, isLoading } = useMatchEventsQuery(fixture.id, fixture.status.kind, enabled);
  if (isLoading) return <div className="h-16 animate-pulse rounded-lg bg-soft" aria-busy="true" />;
  if (!events || events.length === 0) {
    return <p className="text-small text-mute">No goals, cards or changes to show yet.</p>;
  }
  return (
    <ol aria-label="Match events">
      {events.map((event, index) => (
        <Row key={`${event.minute}-${event.extra}-${event.kind}-${index}`} event={event} />
      ))}
    </ol>
  );
};
