import { NextResponse } from 'next/server';
import { disableSubscription, PaystackError } from '@/lib/payments/paystack-server';
import { activeSubscription, type PlanKind } from '@/lib/payments/server-guards';
import { appConfig } from '@/lib/config';
import { createServerSupabase } from '@/lib/supabase/server';

const error = (status: number, code: string, message: string) =>
  NextResponse.json({ error: code, message }, { status });

const parsePlan = (value: unknown): PlanKind | null => {
  if (typeof value !== 'object' || value === null || !('plan' in value)) return null;
  return value.plan === 'pro' || value.plan === 'group_pro' ? value.plan : null;
};

/**
 * Stops a plan renewing. The plan stays on until the paid month ends; the
 * Paystack webhook marks it cancelled then.
 */
export const POST = async (request: Request) => {
  if (!appConfig.features.payments || appConfig.dataSource !== 'supabase') {
    return error(503, 'payments_disabled', 'Payments are switched off.');
  }
  const secretKey = process.env.PAYSTACK_SECRET_KEY;
  if (!secretKey) return error(503, 'payments_not_configured', 'Paystack keys are missing on the server.');

  const supabase = await createServerSupabase(appConfig.supabase);
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return error(401, 'signed_out', 'Sign in to manage your plan.');

  const plan = parsePlan(await request.json().catch(() => null));
  if (!plan) return error(400, 'unknown_plan', 'Choose Pro or Group Pro.');
  const subscription = await activeSubscription(supabase, auth.user.id, plan);
  if (!subscription?.paystack_subscription_code || !subscription.paystack_email_token) {
    return error(404, 'no_active_plan', 'There’s no active plan to cancel.');
  }
  try {
    await disableSubscription({
      secretKey,
      subscriptionCode: subscription.paystack_subscription_code,
      emailToken: subscription.paystack_email_token,
    });
    return NextResponse.json({ status: 'cancelled_at_period_end' });
  } catch (caught) {
    return error(
      502,
      'paystack_failed',
      caught instanceof PaystackError ? caught.message : 'Paystack didn’t respond.',
    );
  }
};
