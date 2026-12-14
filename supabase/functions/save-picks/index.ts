// Saves a player's slip: for each fixture, checks with the markets engine that the
// picks don't contradict each other, then writes them as the player. The kick-off
// lock is enforced by the database (RLS and a trigger), not here.
import { hasTooManyPicks, picksContradict } from '../_shared/hunch.bundle.js';
import { playerClient } from '../_shared/clients.ts';
import { loadMarketFixture } from '../_shared/fixtures.ts';
import { corsHeaders, json } from '../_shared/http.ts';

type SaveResult = {
  fixtureId: string;
  status: 'saved' | 'locked' | 'contradicts' | 'too_many' | 'unknown_fixture';
};

const isPickSet = (value: unknown): value is Record<string, string> =>
  typeof value === 'object' &&
  value !== null &&
  Object.values(value).every((option) => typeof option === 'string');

Deno.serve(async (request) => {
  if (request.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  const client = playerClient(request);
  const { data: auth } = await client.auth.getUser();
  if (!auth.user) return json(401, { error: 'signed_out' });

  const body: unknown = await request.json().catch(() => null);
  const slip = typeof body === 'object' && body !== null && 'slip' in body ? body.slip : null;
  if (typeof slip !== 'object' || slip === null) return json(400, { error: 'invalid_slip' });
  const entries = Object.entries(slip);
  if (entries.length > 50 || !entries.every(([, picks]) => isPickSet(picks)))
    return json(400, { error: 'invalid_slip' });

  const results: SaveResult[] = [];
  for (const [fixtureId, picks] of entries as [string, Record<string, string>][]) {
    const fixture = await loadMarketFixture(client, fixtureId);
    if (!fixture) {
      results.push({ fixtureId, status: 'unknown_fixture' });
      continue;
    }
    if (hasTooManyPicks(picks)) {
      results.push({ fixtureId, status: 'too_many' });
      continue;
    }
    if (picksContradict(fixture, picks)) {
      results.push({ fixtureId, status: 'contradicts' });
      continue;
    }
    const { error } = await client.rpc('save_picks', { p_fixture_id: fixtureId, p_picks: picks });
    if (error && !error.message.includes('picks_locked')) return json(500, { error: 'save_failed', results });
    results.push({ fixtureId, status: error ? 'locked' : 'saved' });
  }
  return new Response(JSON.stringify({ results }), {
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  });
});
