/**
 * Clubs a player can support. Names are spelled as the fixtures spell them, so the
 * web app finds their crest files; colours are the home kit, which the character's
 * free club kit wears. The database checks the same names in set_favourite_club.
 */
export type Club = { readonly name: string; readonly colour: string; readonly league: string };

export const CLUBS = [
  { name: 'Arsenal', colour: '#ef0107', league: 'Premier League' },
  { name: 'Aston Villa', colour: '#670e36', league: 'Premier League' },
  { name: 'Brighton', colour: '#0057b8', league: 'Premier League' },
  { name: 'Chelsea', colour: '#034694', league: 'Premier League' },
  { name: 'Fulham', colour: '#f4f4f4', league: 'Premier League' },
  { name: 'Liverpool', colour: '#c8102e', league: 'Premier League' },
  { name: 'Man City', colour: '#6cabdd', league: 'Premier League' },
  { name: 'Man United', colour: '#da291c', league: 'Premier League' },
  { name: 'Newcastle', colour: '#241f20', league: 'Premier League' },
  { name: 'Tottenham', colour: '#f4f4f4', league: 'Premier League' },
  { name: 'Athletic Club', colour: '#ee2523', league: 'La Liga' },
  { name: 'Atlético Madrid', colour: '#cb3524', league: 'La Liga' },
  { name: 'Barcelona', colour: '#a50044', league: 'La Liga' },
  { name: 'Getafe', colour: '#005999', league: 'La Liga' },
  { name: 'Real Madrid', colour: '#f4f4f4', league: 'La Liga' },
  { name: 'Real Sociedad', colour: '#0067b1', league: 'La Liga' },
  { name: 'Sevilla', colour: '#f4f4f4', league: 'La Liga' },
  { name: 'Villarreal', colour: '#f5d000', league: 'La Liga' },
  { name: 'AC Milan', colour: '#fb090b', league: 'Serie A' },
  { name: 'Atalanta', colour: '#1e71b8', league: 'Serie A' },
  { name: 'Inter', colour: '#0068a8', league: 'Serie A' },
  { name: 'Lazio', colour: '#87d8f7', league: 'Serie A' },
  { name: 'Napoli', colour: '#12a0d7', league: 'Serie A' },
  { name: 'Roma', colour: '#8e1f2f', league: 'Serie A' },
  { name: 'Torino', colour: '#8a1e03', league: 'Serie A' },
  { name: 'Bayern', colour: '#dc052d', league: 'Bundesliga' },
  { name: 'Dortmund', colour: '#fde100', league: 'Bundesliga' },
  { name: 'Freiburg', colour: '#e2001a', league: 'Bundesliga' },
  { name: 'RB Leipzig', colour: '#f4f4f4', league: 'Bundesliga' },
  { name: 'Wolfsburg', colour: '#65b32e', league: 'Bundesliga' },
  { name: 'Lyon', colour: '#f4f4f4', league: 'Ligue 1' },
  { name: 'Marseille', colour: '#f4f4f4', league: 'Ligue 1' },
  { name: 'PSG', colour: '#004170', league: 'Ligue 1' },
  { name: 'Enyimba', colour: '#1d4fa0', league: 'NPFL' },
  { name: 'Kano Pillars', colour: '#1b5fa8', league: 'NPFL' },
  { name: 'Kwara United', colour: '#0f7a3c', league: 'NPFL' },
  { name: 'Rangers Int.', colour: '#d4202a', league: 'NPFL' },
  { name: 'Remo Stars', colour: '#e4002b', league: 'NPFL' },
  { name: 'Rivers United', colour: '#0a4ea3', league: 'NPFL' },
  { name: 'Shooting Stars', colour: '#0033a0', league: 'NPFL' },
] as const satisfies readonly Club[];

export const CLUB_LEAGUES = [...new Set(CLUBS.map((club) => club.league))];

export const clubByName = (name: string | null): Club | undefined =>
  name === null ? undefined : CLUBS.find((club) => club.name === name);
