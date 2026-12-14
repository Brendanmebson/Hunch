'use client';

import type { GroupCall, MarketFixture } from '@hunch/markets';
import type { Outcome, PickSet } from '@hunch/types';
import { Lock } from 'lucide-react';
import { memo } from 'react';
import { useSlipStore } from '@/features/slip/slip-store';
import { cn } from '@/lib/cn';
import { toPercent } from '@/lib/format';
import type { MarketCard as MarketCardModel } from './market-cards';
import { MarketOptions } from './market-options';

type MarketCardProps = {
  readonly fixture: MarketFixture;
  readonly card: MarketCardModel;
  /** The player's saved picks on this match. */
  readonly saved: PickSet | undefined;
  readonly isLocked: boolean;
  readonly outcome: Outcome | null;
  /** The group's calls on this card's markets, or null when they're hidden. */
  readonly groupCalls: readonly GroupCall[] | null;
};

const usePickedCount = (
  fixtureId: string,
  marketKeys: readonly string[],
  saved: PickSet | undefined,
  isLocked: boolean,
) =>
  useSlipStore((state) => {
    const current = (isLocked ? undefined : state.drafts[fixtureId]) ?? saved ?? {};
    return marketKeys.filter((key) => current[key] !== undefined).length;
  });

/** A titled card of options, with the group's call on those markets underneath. */
export const MarketCard = memo(({ fixture, card, saved, isLocked, outcome, groupCalls }: MarketCardProps) => {
  const keys = card.markets.map((market) => market.key);
  const pickedCount = usePickedCount(fixture.id, keys, saved, isLocked);
  const isLadder = card.markets.length > 1;
  const note = card.markets[0].note;

  return (
    <section className="rounded-lg border border-line bg-surface p-3.5" aria-label={card.title}>
      {/* Title on the left, options on the right: the options take the rest of the card. */}
      <div
        className={cn(
          'grid items-start gap-3',
          // Two squads side by side, with faces, need the card's whole width: title above.
          card.markets[0].isPlayerMarket ? '' : 'grid-cols-[minmax(0,7.5rem)_minmax(0,1fr)]',
        )}
      >
        <div className="min-w-0">
          <h3 className="font-display text-title font-bold break-words">{card.title}</h3>
          {isLocked ? (
            <span className="mt-1 inline-flex items-center gap-1 rounded-full bg-soft px-2 py-0.5 text-micro font-semibold text-mute">
              <Lock aria-hidden="true" className="size-3" />
              Closed
            </span>
          ) : null}
          {note ? <p className="mt-1 text-caption text-mute">{note}</p> : null}
          {pickedCount ? (
            <small className="mt-1 block text-caption font-medium text-mute">{pickedCount} picked</small>
          ) : null}
        </div>

        <div className="min-w-0">
          {isLadder ? (
            <div className="grid gap-1.5">
              {card.markets.map((market) => (
                <div
                  key={market.key}
                  className={
                    market.line === undefined ? '' : 'grid grid-cols-[auto_minmax(0,1fr)] items-center gap-2'
                  }
                >
                  {market.line === undefined ? null : (
                    <span className="min-w-12 text-small font-semibold whitespace-nowrap tabular-nums">
                      {market.line}
                    </span>
                  )}
                  <MarketOptions
                    fixture={fixture}
                    market={market}
                    saved={saved}
                    isLocked={isLocked}
                    outcome={outcome}
                  />
                </div>
              ))}
            </div>
          ) : (
            <MarketOptions
              fixture={fixture}
              market={card.markets[0]}
              saved={saved}
              isLocked={isLocked}
              outcome={outcome}
            />
          )}
        </div>
      </div>

      {groupCalls?.length ? (
        <p className="mt-2.5 border-t border-dashed border-line pt-2 text-caption text-mute">
          Group:{' '}
          {groupCalls.map((call, index) => (
            <span key={call.market.key}>
              {index ? ' · ' : ''}
              <b className="font-semibold text-ink">{call.optionLabel}</b> {toPercent(call.share)}% (
              {call.backers} of {call.totalPicks})
            </span>
          ))}
        </p>
      ) : null}
    </section>
  );
});
MarketCard.displayName = 'MarketCard';
