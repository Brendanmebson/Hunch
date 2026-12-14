// Downloads every club ({"kind":"teams"}) or every league table ({"kind":"standings"})
// in Hunch's competitions. The recording client saves them to the teams, team_leagues
// and standings tables. Scheduled weekly by pg_cron. Off unless FOOTBALL_API_ENABLED is true.
// Squads aren't downloaded here (one request per club would use the day's quota);
// they're saved whenever a match page fetches them.
import { currentSeason, HUNCH_LEAGUES } from '../_shared/hunch.bundle.js';
import { serviceClient } from '../_shared/clients.ts';
import { recordingFootballClient } from '../_shared/football.ts';
import { isEnabled, json } from '../_shared/http.ts';

/**
 * Both providers' free plans allow 10 requests a minute, so one every 6.5 seconds
 * stays under it. Competitions football-data.org doesn't cover cost no request.
 */
const PAUSE_MS = 6_500;
const pause = () => new Promise((resolve) => setTimeout(resolve, PAUSE_MS));

Deno.serve(async (request) => {
  if (!isEnabled('FOOTBALL_API_ENABLED')) return json(503, { error: 'football_api_disabled' });
  const body: unknown = await request.json().catch(() => ({}));
  const kind =
    typeof body === 'object' && body !== null && 'kind' in body && body.kind === 'standings'
      ? 'standings'
      : 'teams';
  const client = recordingFootballClient(serviceClient());
  const season = currentSeason(new Date());

  const leagues: { league: string; saved: number; error?: string }[] = [];
  for (const [index, [id, { name, isCup }]] of Object.entries(HUNCH_LEAGUES).entries()) {
    // Cups' group tables aren't league tables, and the feed doesn't use them.
    if (kind === 'standings' && isCup) continue;
    if (index > 0) await pause();
    try {
      const saved =
        kind === 'teams'
          ? (await client.teams(Number(id), season)).length
          : ((await client.standings(Number(id), season))?.league.standings.flat().length ?? 0);
      leagues.push({ league: name, saved });
    } catch (error) {
      leagues.push({ league: name, saved: 0, error: error instanceof Error ? error.message : String(error) });
    }
  }
  return json(200, { kind, season, leagues });
});
