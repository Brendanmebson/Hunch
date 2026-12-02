// Pays Pro's 600 coins to every player with Pro or Group Pro, once per month.
// grant_pro_coins() keys the payment on the month, so running this twice pays once.
import { serviceClient } from '../_shared/clients.ts';
import { json } from '../_shared/http.ts';

Deno.serve(async () => {
  const supabase = serviceClient();
  const { data: plans, error } = await supabase
    .from('subscriptions')
    .select('user_id')
    .in('status', ['active', 'non_renewing']);
  if (error) return json(500, { error: 'load_failed', detail: error.message });

  let granted = 0;
  for (const userId of new Set((plans ?? []).map((plan) => plan.user_id))) {
    const { data } = await supabase.rpc('grant_pro_coins', { p_user_id: userId });
    if (data === true) granted += 1;
  }
  return json(200, { granted });
});
