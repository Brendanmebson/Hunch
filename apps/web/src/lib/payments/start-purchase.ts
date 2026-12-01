import type { DemoPurchase, HunchDataSource } from '@hunch/supabase';
import { appConfig } from '@/lib/config';

export class CheckoutError extends Error {
  override readonly name = 'CheckoutError';
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null;

/** Real checkout: the server starts a Paystack transaction and the browser follows its link. */
const payWithPaystack = async (purchase: DemoPurchase): Promise<'redirecting'> => {
  if (purchase.kind === 'cancel_pro' || purchase.kind === 'cancel_group_pro') {
    throw new CheckoutError('Manage or cancel your plan from the Paystack email receipt.');
  }
  const response = await fetch('/api/payments/checkout', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(purchase),
  });
  const body: unknown = await response.json().catch(() => null);
  if (!response.ok || !isRecord(body) || typeof body.authorizationUrl !== 'string') {
    throw new CheckoutError(
      isRecord(body) && typeof body.message === 'string' ? body.message : 'Checkout didn’t start.',
    );
  }
  window.location.assign(body.authorizationUrl);
  return 'redirecting';
};

/** Demo checkout while payments are switched off: no money moves. */
export const startPurchase = async (
  dataSource: HunchDataSource,
  purchase: DemoPurchase,
): Promise<'granted' | 'redirecting'> => {
  if (appConfig.features.payments) return payWithPaystack(purchase);
  await dataSource.applyDemoPurchase(purchase);
  return 'granted';
};

export const paymentsAreDemo = !appConfig.features.payments;
