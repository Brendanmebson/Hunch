// Settles finished matches: marks every pick right, wrong or void with the shared
// markets engine and records it in settlements, which the group tables read.
// Runs every five minutes; already-settled picks are skipped. Each pick also records
// what share of everyone on that market backed it, and whether it was called it.
import { isUpset, marketsFor, settlePicks } from '../_shared/hunch.bundle.js';
import { serviceClient } from '../_shared/clients.ts';
import { loadMarketFixture } from '../_shared/fixtures.ts';
import { json } from '../_shared/http.ts';

type PickRow = { user_id: string; market_key: string; option_key: string };

Deno.serve(async () => {
  const supabase = serviceClient();
  const { data: finished, error } = await supabase
    .from('match_stats')
    .select('fixture_id, outcome, fixtures!inner(status)')
    .eq('fixtures.status', 'finished')
    .not('outcome', 'is', null);
  if (error) return json(500, { error: 'load_failed', detail: error.message });

  let settled = 0;
  for (const row of finished ?? []) {
    const fixture = await loadMarketFixture(supabase, row.fixture_id);
    if (!fixture) continue;
    const { data: picks } = await supabase
      .from('picks')
      .select('user_id, market_key, option_key')
      .eq('fixture_id', row.fixture_id);
    const { data: done } = await supabase
      .from('settlements')
      .select('user_id')
      .eq('fixture_id', row.fixture_id);
    const alreadySettled = new Set((done ?? []).map((entry) => entry.user_id));

    // Backers per option and pickers per market, across every player on this match.
    const backers = new Map<string, number>();
    const pickers = new Map<string, number>();
    for (const pick of (picks ?? []) as PickRow[]) {
      const option = `${pick.market_key}|${pick.option_key}`;
      backers.set(option, (backers.get(option) ?? 0) + 1);
      pickers.set(pick.market_key, (pickers.get(pick.market_key) ?? 0) + 1);
    }

    const byUser = new Map<string, Record<string, string>>();
    for (const pick of (picks ?? []) as PickRow[]) {
      if (alreadySettled.has(pick.user_id)) continue;
      byUser.set(pick.user_id, { ...(byUser.get(pick.user_id) ?? {}), [pick.market_key]: pick.option_key });
    }
    const categories = new Map(marketsFor(fixture).map((market) => [market.key, market.category]));
    const rows = [...byUser.entries()].flatMap(([userId, pickSet]) =>
      settlePicks(fixture, row.outcome, pickSet).picks.map((pick) => {
        const backed = backers.get(`${pick.marketKey}|${pick.optionKey}`) ?? 0;
        const total = pickers.get(pick.marketKey) ?? 0;
        return {
          user_id: userId,
          fixture_id: row.fixture_id,
          market_key: pick.marketKey,
          option_key: pick.optionKey,
          verdict: pick.verdict === null ? 'void' : pick.verdict ? 'right' : 'wrong',
          points: pick.points,
          // For groups with custom scoring.
          category: categories.get(pick.marketKey) ?? null,
          backed_share: total ? backed / total : null,
          called_it: pick.verdict === true && isUpset(backed, total),
        };
      }),
    );
    if (rows.length) {
      const { error: writeError } = await supabase
        .from('settlements')
        .upsert(rows, { ignoreDuplicates: true });
      if (writeError)
        return json(500, { error: 'settle_failed', fixture: row.fixture_id, detail: writeError.message });
      settled += rows.length;
    }
  }
  return json(200, { settled });
});
