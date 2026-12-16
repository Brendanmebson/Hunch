import { describe, expect, it } from 'vitest';
import { activePerks, createMemoryStorage, createSeedDataSource, SEED_STATE_KEY } from '../src';

const MATCHDAY = new Date('2026-11-29T09:00:00Z');
const source = (stored: Record<string, unknown> = {}, now = MATCHDAY) =>
  createSeedDataSource({
    storage: createMemoryStorage({ [SEED_STATE_KEY]: JSON.stringify(stored) }),
    now: () => now,
    replyDelayMs: null,
    roll: () => 0,
  });

describe('rewards', () => {
  it('pays 3 coins for each right pick on a finished match, once', async () => {
    const data = source();
    const row = (await data.getRewards()).rows.find((candidate) => candidate.id === 'right-che-avl');
    expect(row).toMatchObject({ coins: 12, status: 'available' });
    expect(await data.claimReward('right-che-avl')).toBe(12);
    expect(await data.getCoinBalance()).toBe(112);
    await expect(data.claimReward('right-che-avl')).rejects.toThrow('isn’t ready');
  });

  it('checks in by itself the first time the player does something that counts', async () => {
    const data = source();
    await data.recordGamePlay('keepy-ups', 4);
    expect((await data.getRewards()).checkedInToday).toBe(false);
    await data.recordGamePlay('quiz', 0);
    expect(await data.getCoinBalance()).toBe(105);
    const rewards = await data.getRewards();
    expect(rewards).toMatchObject({ checkedInToday: true, streakDays: 3 });
    expect(rewards.rows[0]?.note).toBe('Done today');
    expect(rewards.rows.find((row) => row.id === 'streak-bonus')?.status).toBe('available');
    // Only once a day, and never by claiming.
    await data.recordGamePlay('quiz', 1);
    expect(await data.getCoinBalance()).toBe(105);
    await expect(data.claimReward('check-in')).rejects.toThrow('isn’t ready');
  });

  it('resets a broken streak unless a shield covers it', async () => {
    const lastWeek = { streakDays: 6, lastCheckInDate: '2026-11-22' };
    const broken = source(lastWeek);
    await broken.recordGamePlay('quiz', 3);
    expect((await broken.getRewards()).streakDays).toBe(1);
    const shielded = source({ ...lastWeek, streakShields: 1 });
    await shielded.recordGamePlay('quiz', 3);
    expect((await shielded.getRewards()).streakDays).toBe(7);
    expect((await shielded.getEntitlements()).streakShields).toBe(0);
  });

  it('never pays the locked season reward', async () => {
    await expect(source().claimReward('season')).rejects.toThrow();
  });
});

describe('shop', () => {
  it('buys a look, wears it straight away, and takes it off again', async () => {
    const data = source({ coinLedger: [3000] });
    await data.buyItem('fr-gold', null);
    expect(await data.getCoinBalance()).toBe(100);
    expect((await data.getEntitlements()).equipped).toEqual({ frame: 'fr-gold' });
    await data.toggleLook('fr-gold');
    expect((await data.getEntitlements()).equipped).toEqual({});
    await expect(data.buyItem('fr-gold', null)).rejects.toThrow('already own');
  });

  it('refuses a purchase the balance can’t cover, and leaves the balance alone', async () => {
    const data = source({ coinLedger: [-50] });
    await expect(data.buyItem('fr-gold', null)).rejects.toThrow('Needs 3000 coins');
    expect(await data.getCoinBalance()).toBe(50);
  });

  it('adds helpers to the inventory', async () => {
    const data = source({ coinLedger: [700] });
    await data.buyItem('h-stats', null);
    await data.buyItem('h-shield', null);
    expect(await data.getEntitlements()).toMatchObject({ statsPacks: 1, streakShields: 1 });
  });

  it('puts group perks on a private group only', async () => {
    const data = source({ coinLedger: [2400] });
    await expect(data.buyItem('gp-crest', 'global')).rejects.toThrow('private groups');
    await data.buyItem('gp-crest', 'bab');
    expect(activePerks(await data.getEntitlements(), 'bab')).toEqual(['gp-crest']);
    await expect(data.buyItem('gp-crest', 'bab')).rejects.toThrow('already on');
  });

  it('unlocks sticker packs for chat', async () => {
    const data = source({ coinLedger: [1400] });
    await data.buyItem('st-pidgin', null);
    expect((await data.sendMessage('bab', { kind: 'sticker', sticker: 'Omo!' })).body.kind).toBe('sticker');
  });
});

