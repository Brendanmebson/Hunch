'use client';

import {
  BANKER_KEY,
  BANKER_MULTIPLIER,
  marketMapFor,
  pickEntries,
  pricesFor,
  settlePicks,
  type SettledPick,
} from '@hunch/markets';
import type { Fixture, PickSet } from '@hunch/types';
import { Check, Clock, Lock, MessageCircle, X } from 'lucide-react';
import Link from 'next/link';
import { PickPhoto } from '@/components/pick-photo';
import { whatsAppShareUrl } from '@/features/groups/invite';
import { resultCard, resultLink, resultMessage } from '@/features/share/share-links';
import { cn } from '@/lib/cn';
import { useOutcomeQuery, useTrackEvent } from '@/lib/data/queries';
import { useSquadFixtures } from '@/lib/data/use-squad-fixtures';
import { formatKickoff, formatMatchdays, plural } from '@/lib/format';

export type SlipState = 'open' | 'locked' | 'finished';

const STATE_LINE: Record<SlipState, { readonly icon: typeof Clock; readonly text: string }> = {
  open: { icon: Clock, text: 'Open · change it until the deadline' },
  locked: { icon: Lock, text: 'Locked for kick-off' },
  finished: { icon: Check, text: 'Full time' },
};

const signed = (points: number): string => (points > 0 ? `+${points}` : String(points).replace('-', '−'));

type CallView = {
  readonly key: string;
  readonly market: string;
  readonly label: string;
  /** Points for a right call in this market. */
  readonly worth: number;
  readonly settled: SettledPick | undefined;
};

/** A call's mark and points: right (+), wrong (−), void, or what it's worth while the match is still to play. */
const CallPoints = ({ call }: { readonly call: CallView }) => {
  const verdict = call.settled?.verdict;
  if (verdict === undefined) {
    return <span className="text-caption font-medium text-mute">{`${signed(call.worth)} if right`}</span>;
  }
  if (verdict === null) return <span className="text-caption font-medium text-mute">void</span>;
  if (!verdict)
    return (
      <span className="flex items-center gap-1 text-caption text-danger">
        <X aria-hidden="true" className="size-4" />
        {signed(call.settled?.points ?? 0)}
      </span>
    );
  return (
    <span className="flex items-center gap-1 text-caption text-pick">
      <Check aria-hidden="true" className="size-4" />
      {signed(call.settled?.points ?? call.worth)}
    </span>
  );
};

type SlipTicketProps = {
  readonly fixture: Fixture;
  readonly picks: PickSet;
  readonly state: SlipState;
};

/** One match's Hunch Slip as a ticket: the calls, and how they've gone once it's full time. */
export const SlipTicket = ({ fixture: listed, picks, state }: SlipTicketProps) => {
  const [fixture = listed] = useSquadFixtures([listed], { [listed.id]: picks });
  const { data: outcome } = useOutcomeQuery(fixture.id, state === 'finished');
  const track = useTrackEvent();
  const markets = marketMapFor(fixture);
  const prices = pricesFor(fixture);
  const result = outcome ? settlePicks(fixture, outcome, picks) : null;
  const settledByCall = new Map(result?.picks.map((pick) => [`${pick.marketKey}:${pick.optionKey}`, pick]));
  const calls = pickEntries(picks).flatMap(([marketKey, optionKey]) => {
    const market = markets.get(marketKey);
    const option = market?.options.find((entry) => entry.key === optionKey);
    if (!market || !option) return [];
    const key = `${marketKey}:${optionKey}`;
    const isBanker = picks[BANKER_KEY] === marketKey;
    return [
      {
        key,
        market: isBanker ? `${market.name} · Banker` : market.name,
        label: option.shortLabel ?? option.label,
        photoUrl: option.photoUrl,
        worth: prices(marketKey, optionKey).points * (isBanker ? BANKER_MULTIPLIER : 1),
        settled: settledByCall.get(key),
      },
    ];
  });
  const line = STATE_LINE[state];
  const Icon = line.icon;

  return (
    <article
      className="relative overflow-hidden rounded-xl border border-line bg-surface"
      aria-label={`Hunch Slip, ${fixture.home.name} v ${fixture.away.name}`}
    >
      <header className="flex items-start justify-between gap-3 bg-pitch px-4 py-3 text-chalk">
        <div className="min-w-0">
          <p className="text-micro tracking-wide uppercase opacity-80">Hunch Slip</p>
          <p className="font-display text-title font-bold break-words">
            {fixture.home.name} v {fixture.away.name}
          </p>
        </div>
        <p className="shrink-0 text-caption opacity-90">{formatKickoff(fixture.kickoffAt)}</p>
      </header>

      <ul className="grid gap-1 px-4 py-3">
        {calls.map((call) => (
          <li key={call.key} className="flex items-center justify-between gap-3 text-small">
            <span className="text-mute">{call.market}</span>
            <span className="flex items-center gap-2 font-semibold">
              {call.photoUrl ? <PickPhoto src={call.photoUrl} /> : null}
              {call.label}
              <CallPoints call={call} />
            </span>
          </li>
        ))}
      </ul>

      {/* Perforated edge, like a ticket stub. */}
      <div className="relative mx-3 border-t border-dashed border-line" aria-hidden="true">
        <span className="absolute -top-2.5 -left-4 size-5 rounded-full bg-canvas" />
        <span className="absolute -top-2.5 -right-4 size-5 rounded-full bg-canvas" />
      </div>

      <footer className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 text-caption">
        <p className="flex items-center gap-1.5 text-mute">
          <Icon aria-hidden="true" className="size-4" />
          {result
            ? `${result.right} of ${result.counted} right · ${signed(result.points)} points`
            : `${plural(calls.length, 'call')} · ${line.text}`}
        </p>
        {result && result.counted > 0 ? (
          <button
            type="button"
            className="inline-flex min-h-11 items-center gap-1.5 font-semibold text-pick"
            onClick={() => {
              track('result_shared');
              const card = resultCard({
                right: result.right,
                counted: result.counted,
                match: `${fixture.home.name} v ${fixture.away.name}`,
                points: result.points,
              });
              const text = resultMessage(card, resultLink(window.location.origin, card));
              window.open(whatsAppShareUrl(text), '_blank', 'noopener');
            }}
          >
            <MessageCircle aria-hidden="true" className="size-4" />
            Share result
          </button>
        ) : null}
        <Link
          href={`/match/${fixture.id}`}
          className={cn(
            'font-semibold underline underline-offset-2',
            state === 'open' ? 'text-ink' : 'text-mute',
          )}
        >
          {state === 'open' ? 'Edit slip' : 'View match'}
        </Link>
      </footer>
    </article>
  );
};

/** Hunchweek label for a set of kick-offs, e.g. "Hunchweek · Fri 4 – Mon 7 December". */
export const hunchweekLabel = (firstDate: string, lastDate: string): string =>
  `Hunchweek · ${formatMatchdays(`${firstDate}T12:00:00Z`, `${lastDate}T12:00:00Z`)}`;
