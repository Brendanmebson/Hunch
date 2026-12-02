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
};

export const hunchLeagueOf = (leagueId: number) => HUNCH_LEAGUES[leagueId];
