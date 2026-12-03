import { coinPackById, PLANS, STARTER_PACK } from '@hunch/scoring';
import type { DemoPurchase } from '@hunch/supabase';

/** What the browser may ask to pay for. Cancellations aren't payments, so they're not here. */
export type CheckoutRequest = Extract<DemoPurchase, { readonly kind: 'coin_pack' | 'pro' | 'group_pro' }>;

const KOBO_PER_NAIRA = 100;
const MAX_ID_LENGTH = 64;

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null;

/** Reads a checkout request from untrusted JSON. Only known products get through. */
export const parseCheckoutRequest = (value: unknown): CheckoutRequest | null => {
  if (!isRecord(value)) return null;
  if (value.kind === 'pro') return { kind: 'pro' };
  if (
    value.kind === 'group_pro' &&
    typeof value.groupId === 'string' &&
    value.groupId &&
    value.groupId.length <= MAX_ID_LENGTH
  ) {
    return { kind: 'group_pro', groupId: value.groupId };
  }
  if (value.kind === 'coin_pack' && typeof value.packId === 'string' && coinPackById(value.packId)) {
    return { kind: 'coin_pack', packId: value.packId };
  }
  return null;
};

/** The price in kobo, taken from the catalogue. The browser never says how much to charge. */
export const priceInKobo = (request: CheckoutRequest): number => {
  switch (request.kind) {
    case 'coin_pack': {
      const pack = coinPackById(request.packId);
      if (!pack) throw new Error(`Unknown coin pack ${request.packId}`);
      return pack.priceNaira * KOBO_PER_NAIRA;
    }
    case 'pro':
      return PLANS.pro.priceNaira * KOBO_PER_NAIRA;
    case 'group_pro':
      return PLANS.groupPro.priceNaira * KOBO_PER_NAIRA;
    default:
      return assertNever(request);
  }
};

const assertNever = (value: never): never => {
  throw new Error(`Unhandled checkout: ${JSON.stringify(value)}`);
};

export const isStarterPack = (request: CheckoutRequest): boolean =>
  request.kind === 'coin_pack' && request.packId === STARTER_PACK.id;
