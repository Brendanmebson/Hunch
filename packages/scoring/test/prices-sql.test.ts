/// <reference types="node" />
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { GAME_IDS, GAME_RULES, GIFTS, HAIR_STYLES, SHOP_ITEMS, WARDROBE } from '../src';

/** The database charges with its own copy of prices and game rules. This fails if they drift. */
const migration = (name: string) =>
  readFileSync(new URL(`../../../supabase/migrations/${name}.sql`, import.meta.url), 'utf8');
const sql = migration('20261214000000_games_and_prices') + migration('20270101000000_more_games');
/** Sticker packs added later carry their price in their own row. */
const chatSql = migration('20261217000000_chat_and_stickers');
/** As do later looks and wardrobe pieces. */
const looksSql =
  migration('20261224000000_more_looks') +
  migration('20261229000000_character_features') +
  migration('20261231000000_character_beard');

describe('games and prices migration', () => {
  it('charges what the catalogue shows', () => {
    const priced = [
      ...SHOP_ITEMS,
      ...GIFTS.map((gift) => ({ ...gift, id: `gift-${gift.id}` })),
      ...[...HAIR_STYLES, ...WARDROBE].filter((piece) => piece.price > 0),
    ];
    const isCharged = ({ id, price }: { readonly id: string; readonly price: number }) =>
      sql.includes(`('${id}', ${price})`) ||
      new RegExp(`\\('${id}', '(wear|look)', '([^']|'')*', ${price},`).test(looksSql) ||
      new RegExp(`\\('${id}', 'chat', '[^']*', ${price},`).test(chatSql);
    expect(priced.filter((item) => !isCharged(item)).map((item) => item.id)).toEqual([]);
  });

  it('has every sticker the catalogue offers, so the database lets it be sent', () => {
    for (const item of SHOP_ITEMS) {
      if (item.category !== 'chat') continue;
      for (const sticker of item.stickers) expect(chatSql).toContain(`'${sticker.replaceAll("'", "''")}'`);
    }
  });

  it('has the same game limits and coin targets', () => {
    for (const game of GAME_IDS)
      expect(sql).toContain(`('${game}', ${GAME_RULES[game].max}, ${GAME_RULES[game].coinTarget})`);
  });
});
