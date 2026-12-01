# Hunch: web app stack

Hunch launches as a phone-first web app that people can install (a PWA). The mobile app comes later and shares the same backend and packages (see `hunch-mobile-stack.md`).

## Why web first
- Hunch spreads through WhatsApp. A shared link opens straight into the app, with no "download it first" step.
- It's faster to ship and fix, with no app store review.
- Payments go through Paystack, which takes a much smaller cut than app store billing.
- You can find out whether groups come back every matchday before building two store apps.

## Repo layout (Turborepo monorepo)
```
hunch/
  apps/
    web/              Next.js app
    mobile/           Expo app (added later)
  packages/
    markets/          markets engine: market list + "is this option right for this result"
    scoring/          points rules, settlement helpers
    types/            shared TypeScript types (fixtures, picks, groups, coins)
    supabase/         generated database types + typed query helpers
    ui-tokens/        colours, type scale, spacing shared by web and mobile
  supabase/
    migrations/       SQL schema, RLS policies, triggers
    functions/        Edge Functions (fixture sync, settlement, Paystack webhook)
```

The most important decision: `packages/markets` is the single source of truth. The web app uses it to catch contradicting picks on the Hunch Slip. The settlement job uses the same code to mark picks at full time. The mobile app will use it too.

## Frontend
- **Next.js (App Router) + TypeScript**, hosted on **Vercel**.
- **PWA**: manifest, service worker, install prompt, offline shell.
- **Tailwind CSS** with shared design tokens.
- **TanStack Query** for server data (fixtures, calls, tables).
- **Zustand** for the Hunch Slip, saved to local storage until the user saves.
- **Supabase JS client** for auth, queries and Realtime.
- **Open Graph images** (Next.js image generation) so shared match pages, slips and results get proper previews in WhatsApp.
- **Mobile-first layouts**: most users arrive from WhatsApp on Android.

## Backend: Supabase
- **Postgres** tables:
  - `profiles`, `groups` (global / private, invite code, hide-until-pick setting), `group_members`
  - `fixtures`, `teams`, `players`, `standings`, `team_form`, `h2h`, `match_stats` (synced from the data API)
  - `picks` (user, fixture, market key, option), `season_picks`
  - `call_tallies` (group, fixture, market, option, count), updated by trigger as picks come in
  - `settlements` (per pick: right / wrong / void, points)
  - `messages` (group chat: text, sticker, gift, shared slip)
  - `coin_ledger` (one row per change; balance is the sum), `purchases`, `subscriptions`, `owned_items`, `equipped_items`, `group_perks`
- **Auth**: phone number login (OTP) plus Google.
- **Row Level Security**:
  - Private groups, their chat and their calls are visible to members only.
  - Hidden calls are only returned once the user has picks on that fixture.
  - Picks can't be inserted or changed after kick-off. The rule checks `fixtures.kickoff_at`, not the app.
- **Realtime**: group chat, and group calls updating live as friends pick.
- **Edge Functions + pg_cron**:
  - Sync fixtures, squads and stats daily.
  - Refresh live scores every minute during matches.
  - Settle picks at full time using `packages/markets`.
  - Pay coin rewards (right picks, streaks, invites).
  - Grant Pro monthly coins.
- **Storage**: avatars and custom group crests.

## Football data
- **API-Football (API-Sports)** or **Sportmonks**: fixtures, live scores, lineups, squads, player stats, corners, cards, form, head to head, standings.
- Check NPFL and Federation Cup coverage before choosing.
- Never call the API from the browser. Sync into Supabase on a schedule and read from your own database.

## Payments
- **Paystack** for Pro, Group Pro and coin packs.
- A **Paystack webhook** goes to an Edge Function, which verifies the payment, then writes to `purchases` and `coin_ledger` or `subscriptions`.
- Coin balances only change on the server. The app never says how many coins someone has.
- Coins are one-way: they can't be staked on picks, won from matches or cashed out.

## Notifications and sharing
- **Web push** through the PWA:
  - Kick-off reminders, "your friends have picked" and results.
  - Works on Android Chrome. On iPhone it works once Hunch is added to the home screen (iOS 16.4+).
- **WhatsApp share buttons** for invite codes, slips, results and the daily "today's calls" page.

## Tooling
- **PostHog**: analytics, funnels, feature flags.
- **Sentry**: error tracking.
- **Resend**: email (receipts, account emails), if needed.
- **GitHub Actions**: lint, type check, tests, Supabase migrations.
- **Vitest**: unit tests for `packages/markets` and `packages/scoring`, the code that must never be wrong.
- **Playwright**: end-to-end tests for pick → save → settle.

## Build order
1. Auth, profiles, groups and invite codes.
2. Fixtures sync and the match page with the core markets.
3. Hunch Slip and saving picks (locked at kick-off).
4. Group calls (tallies, top 3 on Today, every call on the match page).
5. Settlement and the group table.
6. Group chat.
7. Extra markets, Stats tab, Season picks.
8. Coins, shop, Pro and Paystack.

**Launch after step 5** with the core markets: result, goals over/under, GG/NG, correct score.
