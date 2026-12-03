import { describe, expect, it } from 'vitest';
import {
  coinPackById,
  PASS_MAX_TIER,
  PASS_TIER_XP,
  passRewardLabel,
  passTierFor,
  passXp,
  seasonPassView,
  STARTER_PACK,
} from '../src';

describe('passXp', () => {
  it('counts matches picked, right picks and check-ins', () => {
    expect(passXp({ matchesPicked: 2, rightPicks: 3, checkIns: 4 })).toBe(80 + 45 + 40);
  });

  it('ignores negative counts', () => {
    expect(passXp({ matchesPicked: -1, rightPicks: 0, checkIns: 0 })).toBe(0);
  });
});

describe('passTierFor', () => {
  it('reaches a tier every 150 XP and stops at the last one', () => {
    expect(passTierFor(PASS_TIER_XP - 1)).toBe(0);
    expect(passTierFor(PASS_TIER_XP)).toBe(1);
    expect(passTierFor(PASS_TIER_XP * 50)).toBe(PASS_MAX_TIER);
  });
});

describe('seasonPassView', () => {
  it('opens reached tiers and keeps the rest locked', () => {
    const view = seasonPassView({ xp: PASS_TIER_XP * 2 + 20, claimedIds: ['free-1'], hasPro: false });
    expect(view.tier).toBe(2);
    expect(view.xpIntoTier).toBe(20);
    expect(view.tiers[0]?.free.status).toBe('claimed');
    expect(view.tiers[1]?.free.status).toBe('available');
    expect(view.tiers[2]?.free.status).toBe('locked');
  });

  it('holds the Pro track back from players without Pro', () => {
    const view = seasonPassView({ xp: PASS_TIER_XP, claimedIds: [], hasPro: false });
    expect(view.tiers[0]?.pro.status).toBe('needs_pro');
    expect(view.readyCount).toBe(1);
  });

  it('opens the Pro track with Pro', () => {
    const view = seasonPassView({ xp: PASS_TIER_XP, claimedIds: [], hasPro: true });
    expect(view.tiers[0]?.pro.status).toBe('available');
    expect(view.readyCount).toBe(2);
  });

  it('has no next tier once complete', () => {
    const view = seasonPassView({ xp: PASS_TIER_XP * PASS_MAX_TIER, claimedIds: [], hasPro: true });
    expect(view.xpIntoTier).toBeNull();
    expect(view.xpForTier).toBeNull();
  });
});

describe('rewards and packs', () => {
  it('names rewards', () => {
    expect(passRewardLabel({ kind: 'coins', coins: 30 })).toBe('30 coins');
    expect(passRewardLabel({ kind: 'item', itemId: 'fr-gold' })).toBe('Gold frame');
  });

  it('finds the starter pack alongside the regular packs', () => {
    expect(coinPackById(STARTER_PACK.id)).toBe(STARTER_PACK);
    expect(coinPackById('pack-700')?.coins).toBe(700);
    expect(coinPackById('nope')).toBeUndefined();
  });
});
