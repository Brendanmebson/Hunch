/// <reference types="node" />
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { GAME_IDS, GAME_RULES, GIFTS, HAIR_STYLES, SHOP_ITEMS, WARDROBE } from '../src';

/** The database charges with its own copy of prices and game rules. This fails if they drift. */
const sql = readFileSync(
  new URL('../../../supabase/migrations/20261214000000_games_and_prices.sql', import.meta.url),
  'utf8',
);

describe('games and prices migration', () => {
  it('charges what the catalogue shows', () => {
    const priced = [
      ...SHOP_ITEMS,
      ...GIFTS.map((gift) => ({ ...gift, id: `gift-${gift.id}` })),
      ...[...HAIR_STYLES, ...WARDROBE].filter((piece) => piece.price > 0),
    ];
    for (const { id, price } of priced) expect(sql).toContain(`('${id}', ${price})`);
  });

  it('has the same game limits and coin targets', () => {
    for (const game of GAME_IDS)
      expect(sql).toContain(`('${game}', ${GAME_RULES[game].max}, ${GAME_RULES[game].coinTarget})`);
  });
});
