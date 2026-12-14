import { MARKET_CATEGORIES, type GroupCallSummary, type Market } from '@hunch/markets';
import type { Fixture, Group } from '@hunch/types';
import { inkOn } from '@hunch/ui-tokens';
import { ChevronDown, Lock } from 'lucide-react';
import { PickPhoto } from '@/components/pick-photo';
import { CallChips } from '@/features/calls/call-chips';
import { GoalsLadder } from '@/features/calls/goals-ladder';
import { StrengthTag } from '@/features/calls/strength-tag';
import { plural, toPercent } from '@/lib/format';

/** The face of the player a group backed, when the option is a player we have a photo of. */
const PlayerFace = ({ market, label }: { readonly market: Market; readonly label: string }) => {
  const src = market.options.find((option) => option.label === label)?.photoUrl;
  return src ? <PickPhoto src={src} className="mr-1.5 inline-block align-middle" /> : null;
};

/** Shares under this are too narrow to print inside the bar. */
const MIN_LABELLED_SHARE = 12;
const SCORES_SHOWN = 4;

type GroupCallPanelProps = {
  readonly fixture: Fixture;
  readonly group: Group;
  readonly call: GroupCallSummary;
  readonly canSee: boolean;
};

export const GroupCallPanel = ({ fixture, group, call, canSee }: GroupCallPanelProps) => {
  if (!canSee) {
    return (
      <div className="flex items-center gap-3.5">
        <Lock aria-hidden="true" className="size-10 shrink-0 text-pick" />
        <div>
          <h3 className="font-display text-title font-bold">
            {group.name} keeps calls hidden until you pick
          </h3>
          <p className="mt-1 text-small text-mute">
            {group.kind === 'private'
              ? `${call.playerCount} of ${group.memberNames.length} have`
              : call.playerCount === 1
                ? '1 person has'
                : `${call.playerCount} people have`}{' '}
            picked. Save yours to see what they think.
          </p>
        </div>
      </div>
    );
  }
  return (
    <>
      <CallChips calls={call.topCalls} />
      <div className="mt-4 grid gap-6 md:grid-cols-2">
        <div>
          <ResultSplit fixture={fixture} call={call} />
          <MostPickedScores call={call} />
        </div>
        <div>
          <p className="mb-2 text-caption font-semibold text-mute">How many goals</p>
          <GoalsLadder tallies={call.tallies} />
        </div>
      </div>
      <EveryCall call={call} groupName={group.name} />
    </>
  );
};

const ResultSplit = ({ fixture, call }: { readonly fixture: Fixture; readonly call: GroupCallSummary }) => {
  const tally = call.tallies.get('1x2');
  const counts = { H: tally?.get('H') ?? 0, D: tally?.get('D') ?? 0, A: tally?.get('A') ?? 0 };
  const total = counts.H + counts.D + counts.A;
  if (!total) return <p className="text-caption font-semibold text-mute">Who wins: no picks yet</p>;
  const share = (count: number) => toPercent(count / total);
  const segments = [
    {
      key: 'H',
      share: share(counts.H),
      background: fixture.home.colour,
      ink: inkOn(fixture.home.colour),
      label: fixture.home.name,
    },
    { key: 'D', share: share(counts.D), background: '#7b8a81', ink: '#ffffff', label: 'Draw' },
    {
      key: 'A',
      share: share(counts.A),
      background: fixture.away.colour,
      ink: inkOn(fixture.away.colour),
      label: fixture.away.name,
    },
  ];
  return (
    <figure>
      <figcaption className="mb-2 text-caption font-semibold text-mute">
        Who wins ({plural(total, 'pick')})
      </figcaption>
      <div className="flex h-8.5 overflow-hidden rounded-lg text-caption font-bold">
        {segments.map((segment) => (
          <div
            key={segment.key}
            className="grid place-items-center overflow-hidden whitespace-nowrap"
            style={{ width: `${segment.share}%`, background: segment.background, color: segment.ink }}
          >
            {segment.share > MIN_LABELLED_SHARE ? `${segment.share}%` : ''}
          </div>
        ))}
      </div>
      <div className="mt-1.5 flex justify-between gap-2 text-caption text-mute">
        {segments.map((segment) => (
          <span key={segment.key} className="min-w-0 truncate">
            {segment.label}
            <span className="sr-only"> {segment.share}%</span>
          </span>
        ))}
      </div>
    </figure>
  );
};

