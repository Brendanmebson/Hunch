import 'server-only';
import { createFootballSaver, type FootballDatabase } from '@hunch/football-api';
import { HUNCH_DB_SCHEMA } from '@hunch/supabase';
import { createClient } from '@supabase/supabase-js';

/**
 * The teams, players, standings and team_leagues tables, written with the service
 * role key. Row level security lets browsers read these tables but never write them.
 */
export const createSupabaseFootballSaver = (url: string, serviceRoleKey: string) => {
  const supabase = createClient(url, serviceRoleKey, {
    auth: { persistSession: false },
    db: { schema: HUNCH_DB_SCHEMA },
  });
  const database: FootballDatabase = {
    upsert: async (table, rows, onConflict) => {
      const { error } = await supabase.from(table).upsert([...rows], { onConflict });
      if (error) throw new Error(`${table}: ${error.message}`);
    },
  };
  return createFootballSaver(database);
};
