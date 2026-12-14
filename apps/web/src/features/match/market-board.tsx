'use client';

import { MARKET_CATEGORIES, marketsFor, type GroupCallSummary } from '@hunch/markets';
import type { Fixture, MarketCategory, Outcome, PickSet } from '@hunch/types';
import { useMemo, useState } from 'react';
import { Button } from '@/components/ui/button';
import { useTrackEvent } from '@/lib/data/queries';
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

/**
 * What a new player sees first: who wins, the score and who scores. Everything else is one tap away,
 * and opens on its own once the player has saved a pick anywhere. Once the match is locked there
 * is nothing left to pick, so only the essentials and the player's own picks show until asked.
 */
const ESSENTIAL_CATEGORIES: readonly MarketCategory[] = ['Result', 'Score', 'Goalscorer'];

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
  const track = useTrackEvent();
  const [expanded, setExpanded] = useState(false);
  const hasPlayed = Object.values(savedPicks).some((picks) => Object.keys(picks).length > 0);
  const showAll = expanded || (!isLocked && hasPlayed);
  const picksHere = savedPicks[fixture.id];
  const visibleCards = showAll
    ? cards
    : cards.filter(
        (card) =>
          ESSENTIAL_CATEGORIES.includes(card.category) ||
          (isLocked && card.markets.some((market) => picksHere?.[market.key] !== undefined)),
      );
  const categories = MARKET_CATEGORIES.filter((category) =>
    visibleCards.some((card) => card.category === category),
  );
  const hiddenCards = cards.length - visibleCards.length;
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
          <div className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,24rem),1fr))] gap-3.5">
            {visibleCards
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
      {hiddenCards > 0 ? (
        <div className="mt-6 text-center">
          <Button
            variant="ghost"
            size="lg"
            onClick={() => {
              track('more_markets_opened');
              setExpanded(true);
            }}
          >
            {isLocked ? 'See all markets' : 'More markets'} ({hiddenCards})
          </Button>
          <p className="mt-2 text-caption text-mute">
            {isLocked
              ? 'Picks are closed. This is what was on offer.'
              : 'Goals, corners, cards, players and more.'}
          </p>
        </div>
      ) : null}
    </>
  );
};
