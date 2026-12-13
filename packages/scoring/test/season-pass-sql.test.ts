/// <reference types="node" />
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { PASS_SEASON, PASS_TIER_XP, PASS_TIERS, PASS_XP, type PassReward } from '../src';

/**
 * The database decides every pass claim with its own copy of the rewards and XP rules.
 * The XP rules are in the season pass migration; the tiers are in the latest migration
 * that replaces claim_pass_reward (the tighter economy one). This fails if they drift:
 * change one, change the other, and add a new migration for the database.
 */
const read = (file: string) =>
  readFileSync(new URL(`../../../supabase/migrations/${file}`, import.meta.url), 'utf8');
const sql = read('20261203000100_season_pass.sql');
const rewardsSql = read('20261208000000_tighter_economy.sql');

const sqlValue = (reward: PassReward): [string, string] =>
  reward.kind === 'coins' ? ['coins', String(reward.coins)] : [reward.kind, reward.itemId];

describe('season pass migration', () => {
  it('has the same reward on every tier and track', () => {
    const rows = [...rewardsSql.matchAll(/\('(free|pro)', (\d+), '(\w+)', '([\w-]+)'\)/g)].map(
      ([, track, tier, kind, value]) => `${track}-${tier}:${kind}:${value}`,
    );
    const expected = PASS_TIERS.flatMap(({ tier, free, pro }) => [
      `free-${tier}:${sqlValue(free).join(':')}`,
      `pro-${tier}:${sqlValue(pro).join(':')}`,
    ]);
    expect(rows.toSorted()).toEqual(expected.toSorted());
  });

  it('counts XP and tiers the same way', () => {
    expect(sql).toContain(`${PASS_XP.perMatchPicked} * (select count(distinct p.fixture_id)`);
    expect(sql).toContain(`${PASS_XP.perRightPick} * (select count(*) from hunch.settlements`);
    expect(sql).toContain(`${PASS_XP.perCheckIn} * (select count(*) from hunch.coin_ledger`);
    expect(sql).toContain(`hunch.pass_xp(v_user) / ${PASS_TIER_XP}) < p_tier`);
    expect(sql).toContain(`v_season constant text := '${PASS_SEASON}'`);
  });
});
