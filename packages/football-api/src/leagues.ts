/**
 * The competitions Hunch offers, keyed by API-Football league id, with the names
 * the app uses (they match LEAGUE_LOGOS in the web app). Fixtures in any other
 * competition are left out. Check ids against GET /leagues before adding one.
 */
export const HUNCH_LEAGUES: Readonly<Record<number, { readonly name: string; readonly isCup: boolean }>> = {
  39: { name: 'Premier League', isCup: false },
  140: { name: 'La Liga', isCup: false },
  135: { name: 'Serie A', isCup: false },
  78: { name: 'Bundesliga', isCup: false },
  61: { name: 'Ligue 1', isCup: false },
  2: { name: 'Champions League', isCup: true },
  88: { name: 'Eredivisie', isCup: false },
  94: { name: 'Primeira Liga', isCup: false },
  4: { name: 'European Championship', isCup: true },
  1: { name: 'World Cup', isCup: true },
  // Cups and international games. Ids checked against GET /leagues.
  48: { name: 'EFL Cup', isCup: true },
  45: { name: 'FA Cup', isCup: true },
  143: { name: 'Copa del Rey', isCup: true },
  137: { name: 'Coppa Italia', isCup: true },
  3: { name: 'Europa League', isCup: true },
  848: { name: 'Conference League', isCup: true },
  96: { name: 'Taça de Portugal', isCup: true },
  97: { name: 'Taça da Liga', isCup: true },
  1168: { name: 'FIFA Intercontinental Cup', isCup: true },
  10: { name: 'International', isCup: true },
  5: { name: 'International', isCup: true },
  32: { name: 'International', isCup: true },
};

/**
 * A short fingerprint of the competition list. Day lists and selections are cached
 * for days after being filtered to these leagues, so their keys carry it: adding a
 * league then starts fresh lists instead of serving ones that never had it.
 */
export const LEAGUES_VERSION: string = Object.keys(HUNCH_LEAGUES)
  .map(Number)
  .toSorted((a, b) => a - b)
  .reduce((hash, id) => (Math.imul(hash, 31) + id) >>> 0, 7)
  .toString(36);

export const hunchLeagueOf = (leagueId: number) => HUNCH_LEAGUES[leagueId];
