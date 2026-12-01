import { describe, expect, it } from 'vitest';
import { parseCheckoutRequest, priceInKobo } from './checkout-request';

describe('parseCheckoutRequest', () => {
  it.each([
    [{ kind: 'pro' }, { kind: 'pro' }],
    [
      { kind: 'group_pro', groupId: 'bab' },
      { kind: 'group_pro', groupId: 'bab' },
    ],
    [
      { kind: 'coin_pack', packId: 'pack-700' },
      { kind: 'coin_pack', packId: 'pack-700' },
    ],
  ])('accepts %j', (input, expected) => {
    expect(parseCheckoutRequest(input)).toEqual(expected);
  });

  it.each([
    null,
    'pro',
    {},
    { kind: 'coin_pack', packId: 'pack-1' },
    { kind: 'group_pro' },
    { kind: 'cancel_pro' },
  ])('rejects %j', (input) => {
    expect(parseCheckoutRequest(input)).toBeNull();
  });

  it('drops anything extra, such as a price sent by the browser', () => {
    expect(parseCheckoutRequest({ kind: 'coin_pack', packId: 'pack-700', amount: 1 })).toEqual({
      kind: 'coin_pack',
      packId: 'pack-700',
    });
  });
});

describe('priceInKobo', () => {
  it('prices from the catalogue', () => {
    expect(priceInKobo({ kind: 'coin_pack', packId: 'pack-700' })).toBe(50_000);
    expect(priceInKobo({ kind: 'pro' })).toBe(150_000);
    expect(priceInKobo({ kind: 'group_pro', groupId: 'bab' })).toBe(400_000);
  });
});
