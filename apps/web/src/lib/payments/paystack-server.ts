import 'server-only';

const PAYSTACK_API = 'https://api.paystack.co';

export type InitializeTransactionInput = {
  readonly secretKey: string;
  readonly email: string;
  readonly amountKobo: number;
  readonly callbackUrl: string;
  /** Subscription plan code, for Pro and Group Pro. */
  readonly planCode?: string;
  /** Echoed back on the webhook, so the server knows what was bought and by whom. */
  readonly metadata: Readonly<Record<string, string>>;
};

export type InitializedTransaction = { readonly authorizationUrl: string; readonly reference: string };

/** Paystack's hosted checkout. The browser is only ever sent here. */
export const PAYSTACK_CHECKOUT_ORIGIN = 'https://checkout.paystack.com';

export const isPaystackCheckoutUrl = (url: string): boolean => {
  try {
    return new URL(url).origin === PAYSTACK_CHECKOUT_ORIGIN;
  } catch {
    return false;
  }
};

export class PaystackError extends Error {
  override readonly name = 'PaystackError';
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null;

/** Starts a Paystack checkout. https://paystack.com/docs/api/transaction/#initialize */
export const initializeTransaction = async (
  input: InitializeTransactionInput,
): Promise<InitializedTransaction> => {
  const response = await fetch(`${PAYSTACK_API}/transaction/initialize`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${input.secretKey}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email: input.email,
      amount: input.amountKobo,
      callback_url: input.callbackUrl,
      metadata: input.metadata,
      ...(input.planCode ? { plan: input.planCode } : {}),
    }),
  });
  const body: unknown = await response.json().catch(() => null);
  const data = isRecord(body) && body.status === true && isRecord(body.data) ? body.data : null;
  if (
    !response.ok ||
    !data ||
    typeof data.authorization_url !== 'string' ||
    typeof data.reference !== 'string'
  ) {
    const message =
      isRecord(body) && typeof body.message === 'string' ? body.message : `HTTP ${response.status}`;
    throw new PaystackError(`Paystack couldn't start the checkout: ${message}`);
  }
  if (!isPaystackCheckoutUrl(data.authorization_url))
    throw new PaystackError('Paystack returned an unexpected checkout link');
  return { authorizationUrl: data.authorization_url, reference: data.reference };
};

/** Stops a subscription renewing. https://paystack.com/docs/api/subscription/#disable */
export const disableSubscription = async (input: {
  readonly secretKey: string;
  readonly subscriptionCode: string;
  readonly emailToken: string;
}): Promise<void> => {
  const response = await fetch(`${PAYSTACK_API}/subscription/disable`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${input.secretKey}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ code: input.subscriptionCode, token: input.emailToken }),
  });
  const body: unknown = await response.json().catch(() => null);
  if (!response.ok || !isRecord(body) || body.status !== true) {
    const message =
      isRecord(body) && typeof body.message === 'string' ? body.message : `HTTP ${response.status}`;
    throw new PaystackError(`Paystack couldn't cancel the plan: ${message}`);
  }
};
