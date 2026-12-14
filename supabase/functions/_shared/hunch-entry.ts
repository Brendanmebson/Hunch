// Everything the Edge Functions use from the shared packages. Bundled for Deno by
// scripts/bundle-functions.mjs into hunch.bundle.js, so settlement on the server
// runs exactly the same markets engine and rules as the app.
export { buildGroupCall, hasTooManyPicks, marketsFor, picksContradict, settlePicks } from '@hunch/markets';
export { COIN_PACKS, coinPackById, isPickWindowOpen, isUpset, PLANS } from '@hunch/scoring';
export {
  cacheKeyPrefix,
  createApiFootballClient,
  createFootballDataClient,
  createFootballFeed,
  createFootballSaver,
  createTtlCache,
  currentSeason,
  HUNCH_LEAGUES,
  prefixedStore,
  seasonResultFrom,
  toHunchTeamId,
  withRecording,
} from '@hunch/football-api';
export { SEASON_CONTENDERS } from '../../../packages/supabase/src/seed/season-players';
