import { createClient, type SupabaseClient } from 'npm:@supabase/supabase-js@2';
import { requireEnv } from './http.ts';

/** Hunch's tables live in their own schema; see migrations/…_football_cache.sql. */
const db = { schema: 'hunch' };

/** Full access, for scheduled jobs and webhooks. Never reachable from a browser. */
export const serviceClient = (): SupabaseClient =>
  createClient(requireEnv('SUPABASE_URL'), requireEnv('SUPABASE_SERVICE_ROLE_KEY'), {
    auth: { persistSession: false },
    db,
  });

/** Acts as the signed-in player, so row level security applies to everything it does. */
export const playerClient = (request: Request): SupabaseClient =>
  createClient(requireEnv('SUPABASE_URL'), requireEnv('SUPABASE_ANON_KEY'), {
    auth: { persistSession: false },
    db,
    global: { headers: { Authorization: request.headers.get('Authorization') ?? '' } },
  });
