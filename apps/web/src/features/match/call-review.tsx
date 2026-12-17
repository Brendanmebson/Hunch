import {
  marketMapFor,
  settlePicks,
  type GroupCall,
  type GroupCallSummary,
} from '@hunch/markets';
import type { Fixture, Group, Outcome, PickSet } from '@hunch/types';
import { PickPhoto } from '@/components/pick-photo';
import { StrengthTag } from '@/features/calls/strength-tag';
import { plural, toPercent } from '@/lib/format';
import { GroupCallPanel } from './group-call-panel';
import { VerdictMark } from './verdict-mark';

/** Calls shown before "show the rest", so a busy match doesn't turn into a long page. */
const CALLS_SHOWN = 6;

const CallRow = ({ entry, outcome }: { readonly entry: GroupCall; readonly outcome: Outcome | null }) => {
  const photo = entry.market.options.find((option) => option.key === entry.optionKey)?.photoUrl;
  return (
    <li className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-0.5 border-b border-line py-2.5 text-small sm:grid-cols-[minmax(0,12em)_minmax(0,1fr)_auto_auto_5em]">
      <span className="text-mute sm:col-start-1">{entry.market.card}</span>
      <span className="font-bold break-words sm:col-start-2">
        {photo ? <PickPhoto src={photo} className="mr-1.5 inline-block align-middle" /> : null}
        {entry.optionLabel}
        <small className="ml-2 font-normal text-mute tabular-nums">
          {toPercent(entry.share)}% · {entry.backers} of {entry.totalPicks}
        </small>
      </span>
      <span className="hidden sm:block">
        <StrengthTag share={entry.share} />
      </span>
      <span className="row-span-2 row-start-1 self-center justify-self-end sm:row-span-1 sm:col-start-5">
        <VerdictMark
          verdict={outcome ? entry.market.settle(outcome, entry.optionKey) : null}
          isSettled={outcome !== null}
        />
      </span>
    </li>
  );
};

type CallLinesProps = {
  readonly fixture: Fixture;
  readonly group: Group;
  readonly call: GroupCallSummary;
  readonly canSee: boolean;
  readonly outcome: Outcome | null;
};

/**
 * The group's call once picks are closed: one line per market the group agreed on, with whether it
 * came off after full time. The strongest few show first; the rest are one tap away.
 */
export const CallLines = ({ fixture, group, call, canSee, outcome }: CallLinesProps) => {
  if (!canSee) return <GroupCallPanel fixture={fixture} group={group} call={call} canSee={false} />;
  if (call.calls.length === 0)
    return (
      <p className="rounded-md bg-soft px-2.5 py-1.5 text-small text-mute">
        No market had three people agreeing, so there is no call on this match.
      </p>
    );
  const shown = call.calls.slice(0, CALLS_SHOWN);
  const rest = call.calls.slice(CALLS_SHOWN);
  const right = outcome ? call.calls.filter((entry) => entry.market.settle(outcome, entry.optionKey) === true) : [];
  const counted = outcome ? call.calls.filter((entry) => entry.market.settle(outcome, entry.optionKey) !== null) : [];
  return (
    <>
      {outcome ? (
        <p className="mb-1 font-semibold">
          {group.name} got {right.length} of {plural(counted.length, 'call')} right.
        </p>
      ) : (
        <p className="mb-1 text-small text-mute">
          What {group.name} agreed on before picks closed. {plural(call.playerCount, 'player')} picked.
        </p>
      )}
      <ul>
        {shown.map((entry) => (
          <CallRow key={entry.market.key} entry={entry} outcome={outcome} />
        ))}
      </ul>
      {rest.length ? (
        <details className="mt-1">
          <summary className="flex min-h-11 cursor-pointer items-center text-small font-semibold">
            Show the other {plural(rest.length, 'call')}
          </summary>
          <ul>
            {rest.map((entry) => (
              <CallRow key={entry.market.key} entry={entry} outcome={outcome} />
            ))}
          </ul>
        </details>
      ) : null}
    </>
  );
};

/** Your own picks on a match that is closed: what you chose, and whether it came off after full time. */
export const MyPicksReview = ({
  fixture,
  saved,
  outcome,
}: {
  readonly fixture: Fixture;
  readonly saved: PickSet | undefined;
  readonly outcome: Outcome | null;
}) => {
  const markets = marketMapFor(fixture);
  const settled = outcome ? settlePicks(fixture, outcome, saved ?? {}).picks : null;
  const rows = settled
    ? settled
    : Object.entries(saved ?? {})
        .filter(([key]) => markets.has(key))
        .map(([marketKey, optionKey]) => ({ marketKey, optionKey, verdict: null, points: 0, isBanker: false }));
  if (rows.length === 0)
    return <p className="rounded-md bg-soft px-2.5 py-1.5 text-small text-mute">You made no picks on this match.</p>;
  return (
    <ul>
      {rows.map((pick) => {
        const market = markets.get(pick.marketKey);
        if (!market) return null;
        const label = market.options.find((option) => option.key === pick.optionKey)?.label ?? pick.optionKey;
        return (
          <li
            key={pick.marketKey}
            className="flex items-center justify-between gap-3 border-b border-line py-2.5 text-small"
          >
            <span className="min-w-0">
              <span className="block text-mute">{market.card}</span>
              <span className="font-bold break-words">{label}</span>
              {pick.isBanker ? (
                <span className="ml-2 rounded-sm bg-referee/45 px-1.5 py-0.5 text-micro font-bold">Banker</span>
              ) : null}
            </span>
            <span className="flex shrink-0 items-center gap-3">
              {settled && pick.verdict !== null ? (
                <span className="font-display font-bold tabular-nums">
                  {pick.points > 0 ? '+' : ''}
                  {pick.points}
                </span>
              ) : null}
              {settled ? <VerdictMark verdict={pick.verdict} isSettled /> : <span className="text-caption text-mute">Pending</span>}
            </span>
          </li>
        );
      })}
    </ul>
  );
};