describe('demo purchases', () => {
  it('adds a coin pack', async () => {
    const data = source();
    await data.applyDemoPurchase({ kind: 'coin_pack', packId: 'pack-700' });
    expect(await data.getCoinBalance()).toBe(800);
  });

  it('starts Pro with 600 coins and opens deep stats everywhere', async () => {
    const data = source();
    await data.applyDemoPurchase({ kind: 'pro' });
    expect(await data.getCoinBalance()).toBe(700);
    expect(await data.getDeepStats('liv-mci', 'global')).not.toBeNull();
    await data.applyDemoPurchase({ kind: 'pro' });
    expect(await data.getCoinBalance()).toBe(700);
    await data.applyDemoPurchase({ kind: 'cancel_pro' });
    expect((await data.getEntitlements()).isPro).toBe(false);
  });

  it('pays Pro’s 600 coins once a month, however often the plan is restarted', async () => {
    const data = source();
    await data.applyDemoPurchase({ kind: 'pro' });
    await data.applyDemoPurchase({ kind: 'cancel_pro' });
    await data.applyDemoPurchase({ kind: 'pro' });
    await data.applyDemoPurchase({ kind: 'group_pro', groupId: 'bab' });
    expect(await data.getCoinBalance()).toBe(700);
  });

  it('refuses a second Group Pro while one is on', async () => {
    const data = source();
    await data.applyDemoPurchase({ kind: 'group_pro', groupId: 'bab' });
    await expect(data.applyDemoPurchase({ kind: 'group_pro', groupId: 'off' })).rejects.toThrow('already on');
  });

  it('gives Group Pro to one private group, with every perk', async () => {
    const data = source();
    await data.applyDemoPurchase({ kind: 'group_pro', groupId: 'off' });
    const entitlements = await data.getEntitlements();
    expect(entitlements.groupProGroupId).toBe('off');
    expect(activePerks(entitlements, 'off')).toHaveLength(4);
    await expect(data.applyDemoPurchase({ kind: 'group_pro', groupId: 'global' })).rejects.toThrow();
  });
});

describe('surprise bonus', () => {
  const rolling = (roll: number) =>
    createSeedDataSource({
      storage: createMemoryStorage({ [SEED_STATE_KEY]: JSON.stringify({}) }),
      now: () => MATCHDAY,
      replyDelayMs: null,
      roll: () => roll,
    });

  it('always pays the base, and a lucky roll adds to it', async () => {
    expect(await rolling(0.1).claimReward('right-che-avl')).toBe(12);
    expect(await rolling(0.7).claimReward('right-che-avl')).toBe(18);
    expect(await rolling(0.9).claimReward('right-che-avl')).toBe(24);
    expect(await rolling(0.99).claimReward('right-che-avl')).toBe(48);
  });
});

describe('streak repair', () => {
  const day = (date: string) => new Date(`${date}T09:00:00Z`);
  const brokenStreak = (now: Date) =>
    createSeedDataSource({
      storage: createMemoryStorage({
        [SEED_STATE_KEY]: JSON.stringify({ streakDays: 6, lastCheckInDate: '2026-11-20' }),
      }),
      now: () => now,
      replyDelayMs: null,
      roll: () => 0,
    });

  it('records a break and restores the old run plus today for coins', async () => {
    const data = brokenStreak(day('2026-11-29'));
    expect(await data.getRepairableStreak()).toBeNull();
    await data.recordGamePlay('keepy-ups', 4);
    await data.recordGamePlay('quiz', 0);
    expect((await data.getRewards()).streakDays).toBe(1);
    expect(await data.getRepairableStreak()).toEqual({ days: 6, brokenOn: '2026-11-29' });
    const before = await data.getCoinBalance();
    expect(await data.repairStreak()).toBe(7);
    expect(await data.getCoinBalance()).toBe(before - 100);
    expect((await data.getRewards()).streakDays).toBe(7);
    await expect(data.repairStreak()).rejects.toThrow('no streak');
  });
});
