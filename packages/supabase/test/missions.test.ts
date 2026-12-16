import { describe, expect, it } from 'vitest';
import { createMemoryStorage, createSeedDataSource } from '../src';

const source = () =>
  createSeedDataSource({
    storage: createMemoryStorage({}),
    now: () => new Date('2026-11-29T09:00:00Z'),
    replyDelayMs: null,
    roll: () => 0,
  });

const statusOf = async (data: ReturnType<typeof source>, id: string) =>
  (await data.getMissions()).find((mission) => mission.claimId.startsWith(`mission:${id}:`))?.status;

describe('missions', () => {
  it('opens a game mission once a game is played, and pays it once', async () => {
    const data = source();
    expect(await statusOf(data, 'd-game')).toBe('in_progress');
    await data.recordGamePlay('penalties', 5);
    const mission = (await data.getMissions()).find((row) => row.claimId.startsWith('mission:d-game:'));
    expect(mission?.status).toBe('available');
    const claimId = mission?.claimId ?? '';
    const before = await data.getCoinBalance();
    expect(await data.claimReward(claimId)).toBe(2);
    expect(await data.getCoinBalance()).toBe(before + 2);
    await expect(data.claimReward(claimId)).rejects.toThrow('isn’t ready');
    expect(await statusOf(data, 's-penalties')).toBe('available');
  });

  it('refuses a score the game can’t produce', async () => {
    await expect(source().recordGamePlay('penalties', 6)).rejects.toThrow();
  });

  it('counts a chat message sent today', async () => {
    const data = source();
    const [group] = await data.listGroups();
    await data.sendMessage(group?.id ?? '', { kind: 'text', text: 'Arsenal win' });
    expect(await statusOf(data, 'd-chat')).toBe('available');
  });
});
