import type { ChatMessage } from '@hunch/types';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createMemoryStorage, createSeedDataSource, EMPTY_SEASON_PICKS, SEED_STATE_KEY } from '../src';

const MATCHDAY = new Date('2026-11-29T09:00:00Z');
const source = (stored: Record<string, unknown> = {}, replyDelayMs: number | null = null) =>
  createSeedDataSource({
    storage: createMemoryStorage({ [SEED_STATE_KEY]: JSON.stringify(stored) }),
    now: () => MATCHDAY,
    replyDelayMs,
  });

describe('season picks', () => {
  it('saves valid picks and reads them back', async () => {
    const data = source();
    const picks = {
      winner: 'Arsenal',
      goldenBoot: 'Erling Haaland',
      topAssist: 'Declan Rice',
      goldenGlove: 'David Raya',
      topFour: ['Arsenal', 'Liverpool'],
      relegated: ['Hull City'],
    };
    expect(await data.saveSeasonPicks('Premier League', picks)).toEqual({ status: 'saved' });
    expect((await data.getSeasonPicks())['Premier League']).toEqual(picks);
  });

  it.each([
    ['a club from another league', { ...EMPTY_SEASON_PICKS, winner: 'Barcelona' }, 'unknown_club'],
    [
      'five clubs in the top four',
      { ...EMPTY_SEASON_PICKS, topFour: ['Arsenal', 'Chelsea', 'Liverpool', 'Man City', 'Newcastle'] },
      'too_many_top_four',
    ],
    [
      'four relegated',
      { ...EMPTY_SEASON_PICKS, relegated: ['Coventry City', 'Hull City', 'Ipswich Town', 'Leeds United'] },
      'too_many_relegated',
    ],
    [
      'the same club up and down',
      { ...EMPTY_SEASON_PICKS, topFour: ['Fulham'], relegated: ['Fulham'] },
      'club_in_top_four_and_relegated',
    ],
  ])('rejects %s', async (_what, picks, problem) => {
    expect(await source().saveSeasonPicks('Premier League', picks)).toEqual({ status: 'invalid', problem });
  });

  it('closes at the deadline', async () => {
    const late = createSeedDataSource({
      storage: createMemoryStorage(),
      now: () => new Date('2027-02-01T00:00:00Z'),
      replyDelayMs: null,
    roll: () => 0,
    });
    expect(await late.saveSeasonPicks('Ligue 1', EMPTY_SEASON_PICKS)).toEqual({ status: 'closed' });
  });
});

describe('groups', () => {
  it('creates a private group with an invite code and makes it one of yours', async () => {
    const data = source();
    const result = await data.createGroup({ name: 'Estate Ballers', hideUntilPick: true });
    expect(result.status).toBe('created');
    if (result.status !== 'created') return;
    expect(result.group.inviteCode).toMatch(/^EST-[A-Z2-9]{3}$/);
    expect((await data.listGroups()).map((group) => group.name)).toContain('Estate Ballers');
    expect(await data.findGroupByCode(result.group.inviteCode ?? '')).toEqual({
      id: result.group.id,
      name: 'Estate Ballers',
      inviteCode: result.group.inviteCode,
      memberCount: 1,
      hideUntilPick: true,
    });
  });

  it('rejects empty and over-long names', async () => {
    expect(await source().createGroup({ name: '   ', hideUntilPick: false })).toEqual({
      status: 'invalid_name',
    });
    expect(await source().createGroup({ name: 'x'.repeat(33), hideUntilPick: false })).toEqual({
      status: 'invalid_name',
    });
  });

  it('allows three private groups on a free account, unlimited on Pro', async () => {
    const existing = [1, 2, 3].map((n) => ({
      id: `c${n}`,
      name: `G${n}`,
      kind: 'private',
      inviteCode: `GGG-${n}AA`,
      hideUntilPick: false,
      memberNames: [],
    }));
    expect(
      await source({ createdGroups: existing }).createGroup({ name: 'Fourth', hideUntilPick: false }),
    ).toEqual({
      status: 'limit_reached',
      limit: 3,
    });
    expect(
      (
        await source({ createdGroups: existing, isPro: true }).createGroup({
          name: 'Fourth',
          hideUntilPick: false,
        })
      ).status,
    ).toBe('created');
  });

  it('joins with a code in any case, and knows when you are already in', async () => {
    const data = source();
    expect((await data.joinGroup(' chu-3md ')).status).toBe('joined');
    expect((await data.joinGroup('CHU-3MD')).status).toBe('already_member');
    expect((await data.joinGroup('BAB-4K2')).status).toBe('already_member');
    expect(await data.joinGroup('NOPE-123')).toEqual({ status: 'not_found' });
  });
});