const MostPickedScores = ({ call }: { readonly call: GroupCallSummary }) => {
  const scores = [...(call.tallies.get('cs') ?? new Map<string, number>()).entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, SCORES_SHOWN);
  return (
    <>
      <p className="mt-5 mb-2 text-caption font-semibold text-mute">Most picked scores</p>
      {scores.length ? (
        <ul className="flex flex-wrap gap-2">
          {scores.map(([score, count]) => (
            <li key={score} className="rounded-lg border border-line px-3 py-1.5 text-center">
              <b className="block font-display text-heading leading-tight">
                {score === 'oth' ? 'Other' : score.replace('-', '–')}
              </b>
              <span className="text-caption text-mute">{plural(count, 'pick')}</span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="rounded-md bg-soft px-2.5 py-1.5 text-small text-mute">Nobody has picked a score yet</p>
      )}
    </>
  );
};

/** Every call beyond the top four, closed until asked for. Split markets are one line, not rows. */
const EveryCall = ({ call, groupName }: { readonly call: GroupCallSummary; readonly groupName: string }) => (
  <details className="group/every mt-6 border-t border-line pt-4">
    <summary className="flex min-h-11 cursor-pointer list-none items-center gap-2 font-display text-title font-bold [&::-webkit-details-marker]:hidden">
      <ChevronDown
        aria-hidden="true"
        className="size-5 text-mute transition-transform group-open/every:rotate-180"
      />
      {call.calls.length ? `See all ${plural(call.calls.length, 'call')}` : 'No other calls yet'}
      {call.splitCount ? (
        <span className="ml-auto font-sans text-caption font-medium text-mute">
          Split on {plural(call.splitCount, 'market')}
        </span>
      ) : null}
    </summary>
    <p className="mt-1 mb-2 text-caption text-mute">
      A call is a market at least three players picked, with more than half backing one option.{' '}
      {plural(call.playerCount, 'player')} in {groupName}.
    </p>
    {call.calls.length === 0 ? (
      <p className="rounded-md bg-soft px-2.5 py-1.5 text-small text-mute">
        No market has three people agreeing yet.
      </p>
    ) : (
      MARKET_CATEGORIES.map((category) => {
        const rows = call.calls.filter((entry) => entry.market.category === category);
        if (!rows.length) return null;
        return (
          <section key={category} aria-label={category}>
            <h4 className="mt-4 mb-1 text-caption font-bold text-mute">{category}</h4>
            <ul>
              {rows.map((entry) => (
                <li
                  key={entry.market.key}
                  className="grid grid-cols-[minmax(0,1fr)_5.2em_4.2em] items-center gap-x-3 border-b border-line py-2 text-small md:grid-cols-[minmax(0,11em)_minmax(0,1.4fr)_minmax(0,1fr)_5.2em_4.2em]"
                >
                  <span className="col-span-full text-mute md:col-span-1">{entry.market.card}</span>
                  <span className="font-bold break-words">
                    <PlayerFace market={entry.market} label={entry.optionLabel} />
                    {entry.optionLabel}
                    {entry.runnerUp ? (
                      <small className="block text-caption font-normal text-mute">
                        next: {entry.runnerUp.optionLabel} {toPercent(entry.runnerUp.share)}%
                      </small>
                    ) : null}
                  </span>
                  <span
                    aria-hidden="true"
                    className="hidden h-2.5 overflow-hidden rounded-full bg-soft md:block"
                  >
                    <span className="block h-full bg-pick" style={{ width: `${toPercent(entry.share)}%` }} />
                  </span>
                  <span className="text-right whitespace-nowrap text-mute tabular-nums">
                    {entry.backers} of {entry.totalPicks}
                  </span>
                  <StrengthTag share={entry.share} />
                </li>
              ))}
            </ul>
          </section>
        );
      })
    )}
  </details>
);
