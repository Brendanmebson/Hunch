// Paystack's webhook: the only place a payment becomes coins or a plan.
// Checks the x-paystack-signature HMAC over the raw body before trusting anything,
// and keys every write on Paystack's reference so a repeated event changes nothing.
// Off unless PAYMENTS_ENABLED is true.
import { coinPackById } from '../_shared/hunch.bundle.js';
import { serviceClient } from '../_shared/clients.ts';
import { isEnabled, json, requireEnv } from '../_shared/http.ts';

const toHex = (buffer: ArrayBuffer) =>
  [...new Uint8Array(buffer)].map((byte) => byte.toString(16).padStart(2, '0')).join('');

const signatureMatches = async (
  rawBody: string,
  signature: string | null,
  secret: string,
): Promise<boolean> => {
  if (!signature) return false;
  const key = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(secret),
    { name: 'HMAC', hash: 'SHA-512' },
    false,
    ['sign'],
  );
  const expected = toHex(await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(rawBody)));
  // Constant-time comparison.
  if (expected.length !== signature.length) return false;
  let difference = 0;
  for (let index = 0; index < expected.length; index++)
    difference |= expected.charCodeAt(index) ^ signature.charCodeAt(index);
  return difference === 0;
};

type PaystackEvent = {
  event: string;
  data: {
    reference?: string;
    amount?: number;
    metadata?: { userId?: string; kind?: string; packId?: string; groupId?: string };
    subscription_code?: string;
    email_token?: string;
    next_payment_date?: string;
    status?: string;
    plan?: { plan_code?: string };
    customer?: { metadata?: { userId?: string } };
  };
};

Deno.serve(async (request) => {
  if (!isEnabled('PAYMENTS_ENABLED')) return json(503, { error: 'payments_disabled' });
  const rawBody = await request.text();
  if (
    !(await signatureMatches(
      rawBody,
      request.headers.get('x-paystack-signature'),
      requireEnv('PAYSTACK_SECRET_KEY'),
    ))
  ) {
    return json(401, { error: 'bad_signature' });
  }
  const event = JSON.parse(rawBody) as PaystackEvent;
  const supabase = serviceClient();
  const meta = event.data.metadata ?? {};

  if (event.event === 'charge.success' && event.data.reference && meta.userId) {
    const { error: purchaseError } = await supabase.from('purchases').insert({
      user_id: meta.userId,
      paystack_reference: event.data.reference,
      kind: meta.kind,
      product_id: meta.packId ?? meta.groupId ?? null,
      amount_kobo: event.data.amount,
    });
    // A repeated event hits the unique reference and stops here.
    if (purchaseError) return json(200, { status: 'already_processed' });

    if (meta.kind === 'coin_pack') {
      const pack = meta.packId ? coinPackById(meta.packId) : undefined;
      // Only credit what was actually paid for: the amount must match the catalogue price.
      if (!pack || event.data.amount !== pack.priceNaira * 100)
        return json(200, { status: 'amount_mismatch' });
      await supabase.from('coin_ledger').insert({
        user_id: meta.userId,
        delta: pack.coins,
        reason: 'purchase',
        reference: event.data.reference,
      });
      // The starter pack also comes with a look.
      if (pack.itemId) {
        await supabase
          .from('owned_items')
          .upsert(
            { user_id: meta.userId, item_id: pack.itemId },
            { onConflict: 'user_id,item_id', ignoreDuplicates: true },
          );
      }
    } else if (meta.kind === 'pro' || meta.kind === 'group_pro') {
      await supabase.rpc('grant_pro_coins', { p_user_id: meta.userId });
    }
    return json(200, { status: 'ok' });
  }

  if (event.event === 'subscription.create' && event.data.subscription_code) {
    const userId = meta.userId ?? event.data.customer?.metadata?.userId;
    if (!userId) return json(200, { status: 'no_user' });
    const plan = event.data.plan?.plan_code === Deno.env.get('PAYSTACK_PLAN_GROUP_PRO') ? 'group_pro' : 'pro';
    await supabase.from('subscriptions').upsert(
      {
        user_id: userId,
        plan,
        group_id: plan === 'group_pro' ? (meta.groupId ?? null) : null,
        status: 'active',
        paystack_subscription_code: event.data.subscription_code,
        paystack_email_token: event.data.email_token ?? null,
        current_period_end: event.data.next_payment_date ?? null,
      },
      { onConflict: 'paystack_subscription_code' },
    );
    return json(200, { status: 'ok' });
  }

  if (
    ['subscription.not_renew', 'subscription.disable'].includes(event.event) &&
    event.data.subscription_code
  ) {
    await supabase
      .from('subscriptions')
      .update({ status: event.event === 'subscription.disable' ? 'cancelled' : 'non_renewing' })
      .eq('paystack_subscription_code', event.data.subscription_code);
    return json(200, { status: 'ok' });
  }

  return json(200, { status: 'ignored' });
});
