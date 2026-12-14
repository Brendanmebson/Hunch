// Records how each league finished, so season predictions earn their points: winner,
// top four, relegated and Golden Boot. Scheduled daily from May by pg_cron; a league
// already recorded is left alone, so hand corrections stay. Top assists, Golden Glove
// and the Ballon d'Or are entered by hand. Off unless FOOTBALL_API_ENABLED is true.
import { HUNCH_LEAGUES, SEASON_CONTENDERS, seasonResultFrom } from '../_shared/hunch.bundle.js';
import { serviceClient } from '../_shared/clients.ts';
import { recordingFootballClient } from '../_shared/football.ts';
import { isEnabled, json } from '../_shared/http.ts';

/** Both providers' free plans allow 10 requests a minute. */
const PAUSE_MS = 13_000;
const pause = () => new Promise((resolve) => setTimeout(resolve, PAUSE_MS));

type LeagueRow = { league: string; clubs: string[]; relegation_places: number; closes_at: string };

Deno.serve(async () => {
  if (!isEnabled('FOOTBALL_API_ENABLED')) return json(503, { error: 'football_api_disabled' });
  const supabase = serviceClient();
  const [leagues, done] = await Promise.all([
    supabase.from('season_leagues').select('league, clubs, relegation_places, closes_at'),
    supabase.from('season_results').select('league').not('winner', 'is', null),
  ]);
  const error = leagues.error ?? done.error;
  if (error) return json(500, { error: 'load_failed', detail: error.message });

  const recorded = new Set((done.data ?? []).map((row) => row.league));
  const waiting = ((leagues.data ?? []) as LeagueRow[]).filter((row) => !recorded.has(row.league));
  const client = recordingFootballClient(supabase);
  const report: { league: string; status: string; detail?: unknown }[] = [];

  for (const [index, row] of waiting.entries()) {
    const id = Object.entries(HUNCH_LEAGUES).find(([, league]) => league.name === row.league)?.[0];
    if (!id) continue;
    if (index > 0) await pause();
    // Predictions close in January, midway through the season that started the year before.
    const season = new Date(row.closes_at).getUTCFullYear() - 1;
    try {
      const standings = (await client.standings(Number(id), season))?.league.standings[0] ?? [];
      const input = {
        clubs: row.clubs,
        relegationPlaces: row.relegation_places,
        standings,
        contenders: (SEASON_CONTENDERS[row.league]?.goldenBoot ?? []).map((player) => player.name),
      };
      // The table says whether it's over, so scorers are only asked for once it is.
      if (seasonResultFrom({ ...input, scorers: [] }).status === 'unfinished') {
        report.push({ league: row.league, status: 'unfinished' });
        continue;
      }
      const outcome = seasonResultFrom({ ...input, scorers: await client.topScorers(Number(id), season) });
      if (outcome.status !== 'finished') {
        report.push({ league: row.league, status: outcome.status, detail: outcome });
        continue;
      }
      const { winner, topFour, relegated, goldenBoot } = outcome.result;
      // Only these columns, so assists and gloves typed in by hand are kept.
      const { error: writeError } = await supabase.from('season_results').upsert({
        league: row.league,
        winner,
        top_four: topFour,
        relegated,
        ...(goldenBoot.length ? { golden_boot: goldenBoot } : {}),
      });
      if (writeError) throw new Error(writeError.message);
      report.push({ league: row.league, status: 'recorded', detail: outcome.result });
    } catch (failure) {
      const detail = failure instanceof Error ? failure.message : String(failure);
      console.error('Settling the season failed', row.league, detail);
      report.push({ league: row.league, status: 'failed', detail });
    }
  }
  return json(200, { leagues: report });
});
