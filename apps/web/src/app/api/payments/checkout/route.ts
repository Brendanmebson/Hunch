import { NextResponse } from 'next/server';
import { isStarterPack, parseCheckoutRequest, priceInKobo } from '@/lib/payments/checkout-request';
import { initializeTransaction, PaystackError } from '@/lib/payments/paystack-server';
import {
  activeSubscription,
  hasPaidBefore,
  isPrivateGroupMember,
  planOf,
} from '@/lib/payments/server-guards';
import { appConfig } from '@/lib/config';
import { createServerSupabase } from '@/lib/supabase/server';

const error = (status: number, code: string, message: string) =>
  NextResponse.json({ error: code, message }, { status });

/**
 * Starts a Paystack checkout for coins, Pro or Group Pro. Coins and plans are
 * granted later by the Paystack webhook (an Edge Function), never by this
 * route or the browser. Off unless NEXT_PUBLIC_HUNCH_PAYMENTS_ENABLED is true.
 */
export const POST = async (request: Request) => {
  if (!appConfig.features.payments || appConfig.dataSource !== 'supabase') {
    return error(503, 'payments_disabled', 'Payments are switched off. Purchases run as demos.');
  }
  const secretKey = process.env.PAYSTACK_SECRET_KEY;
  const callbackUrl = process.env.PAYSTACK_CALLBACK_URL;
  if (!secretKey || !callbackUrl)
    return error(503, 'payments_not_configured', 'Paystack keys are missing on the server.');

  const supabase = await createServerSupabase(appConfig.supabase);
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return error(401, 'signed_out', 'Sign in to buy.');
  // Paystack sends receipts and subscription links by email, so a real address is needed.
  if (!auth.user.email)
    return error(409, 'email_required', 'Add an email address to your account before paying.');

  const checkout = parseCheckoutRequest(await request.json().catch(() => null));
  if (!checkout) return error(400, 'unknown_product', 'That isn’t something Hunch sells.');

  if (
    checkout.kind === 'group_pro' &&
    !(await isPrivateGroupMember(supabase, auth.user.id, checkout.groupId))
  ) {
    return error(403, 'not_a_member', 'Group Pro is for private groups you’re in.');
  }
  if (isStarterPack(checkout) && (await hasPaidBefore(supabase, auth.user.id))) {
    return error(409, 'starter_pack_used', 'The starter pack is for your first purchase only.');
  }
  const plan = planOf(checkout);
  if (plan && (await activeSubscription(supabase, auth.user.id, plan))) {
    return error(409, 'already_subscribed', 'That plan is already on.');
  }
  const planCode =
    plan === 'pro'
      ? process.env.PAYSTACK_PLAN_PRO
      : plan === 'group_pro'
        ? process.env.PAYSTACK_PLAN_GROUP_PRO
        : undefined;
  if (plan && !planCode) return error(503, 'payments_not_configured', 'Paystack plan codes are missing.');

  try {
    const transaction = await initializeTransaction({
      secretKey,
      email: auth.user.email,
      amountKobo: priceInKobo(checkout),
      callbackUrl,
      ...(planCode ? { planCode } : {}),
      metadata: {
        userId: auth.user.id,
        kind: checkout.kind,
        ...(checkout.kind === 'coin_pack' ? { packId: checkout.packId } : {}),
        ...(checkout.kind === 'group_pro' ? { groupId: checkout.groupId } : {}),
      },
    });
    return NextResponse.json({ authorizationUrl: transaction.authorizationUrl });
  } catch (caught) {
    return error(
      502,
      'paystack_failed',
      caught instanceof PaystackError ? caught.message : 'Paystack didn’t respond.',
    );
  }
};
