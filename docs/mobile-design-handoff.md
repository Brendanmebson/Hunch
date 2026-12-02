# Hunch mobile: design handoff

For whoever builds the real mobile screens. The web app is the reference; this note
says what changes on a phone app and what must stay the same.

## Stays the same

- **Tokens.** Colours, type scale and radii come from `@hunch/ui-tokens`
  (`native.css` and `tailwind-native.cjs`). Don't hard-code colours. The app is
  light-only, like the web app.
- **Type.** Barlow Condensed for headings, scores and prices; Inter for everything
  else. Big page titles use the heavy italic style from the landing page.
- **Rules.** Markets, contradictions, settlement and points come from
  `@hunch/markets` and `@hunch/scoring`. Never re-implement them in the app.
- **Copy.** Reuse the web strings. Plain words, no betting language: picks, calls,
  points, coins. Never odds, stakes or winnings.

## Changes on a phone

| Web | Mobile |
| --- | --- |
| Header tabs on desktop, bottom bar on phones | Native bottom tabs (`app/(tabs)`) |
| Slip drawer: side panel or bottom sheet | Bottom sheet only, Reanimated and Gesture Handler, drag-to-close from the handle, snap points at 50% and 90% |
| Bobbing slip button (CSS) | `SlipButton`: a Reanimated bob on the UI thread, still under reduced motion |
| Toasts (sonner) | A native toast, plus haptics: `haptics.pick` on tap, `haptics.saved` on save, `haptics.blocked` on a contradiction |
| Long lists | FlashList for fixtures, chat and the table (`FixtureList` shows the setup) |
| Group switcher (Radix Select) | A native action sheet |
| Paystack checkout | RevenueCat (App Store and Play billing). Coins stay one-way |

## Screens to build, in order

1. Sign in: email code, Google, and Sign in with Apple on iOS, then a username for new players.
2. Today and the match page: picks, group call, stats.
3. Group calls, groups, table, season.
4. Chat, over Supabase Realtime.
5. Push notifications and deep links (`/match/[id]`, `/group/[code]` already route).
6. Shop through RevenueCat.

## Checks for every screen

- 44pt touch targets, VoiceOver and TalkBack labels on every control.
- Safe areas top and bottom; nothing under the home indicator.
- Dynamic Type up to the largest accessibility size without truncating scores.
- Reduced motion: no bob, no springy sheet, cross-fades instead.
- Works at 320pt wide.
