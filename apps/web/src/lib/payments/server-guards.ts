import 'server-only';
import type { HunchSupabaseClient } from '@hunch/supabase';
import type { CheckoutRequest } from './checkout-request';

export type PlanKind = 'pro' | 'group_pro';

/** Whether the player belongs to this private group. Group Pro is only sold for groups you're in. */
export const isPrivateGroupMember = async (
  supabase: HunchSupabaseClient,
  userId: string,
  groupId: string,
): Promise<boolean> => {
  const { data } = await supabase
    .from('group_members')
    .select('group_id, groups!inner(kind)')
    .eq('group_id', groupId)
    .eq('user_id', userId)
    .eq('groups.kind', 'private')
    .maybeSingle();
  return data !== null;
};

/** The player's live subscription for a plan, if any. Read through RLS, so only their own rows are visible. */
export const activeSubscription = async (supabase: HunchSupabaseClient, userId: string, plan: PlanKind) => {
  const { data } = await supabase
    .from('subscriptions')
    .select('id, group_id, paystack_subscription_code, paystack_email_token')
    .eq('user_id', userId)
    .eq('plan', plan)
    .eq('status', 'active')
    .maybeSingle();
  return data;
};

export const planOf = (checkout: CheckoutRequest): PlanKind | null =>
  checkout.kind === 'coin_pack' ? null : checkout.kind;
