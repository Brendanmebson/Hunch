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
  return { authorizationUrl: data.authorization_url, reference: data.reference };
};
