# Hunch prototype

A no-odds football prediction game for friend groups. Open `index.html` in any browser; everything runs in that one file.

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
- Fixtures, squads, stats, other players' picks and chat replies are sample data.
- Purchases are demos; no money moves.
- Your picks, coins and items are saved in the browser's local storage.
- To build it for real: a football data API for fixtures, squads and stats; Supabase for accounts, groups, picks and realtime chat; and Google Play / App Store billing or Paystack for payments.
