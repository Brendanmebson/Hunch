import type { DemoPurchase, HunchDataSource } from '@hunch/supabase';
import { appConfig } from '@/lib/config';

export class CheckoutError extends Error {
  override readonly name = 'CheckoutError';
}

const PAYSTACK_CHECKOUT_ORIGIN = 'https://checkout.paystack.com';

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null;

const postJson = async (path: string, payload: unknown): Promise<Record<string, unknown>> => {
  const response = await fetch(path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const body: unknown = await response.json().catch(() => null);
  if (!response.ok || !isRecord(body)) {
    throw new CheckoutError(
      isRecord(body) && typeof body.message === 'string'
        ? body.message
        : 'That didn’t go through. Try again.',
    );
  }
  return body;
};

/** Real checkout: the server starts a Paystack transaction and the browser follows its link, if it's Paystack's. */
const payWithPaystack = async (purchase: DemoPurchase): Promise<'redirecting' | 'granted'> => {
  if (purchase.kind === 'cancel_pro' || purchase.kind === 'cancel_group_pro') {
    await postJson('/api/payments/cancel', { plan: purchase.kind === 'cancel_pro' ? 'pro' : 'group_pro' });
    return 'granted';
  }
  const body = await postJson('/api/payments/checkout', purchase);
  const url = body.authorizationUrl;
  if (typeof url !== 'string' || new URL(url, window.location.href).origin !== PAYSTACK_CHECKOUT_ORIGIN) {
    throw new CheckoutError('Checkout didn’t start. Try again.');
  }
  window.location.assign(url);
  return 'redirecting';
};

/**
 * Pays for coins or a plan, or cancels one. Demo checkout while payments are
 * switched off: no money moves and the purchase is granted on the spot.
 */
export const startPurchase = async (
  dataSource: HunchDataSource,
  purchase: DemoPurchase,
): Promise<'granted' | 'redirecting'> => {
  if (appConfig.features.payments) return payWithPaystack(purchase);
  await dataSource.applyDemoPurchase(purchase);
  return 'granted';
};

export const paymentsAreDemo = !appConfig.features.payments;
