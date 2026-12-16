import { DAILY_COIN_SEND_LIMIT, STARTING_COINS } from '@hunch/scoring';
import { beforeEach, describe, expect, it } from 'vitest';
import {
  createMemoryStorage,
  createSeedDataSource,
  isSeedUsername,
  SEED_STATE_KEY,
  SocialError,
} from '../src';

const RICH = 5000;

describe('people', () => {
  let storage = createMemoryStorage();
  let clock = new Date('2026-12-14T12:00:00+01:00');
  const source = () => createSeedDataSource({ storage, replyDelayMs: null,
    roll: () => 0, now: () => clock });
  const people = () => source().people;
  beforeEach(() => {
    storage = createMemoryStorage();
    storage.write(SEED_STATE_KEY, JSON.stringify({ coinLedger: [RICH - STARTING_COINS] }));
    clock = new Date('2026-12-14T12:00:00+01:00');
  });

  const say = (username: string, text: string) => people().send(username, { kind: 'text', text });
  const refusal = async (work: Promise<unknown>) => {
    try {
      await work;
    } catch (error) {
      return error instanceof SocialError ? error.problem : String(error);
    }
    return null;
  };

  it('finds players by part of their username', async () => {
    expect((await people().search('@TOB')).map((row) => row.username)).toContain('tobi');
    expect(await people().search('t')).toEqual([]);
  });

  it('keeps sample usernames and reserved names taken, whatever the case', () => {
    expect(isSeedUsername('@Tobi')).toBe(true);
    expect(isSeedUsername('hunch')).toBe(true);
    expect(isSeedUsername('brendan')).toBe(false);
  });

  it('makes a friend once you follow back', async () => {
    expect((await people().getMyFans()).friends.map((row) => row.username)).not.toContain('dayo');
    await people().setFollowing('dayo', true);
    expect((await people().getMyFans()).friends.map((row) => row.username)).toContain('dayo');
  });

  it('counts you among their followers once you follow them', async () => {
    const followers = async () =>
      (await people().getPlayer('dayo'))?.fans.followers.map((row) => row.name) ?? [];
    expect(await followers()).not.toContain('You');
    await people().setFollowing('dayo', true);
    expect(await followers()).toContain('You');
  });

  it('refuses links, in direct messages and group chat', async () => {
    expect(await refusal(say('tobi', 'see free-coins.xyz now'))).toBe('link');
    expect(await refusal(say('tobi', 'https://example.org/x'))).toBe('link');
    expect(await refusal(source().sendMessage('bab', { kind: 'text', text: 'wa.me/234' }))).toBe('link');
    expect(await refusal(say('tobi', 'Over 2.5 goals. 2.1 xG'))).toBeNull();
  });

  it('lets a stranger through once, then waits for an answer', async () => {
    await say('seun', 'Good week?');
    expect(await refusal(say('seun', 'Hello??'))).toBe('waiting_for_reply');
  });

  it('holds a request until you accept it', async () => {
    expect((await people().getThread('uche'))?.standing).toBe('request_received');
    expect(await refusal(say('uche', 'Who be this'))).toBe('accept_first');
    await people().answerRequest('uche', true);
    expect(await refusal(say('uche', 'Who be this'))).toBeNull();
  });

  it('stops repeats and floods', async () => {
    await say('tobi', 'Up Arsenal');
    expect(await refusal(say('tobi', 'up arsenal'))).toBe('repeat');
    for (let index = 0; index < 7; index += 1) await say('tobi', `message ${index}`);
    expect(await refusal(say('tobi', 'one more'))).toBe('too_fast');
  });

  it('moves coins within the daily limit, which resets the next day', async () => {
    await people().sendCoins('tobi', DAILY_COIN_SEND_LIMIT);
    expect(await source().getCoinBalance()).toBe(RICH - DAILY_COIN_SEND_LIMIT);
    expect(await refusal(people().sendCoins('tobi', 10))).toBe('daily_limit');
    clock = new Date('2026-12-15T12:00:00+01:00');
    expect(await refusal(people().sendCoins('tobi', 10))).toBeNull();
  });

  it('only lets you ask friends for coins, one request at a time', async () => {
    expect(await refusal(people().requestCoins('seun', 50))).toBe('friends_only');
    await people().requestCoins('tobi', 50);
    expect(await refusal(people().requestCoins('tobi', 50))).toBe('already_asked');
    expect(await source().getCoinBalance()).toBe(RICH);
  });

  it('pays a coin request once', async () => {
    const request = (await people().getThread('chidi'))?.messages[0];
    await people().answer('chidi', request?.id ?? '', true);
    expect(await source().getCoinBalance()).toBe(RICH - 50);
    expect(await refusal(people().answer('chidi', request?.id ?? '', true))).toBe('no_longer_open');
  });

  it('takes coins for a present and runs a gifted spell of Pro', async () => {
    await people().sendPresent('tobi', 'pro-3');
    expect(await source().getCoinBalance()).toBe(RICH - 250);
    expect((await people().getPlayer('tobi'))?.proUntil).toBe('2026-12-17T11:00:00.000Z');
    await people().sendPresent('tobi', 'bot-denim');
    expect(await refusal(people().sendPresent('tobi', 'bot-denim'))).toBe('already_given');
  });

  it('hides a blocked player and ends the follow both ways', async () => {
    await people().setBlocked('tobi', true);
    expect((await people().getMyFans()).followers.map((row) => row.username)).not.toContain('tobi');
    expect((await people().listThreads()).map((thread) => thread.player.username)).not.toContain('tobi');
    expect((await source().listMessages('bab')).map((message) => message.author)).not.toContain('Tobi');
    expect(await refusal(say('tobi', 'hi'))).toBe('blocked');
  });

  it('challenges a friend for next week, once', async () => {
    await people().challenge('tobi');
    const sent = (await people().getThread('tobi'))?.messages.at(-1);
    expect(sent?.body).toMatchObject({ kind: 'head_to_head', weekStart: '2026-12-21', status: 'pending' });
    expect(await refusal(people().challenge('tobi'))).toBe('already_asked');
  });

  it('shows a prediction only from a match that has kicked off', async () => {
    const page = await people().getPlayer('tobi');
    const started = (await source().listFixtures())
      .filter((fixture) => fixture.status.kind !== 'scheduled')
      .map((fixture) => `${fixture.home.name} v ${fixture.away.name}`);
    expect(started).toContain(page?.lastPrediction?.match);
  });
});
