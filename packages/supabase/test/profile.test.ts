import { DEFAULT_OUTFIT } from '@hunch/scoring';
import { describe, expect, it } from 'vitest';
import {
  createMemoryStorage,
  createSeedDataSource,
  InsufficientCoinsError,
  NotOwnedError,
  SEED_STATE_KEY,
} from '../src';

const source = (stored: Record<string, unknown> = {}) =>
  createSeedDataSource({
    storage: createMemoryStorage({ [SEED_STATE_KEY]: JSON.stringify(stored) }),
    now: () => new Date('2026-11-29T09:00:00Z'),
    replyDelayMs: null,
    roll: () => 0,
  });

describe('seed profile', () => {
  it('starts with no club and the default outfit', async () => {
    expect(await source().getProfile()).toEqual({ favouriteClub: null, outfit: DEFAULT_OUTFIT, photo: null });
  });

  it('saves a photo and takes it off again', async () => {
    const data = source();
    const photo = 'data:image/jpeg;base64,AAAA';
    await data.setProfilePhoto(photo);
    expect((await data.getProfile()).photo).toBe(photo);
    await data.setProfilePhoto(null);
    expect((await data.getProfile()).photo).toBeNull();
    await expect(data.setProfilePhoto('data:image/png;base64,AAAA')).rejects.toThrow();
  });

  it('saves a club from the list and refuses anything else', async () => {
    const data = source();
    await data.setFavouriteClub('Arsenal');
    expect((await data.getProfile()).favouriteClub).toBe('Arsenal');
    await expect(data.setFavouriteClub('Nowhere FC')).rejects.toThrow();
  });

  it('only wears paid pieces once they are bought', async () => {
    const data = source({ coinLedger: [1500] });
    const outfit = { ...DEFAULT_OUTFIT, extras: ['ex-shades'] };
    await expect(data.saveOutfit(outfit)).rejects.toBeInstanceOf(NotOwnedError);
    const before = await data.getCoinBalance();
    await data.buyWear('ex-shades');
    expect(await data.getCoinBalance()).toBe(before - 1200);
    expect((await data.getEntitlements()).ownedItemIds).toContain('ex-shades');
    await data.saveOutfit(outfit);
    expect((await data.getProfile()).outfit.extras).toEqual(['ex-shades']);
    await expect(data.buyWear('ex-shades')).rejects.toThrow('already own');
  });

  it('refuses free pieces and pieces the player cannot afford', async () => {
    const data = source({ coinLedger: [-300] });
    await expect(data.buyWear('top-tee')).rejects.toThrow('isn’t for sale');
    await expect(data.buyWear('ex-crown')).rejects.toBeInstanceOf(InsufficientCoinsError);
  });
});
