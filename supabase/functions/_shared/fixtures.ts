import type { SupabaseClient } from 'npm:@supabase/supabase-js@2';

/** The parts of a fixture the markets engine needs: id, team names and whether it's a cup tie. */
export type MarketFixtureRow = {
  readonly id: string;
  readonly home: { readonly name: string; readonly colour: string };
  readonly away: { readonly name: string; readonly colour: string };
  readonly isCup: boolean;
};

type FixtureWithTeams = {
  id: string;
  is_cup: boolean;
  home: { name: string; colour: string } | null;
  away: { name: string; colour: string } | null;
};

export const loadMarketFixture = async (client: SupabaseClient, fixtureId: string): Promise<MarketFixtureRow | null> => {
  const { data } = await client
    .from('fixtures')
    .select('id, is_cup, home:teams!fixtures_home_team_id_fkey(name, colour), away:teams!fixtures_away_team_id_fkey(name, colour)')
    .eq('id', fixtureId)
    .maybeSingle<FixtureWithTeams>();
  if (!data?.home || !data.away) return null;
  return { id: data.id, isCup: data.is_cup, home: data.home, away: data.away };
};
