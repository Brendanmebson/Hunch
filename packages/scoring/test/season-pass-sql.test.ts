/// <reference types="node" />
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { PASS_SEASON, PASS_TIER_XP, PASS_TIERS, PASS_XP, type PassReward } from '../src';

/**
 * The database decides every pass claim with its own copy of the rewards and XP rules
 * (supabase/migrations/20261203000100_season_pass.sql). This fails if the two drift:
 * change one, change the other, and add a new migration for the database.
 */
const sql = readFileSync(
  new URL('../../../supabase/migrations/20261203000100_season_pass.sql', import.meta.url),
  'utf8',
);

const sqlValue = (reward: PassReward): [string, string] =>
  reward.kind === 'coins' ? ['coins', String(reward.coins)] : [reward.kind, reward.itemId];

describe('season pass migration', () => {
  it('has the same reward on every tier and track', () => {
    const rows = [...sql.matchAll(/\('(free|pro)', (\d+), '(\w+)', '([\w-]+)'\)/g)].map(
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
