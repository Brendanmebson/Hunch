// Copies fixtures, live scores and results from API-Football into the fixtures,
// teams and match_stats tables. Scheduled by pg_cron: once a day for the matchweek
// ({"scope":"matchweek"}) and every minute for live scores ({"scope":"live"}).
// Off unless FOOTBALL_API_ENABLED is true.
// Clubs, players and tables in every downloaded answer are saved as they arrive (_shared/football.ts).
import { createFootballFeed, toHunchTeamId as teamId } from '../_shared/hunch.bundle.js';
import { serviceClient } from '../_shared/clients.ts';
import { footballCache, recordingFootballClient } from '../_shared/football.ts';
import { isEnabled, json } from '../_shared/http.ts';

const TIME_ZONE = 'Africa/Lagos';

Deno.serve(async (request) => {
  if (!isEnabled('FOOTBALL_API_ENABLED')) return json(503, { error: 'football_api_disabled' });
  const body: unknown = await request.json().catch(() => ({}));
  const scope =
    typeof body === 'object' && body !== null && 'scope' in body && body.scope === 'live'
      ? 'live'
      : 'matchweek';
  const supabase = serviceClient();

  const feed = createFootballFeed({
    client: recordingFootballClient(supabase),
    timeZone: TIME_ZONE,
    cache: footballCache(supabase),
  });

  const fixtures = await feed.listFixtures();
  const relevant =
    scope === 'live' ? fixtures.filter((fixture) => fixture.status.kind !== 'scheduled') : fixtures;
  if (!relevant.length) return json(200, { synced: 0 });

  const teams = new Map<string, { id: string; name: string; colour: string; crest_url: string | null }>();
  for (const fixture of relevant) {
    for (const team of [fixture.home, fixture.away]) {
      // Column names, not the app's field names: the table has crest_url, not logoUrl.
      const id = teamId(team.name);
      teams.set(id, { id, name: team.name, colour: team.colour, crest_url: team.logoUrl ?? null });
    }
  }
  const { error: teamError } = await supabase.from('teams').upsert([...teams.values()]);
  if (teamError) return json(500, { error: 'teams_failed', detail: teamError.message });

  const rows = relevant.map((fixture) => {
    const { status } = fixture;
    return {
      id: fixture.id,
      league: fixture.league,
      kickoff_at: fixture.kickoffAt,
      lock_at: fixture.lockAt ?? null,
      home_team_id: teamId(fixture.home.name),
      away_team_id: teamId(fixture.away.name),
      home_rate: fixture.homeRate,
      away_rate: fixture.awayRate,
      is_cup: fixture.isCup,
      status: status.kind,
      minute: status.kind === 'live' ? status.minute : null,
      home_score: status.kind === 'scheduled' ? null : status.score[0],
      away_score: status.kind === 'scheduled' ? null : status.score[1],
      ht_home: status.kind === 'finished' ? status.halfTime[0] : null,
      ht_away: status.kind === 'finished' ? status.halfTime[1] : null,
      updated_at: new Date().toISOString(),
    };
  });
  const { error: fixtureError } = await supabase.from('fixtures').upsert(rows);
  if (fixtureError) return json(500, { error: 'fixtures_failed', detail: fixtureError.message });

  // Full-time records for settlement.
  let results = 0;
  for (const fixture of relevant.filter((candidate) => candidate.status.kind === 'finished')) {
    const outcome = await feed.getOutcome(fixture.id);
    if (!outcome) continue;
    await supabase
      .from('match_stats')
      .upsert({ fixture_id: fixture.id, outcome, updated_at: new Date().toISOString() });
    results += 1;
  }
  // Squads and standings are saved by the recording client as they're downloaded.
  // Form and head to head are still read through the feed by the web server only.
  return json(200, { scope, synced: rows.length, results });
});