describe('chat', () => {
  beforeEach(() => vi.useFakeTimers({ toFake: ['setTimeout'] }));
  afterEach(() => vi.useRealTimers());

  it('starts with the morning banter in a private group', async () => {
    const messages = await source().listMessages('bab');
    expect(messages).toHaveLength(6);
    expect(messages.every((message) => message.body.kind === 'text')).toBe(true);
  });

  it('has its own chat in Global, which you can post in', async () => {
    const data = source();
    await data.sendMessage('global', { kind: 'text', text: 'Global hello' });
    const stored = await data.listMessages('global');
    expect(stored.at(-1)?.body).toEqual({ kind: 'text', text: 'Global hello' });
  });

  it('keeps gifts to private groups', async () => {
    await expect(source().sendGift('global', 'Tobi', 'boot')).rejects.toThrow('private groups');
  });

  it('delivers your message and a friend’s reply to subscribers', async () => {
    const data = source({}, 1600);
    const received: ChatMessage[] = [];
    const unsubscribe = data.subscribeToMessages('bab', (message) => received.push(message));
    await data.sendMessage('bab', { kind: 'text', text: '  Over 2.5 na free money  ' });
    expect(received.map((message) => message.author)).toEqual(['You']);
    expect(received[0]?.body).toEqual({ kind: 'text', text: 'Over 2.5 na free money' });
    vi.advanceTimersByTime(1600);
    expect(received).toHaveLength(2);
    expect(received[1]?.author).not.toBe('You');
    unsubscribe();
    expect((await data.listMessages('bab')).length).toBe(8);
  });

  it('only sends stickers from packs you own', async () => {
    await expect(source().sendMessage('bab', { kind: 'sticker', sticker: 'Omo!' })).rejects.toThrow(
      'isn’t yours',
    );
    const owner = source({ ownedItemIds: ['st-pidgin'] });
    expect((await owner.sendMessage('bab', { kind: 'sticker', sticker: 'Omo!' })).body).toEqual({
      kind: 'sticker',
      sticker: 'Omo!',
    });
  });

  it('charges coins for gifts and refuses when short', async () => {
    const data = source({ coinLedger: [360] });
    await data.sendGift('bab', 'Tobi', 'boot');
    expect(await data.getCoinBalance()).toBe(40);
    await expect(source({ coinLedger: [-90] }).sendGift('bab', 'Tobi', 'boot')).rejects.toThrow(
      'Needs 420 coins',
    );
  });

  it('keeps the newest 200 messages per group', async () => {
    const data = source();
    for (let index = 0; index < 205; index++)
      await data.sendMessage('bab', { kind: 'text', text: `m${index}` });
    const stored = await data.listMessages('bab');
    expect(stored.filter((message) => message.author === 'You')).toHaveLength(200);
    expect(stored.at(-1)?.body).toEqual({ kind: 'text', text: 'm204' });
  });

  it('keeps the rest of a group’s history when one stored message is unreadable', async () => {
    const good = {
      id: 'a',
      groupId: 'bab',
      author: 'You',
      sentAt: '2026-11-29T10:00:00Z',
      body: { kind: 'text', text: 'hi' },
    };
    const messages = await source({ messages: { bab: [good, { id: 'broken' }] } }).listMessages('bab');
    expect(messages.at(-1)?.id).toBe('a');
  });

  it('limits shared slips', async () => {
    await expect(source().sendMessage('bab', { kind: 'slip', lines: [] })).rejects.toThrow();
    await expect(
      source().sendMessage('bab', { kind: 'slip', lines: Array.from({ length: 21 }, () => 'x') }),
    ).rejects.toThrow();
  });

  it('rejects empty and over-long messages', async () => {
    await expect(source().sendMessage('bab', { kind: 'text', text: '   ' })).rejects.toThrow();
    await expect(source().sendMessage('bab', { kind: 'text', text: 'x'.repeat(281) })).rejects.toThrow();
  });
});
