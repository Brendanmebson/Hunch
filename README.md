# Hunch

A no-odds football prediction game for friend groups.

- `apps/web`: the Next.js app and marketing site (`pnpm dev`)
- `apps/mobile`: the Expo app
- `packages/*`: shared scoring, markets, football API, Supabase data layer and design tokens
- `supabase/`: migrations, seed data and Edge Functions
- `index.html`: the original single-file prototype, kept as a reference. It opens in any browser on its own.

Run `pnpm check` for lint, typecheck and tests. Copy `.env.example` to `apps/web/.env.local` to configure data, payments and football keys.

## The prototype

## What's in it
- **Today:** the day's fixtures with each group's top 3 calls and a "+N more" link.
- **Match page:** every market (result, goals, score, handicap, combos, goalscorer, players, corners, cards, specials), the full group call, and a Stats tab with last 5, head to head, the league table and deep stats.
- **Hunch Slip:** the floating logo at the bottom right holds unsaved picks across matches and saves them all at once.
- **Season:** outright picks (winner, Golden Boot club, top four, relegation).
- **Chat:** banter for private groups, with stickers, gifts and shared slips.
- **Groups:** Global plus private groups with invite codes (try `CHU-3MD` to join one).
- **Table:** points for finished matches, and how the group's call did.
- **Coins and Pro:** tap the coin balance. It holds the Pro plans, coin packs, ways to earn, badges, looks, chat packs, group perks and helpers.

## Notes
- Fixtures, squads, stats, other players' picks and chat replies are sample data, unless real football data is switched on (below).
- Purchases are demos; no money moves.
- Your picks, coins and items are saved in the browser's local storage.
- To build it for real: a football data API for fixtures, squads and stats; Supabase for accounts, groups, picks and realtime chat; and Google Play / App Store billing or Paystack for payments.

## Real football data
1. Get a free key at [football-data.org](https://www.football-data.org/client/register). Its free plan has the current season for the Premier League, La Liga, Serie A, Bundesliga, Ligue 1, Eredivisie, Primeira Liga and the Champions League. It has no player photos, shots or corners, so those markets say "can't tell".
2. In `apps/web/.env.local`, set `NEXT_PUBLIC_HUNCH_FOOTBALL_API_ENABLED=true` and `FOOTBALL_DATA_API_KEY=<your key>`.
3. Restart `pnpm dev`.

[API-Football](https://dashboard.api-football.com) has more (player photos, shots, corners, and more competitions if you add them in `packages/football-api/src/leagues.ts`), but its free plan only has old seasons, so it needs a paid plan. Set `FOOTBALL_API_KEY` and leave `FOOTBALL_DATA_API_KEY` empty to use it. The Edge Functions read the same two keys from their secrets.

Every club, squad and league table the provider sends is saved to the `teams`, `players`, `standings` and `team_leagues` tables once Supabase is set up, and the weekly `sync-teams` job downloads every club and table.

Season predictions earn their points from `season_results`. From May the daily `settle-season` job records each finished league's winner, top four, relegated clubs and Golden Boot. Enter `top_assist` and `golden_glove` there by hand, and the Ballon d'Or winner in `season_ballon_dor_result`.

Hunch then offers a chosen set of real matches each matchweek: a weekend block (Fri–Mon) and a midweek block (Tue–Thu), in Lagos time. It picks automatically, up to 2 per league and 10 in all, preferring games between clubs high in the table and close to each other; every league gets its best match before any gets a second. The limits are in `packages/football-api/src/select.ts`, the competitions in `leagues.ts`.

Live scores, crests, form, head to head, tables, results, and the real names and photos of the six players per side in player markets also come from API-Football. The key stays on the server: the browser calls `/api/football/*`.

Every API answer is stored and reused until it expires, so the same thing is never fetched twice: in the Supabase `football_cache` table when `NEXT_PUBLIC_SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` are set (run `supabase/migrations/20261202000000_football_cache.sql` first), otherwise in `apps/web/.football-cache/`. How long each kind of answer lasts is `CACHE_TTL` in `packages/football-api/src/feed.ts`. Picks, groups and coins are still demo data until Supabase is set up.
