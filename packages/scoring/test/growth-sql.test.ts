/// <reference types="node" />
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { COIN_REWARDS, FIRST_PICK_COINS, INVITE_WELCOME_COINS } from '../src';

/** The database pays invite rewards with its own copy of these amounts. This fails if they drift. */
const sql = readFileSync(
  new URL('../../../supabase/migrations/20261212000000_growth.sql', import.meta.url),
  'utf8',
);

describe('growth migration', () => {
  it('pays the inviter and the friend the amounts in scoring', () => {
    expect(sql).toContain(`select inviter_id, ${COIN_REWARDS.inviteFriend}, 'invite_reward'`);
    expect(sql).toContain(`select joiner_id, ${INVITE_WELCOME_COINS}, 'invite_welcome'`);
  });

  it('pays the first-pick bonus in scoring', () => {
    expect(sql).toContain(`values (new.user_id, ${FIRST_PICK_COINS}, 'first_pick', 'first')`);
  });
});
