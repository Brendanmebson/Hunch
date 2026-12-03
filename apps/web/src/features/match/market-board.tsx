'use client';

import { MARKET_CATEGORIES, marketsFor, type GroupCallSummary } from '@hunch/markets';
import type { Fixture, Outcome, PickSet } from '@hunch/types';
import { useMemo } from 'react';
import { groupIntoCards } from './market-cards';
import { MarketCard } from './market-card';

type MarketBoardProps = {
  readonly fixture: Fixture;
  readonly savedPicks: Readonly<Record<string, PickSet>>;
  readonly isLocked: boolean;
  readonly outcome: Outcome | null;
  readonly call: GroupCallSummary | undefined;
  readonly canSeeCall: boolean;
};

const categoryAnchor = (category: string) => `markets-${category.toLowerCase()}`;

const jumpTo = (category: string) => {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  document
    .getElementById(categoryAnchor(category))
    ?.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth' });
};

/** Every market on the match, card by card, grouped into categories with jump links. */
export const MarketBoard = ({
  fixture,
  savedPicks,
  isLocked,
  outcome,
  call,
  canSeeCall,
}: MarketBoardProps) => {
  const cards = useMemo(() => groupIntoCards(marketsFor(fixture)), [fixture]);
  const categories = MARKET_CATEGORIES.filter((category) => cards.some((card) => card.category === category));
  const callsByMarket = useMemo(
    () => new Map((call?.marketCalls ?? []).map((entry) => [entry.market.key, entry] as const)),
    [call],
  );
  const callsByCard = useMemo(
    () =>
      new Map(
        cards.map((card) => [
          card.title,
          card.markets.flatMap((market) => {
            const entry = callsByMarket.get(market.key);
            return entry ? [entry] : [];
          }),
        ]),
      ),
    [cards, callsByMarket],
  );

  return (
    <>
      <nav
        aria-label="Market categories"
        className="-mx-4 flex gap-1.5 overflow-x-auto px-4 pb-1.5 sm:mx-0 sm:px-0"
      >
        {categories.map((category) => (
          <button
            key={category}
            type="button"
            onClick={() => jumpTo(category)}
            className="inline-flex min-h-11 shrink-0 items-center rounded-full border border-line bg-surface px-4 text-small font-medium hover:border-pick"
          >
            {category}
          </button>
        ))}
      </nav>
      {categories.map((category) => (
        <section
          key={category}
          id={categoryAnchor(category)}
          className="scroll-mt-24"
          aria-labelledby={`${categoryAnchor(category)}-title`}
        >
          <h2
            id={`${categoryAnchor(category)}-title`}
            className="mt-7 mb-3 font-display text-heading font-bold"
          >
            {category}
          </h2>
          <div className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,20rem),1fr))] gap-3.5">
            {cards
              .filter((card) => card.category === category)
              .map((card) => (
                <MarketCard
                  key={card.title}
                  fixture={fixture}
                  card={card}
                  saved={savedPicks[fixture.id]}
                  isLocked={isLocked}
                  outcome={outcome}
                  groupCalls={canSeeCall ? (callsByCard.get(card.title) ?? null) : null}
                />
              ))}
          </div>
        </section>
      ))}
    </>
  );
};
