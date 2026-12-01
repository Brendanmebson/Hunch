import type { Market } from '@hunch/markets';
import type { MarketCategory } from '@hunch/types';

/** Markets shown together on one card: a single market, or a ladder of lines such as Over/Under 0.5–5.5. */
export type MarketCard = {
  readonly title: string;
  readonly category: MarketCategory;
  readonly markets: readonly [Market, ...Market[]];
};

export const groupIntoCards = (markets: readonly Market[]): MarketCard[] =>
  markets.reduce<MarketCard[]>((cards, market) => {
    const last = cards.at(-1);
    if (last && last.title === market.card) {
      cards[cards.length - 1] = { ...last, markets: [...last.markets, market] };
    } else {
      cards.push({ title: market.card, category: market.category, markets: [market] });
    }
    return cards;
  }, []);
