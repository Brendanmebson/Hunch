# Hunch: mobile app stack

The mobile app comes after the web app (see `hunch-web-stack.md`). Build it once groups are coming back every matchday and web push is limiting you. It uses the same Supabase backend and the same shared packages, so there's no second backend to build.

## Why add a native app
- Reliable push notifications on iPhone and Android, without asking people to add a site to their home screen.
- Faster and smoother on matchdays, with home screen presence.
- Discovery through the Play Store and App Store.

## Where it lives
It goes in the same Turborepo monorepo as the web app:
```
hunch/
  apps/
    web/              Next.js (already live)
    mobile/           Expo app
  packages/
    markets/          shared markets engine (same code the web app and settlement use)
    scoring/          shared points rules
    types/            shared TypeScript types
    supabase/         shared database types + query helpers
    ui-tokens/        shared colours, type scale, spacing
```

## App
- **Expo (React Native) + TypeScript**, built and shipped with **EAS Build** and **EAS Submit**.
- **Expo Router**, with routes that match the web URLs (`/match/[id]`, `/group/[code]`). Shared links then open in the app if installed, and on the web if not.
- **NativeWind** (Tailwind for React Native) using the shared design tokens.
- **TanStack Query** for server data and **Zustand** for the Hunch Slip, the same patterns as web.
- **Supabase JS client**, with sessions stored in **expo-secure-store**.
- **Reanimated** and **Gesture Handler** for the floating slip button, bottom sheets and swipe gestures.
- **FlashList** for long fixture and chat lists.
- **expo-haptics** for pick and save feedback.
- **EAS Update** for over-the-air fixes without waiting on store review.

## Backend
Same Supabase project as web, with nothing new to build:
- Postgres tables, Row Level Security and the kick-off lock.
- Realtime chat and live group calls.
- Edge Functions and pg_cron for fixture sync, live scores, settlement and coin rewards.
- The coin ledger as the only source of balances.

## Login
- **Phone number (OTP)** and **Google**, the same accounts as web.
- **Sign in with Apple** is added on iOS, which Apple requires when you offer Google sign-in.
- **expo-contacts** (optional, with permission) to find friends already on Hunch.

## Payments
- **RevenueCat** handles all in-app purchases:
  - Hunch Pro and Group Pro subscriptions.
  - Coin packs (consumables).
- Apple and Google require their own billing for digital goods inside the app. They take a cut, usually 15% under their small-business programmes.
- A **RevenueCat webhook** goes to a Supabase Edge Function, which writes to `subscriptions`, `purchases` and `coin_ledger`.
- One account means Pro bought on web (Paystack) also works on mobile, and the other way round. Check the current app store rules on mentioning web purchases inside the app.
- Coins stay one-way: they can't be staked, won from matches or cashed out. That also keeps the app inside store gambling policies.

## Notifications
- **Expo Notifications** (via APNs and FCM):
  - Kick-off reminders for matches you haven't picked.
  - "Your friends have picked", plus group chat mentions.
  - Results and points at full time, and coin rewards.
- Push tokens are stored in Supabase. Edge Functions send notifications when jobs run.

## Deep links and sharing
- **Universal links / App Links** so `hunch` web URLs open the app.
- Native share sheet for invite codes, slips and results.

## Tooling
- **Sentry** (React Native SDK) for crashes.
- **PostHog** (React Native SDK) for analytics and feature flags.
- **Jest + React Native Testing Library** for components. The shared `packages/markets` tests already cover the rules.
- **Maestro** for end-to-end flows on device (pick → save → settle).
- **EAS** build profiles: development, preview (testers), production.

## Ads (later, optional)
- **Google AdMob** for banner and rewarded ads. Rewarded ads can pay out coins.

## Build order
1. Expo app shell, routing, login, and shared packages wired in.
2. Today, match page, Hunch Slip and saving picks.
3. Group calls, table, Season picks.
4. Group chat with Realtime.
5. Push notifications and deep links.
6. Shop, coins and Pro through RevenueCat.
7. Store listings, testers (TestFlight / Play internal testing), release.
