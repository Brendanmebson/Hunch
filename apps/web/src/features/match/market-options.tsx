'use client';

import type { Market, MarketFixture, MarketOption } from '@hunch/markets';
import type { Outcome, PickSet } from '@hunch/types';
import { MAX_PICKS_PER_MATCH, pickCount, picksContradict, pricesFor } from '@hunch/markets';
import { useCallback, useMemo } from 'react';
import { useDraftOption, useSlipStore } from '@/features/slip/slip-store';
import { useSlip } from '@/features/slip/use-slip';
import { OptionButton } from './option-button';

type MarketOptionsProps = {
  readonly fixture: MarketFixture;
  readonly market: Market;
  /** The player's saved picks on this match. */
  readonly saved: PickSet | undefined;
  readonly isLocked: boolean;
  readonly outcome: Outcome | null;
};

/** One market's options, laid out for its kind: score grid, two squads, or a row. */
export const MarketOptions = ({ fixture, market, saved, isLocked, outcome }: MarketOptionsProps) => {
  const picked = useDraftOption(fixture.id, market.key, saved?.[market.key], isLocked);
  const toggle = useSlipStore((state) => state.toggle);
  const draft = useSlipStore((state) => state.drafts[fixture.id]);
  const onPick = useCallback(
    (optionKey: string) => toggle(fixture.id, market.key, optionKey, saved),
    [toggle, fixture.id, market.key, saved],
  );

  const current = (isLocked ? undefined : draft) ?? saved ?? {};
  const { fullFixtureIds } = useSlip();
  const isWeekFull = fullFixtureIds.has(fixture.id);
  const isFull =
    !isLocked &&
    current[market.key] === undefined &&
    (pickCount(current) >= MAX_PICKS_PER_MATCH || isWeekFull);
  const prices = pricesFor(fixture);

  // An option is greyed out when adding it would leave no scoreline that fits every pick on the match.
  const blockedKeys = useMemo(() => {
    if (isLocked) return new Set<string>();
    const slip = draft ?? saved ?? {};
    return new Set(
      market.options
        .filter((option) => picksContradict(fixture, { ...slip, [market.key]: option.key }))
        .map((option) => option.key),
    );
  }, [isLocked, fixture, market, draft, saved]);
  const renderOption = (option: MarketOption, className?: string, isPlayer = false) => (
    <OptionButton
      key={option.key}
      option={option}
      price={prices(market.key, option.key)}
      crest={teamFor(fixture, option)}
      isPicked={picked === option.key}
      isLocked={isLocked}
      isBlocked={blockedKeys.has(option.key)}
      isFull={isFull}
      verdict={outcome && picked === option.key ? market.settle(outcome, option.key) : null}
      onPick={onPick}
      isPlayer={isPlayer}
      {...(className === undefined ? {} : { className })}
    />
  );

  if (market.grid) {
    const cells = market.options.filter((option) => option.key !== 'oth');
    const other = market.options.find((option) => option.key === 'oth');
    return (
      <>
        <p className="mb-1.5 text-caption text-mute">
          {fixture.home.name} goals down, {fixture.away.name} goals across
        </p>
        <div
          className="grid gap-1.5"
          style={{ gridTemplateColumns: `repeat(${market.grid}, minmax(0, 1fr))` }}
        >
          {cells.map((option) => renderOption(option, 'px-0 tabular-nums'))}
        </div>
        {other ? <div className="mt-1.5 flex">{renderOption(other)}</div> : null}
      </>
    );
  }

  if (market.isPlayerMarket) {
    const none = market.options.find((option) => option.key === 'none');
    const side = (prefix: 'H' | 'A') => market.options.filter((option) => option.key.startsWith(prefix));
    return (
      <>
        <div className="grid grid-cols-2 gap-2.5">
          {(
            [
              ['H', fixture.home.name],
              ['A', fixture.away.name],
            ] as const
          ).map(([prefix, team]) => (
            <div key={prefix} className="min-w-0">
              <p className="mb-1.5 text-caption font-bold break-words">{team}</p>
              <div className="flex flex-col gap-1.5">
                {side(prefix).map((option) => renderOption(option, undefined, true))}
              </div>
            </div>
          ))}
        </div>
        {none ? <div className="mt-1.5 flex">{renderOption(none)}</div> : null}
      </>
    );
  }

  return (
    <>
      <div className="flex flex-wrap gap-2">
        {market.options.map((option) => renderOption(option, 'min-h-14 flex-[1_1_9rem] text-body'))}
      </div>
    </>
  );
};

/** A team option ("Liverpool", "Man City") shows that club's crest; other options show none. */
const teamFor = (fixture: MarketFixture, option: MarketOption) => {
  if (option.label === fixture.home.name) return fixture.home;
  if (option.label === fixture.away.name) return fixture.away;
  return undefined;
};
