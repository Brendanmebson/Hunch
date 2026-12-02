/**
 * API-Football has no kit colours outside match lineups, so known clubs keep the
 * prototype's colours and everyone else gets a stable colour from their team id.
 * Names are as API-Football spells them.
 */
const KNOWN_COLOURS: Readonly<Record<string, string>> = {
  Arsenal: '#ef0107',
  'Aston Villa': '#670e36',
  Brighton: '#0057b8',
  Chelsea: '#034694',
  Fulham: '#222222',
  Liverpool: '#c8102e',
  'Manchester City': '#6cabdd',
  'Manchester United': '#da291c',
  Newcastle: '#241f20',
  Tottenham: '#132257',
  'Athletic Club': '#ee2523',
  'Atletico Madrid': '#cb3524',
  Barcelona: '#a50044',
  Getafe: '#005999',
  'Real Madrid': '#e0e0e0',
  'Real Sociedad': '#0067b1',
  Sevilla: '#d8001e',
  Villarreal: '#e8c400',
  'AC Milan': '#fb090b',
  Atalanta: '#1e71b8',
  Inter: '#0068a8',
  Lazio: '#5fb8e0',
  Napoli: '#12a0d7',
  'AS Roma': '#8e1f2f',
  Torino: '#8a1e03',
  'Bayern München': '#dc052d',
  'Borussia Dortmund': '#f2d200',
  'SC Freiburg': '#e2001a',
  'RB Leipzig': '#dd0741',
  'VfL Wolfsburg': '#4f9a24',
  Lyon: '#c8102e',
  Marseille: '#2faee0',
  'Paris Saint Germain': '#004170',
  Enyimba: '#1d4fa0',
  'Rangers International': '#d4202a',
  'Remo Stars': '#e4002b',
  'Shooting Stars': '#0033a0',
  'Kano Pillars': '#1b5fa8',
  'Kwara United': '#0f7a3c',
  'Rivers United': '#0a4ea3',
};

/** Mid-tone kit colours that read on both light and dark surfaces. */
const FALLBACK_PALETTE = [
  '#c8102e',
  '#0057b8',
  '#0f7a3c',
  '#e8a400',
  '#6a1b9a',
  '#00838f',
  '#d84315',
  '#283593',
  '#2e7d32',
  '#ad1457',
] as const;

export const teamColour = (teamId: number, teamName: string): string =>
  KNOWN_COLOURS[teamName] ?? FALLBACK_PALETTE[teamId % FALLBACK_PALETTE.length] ?? '#555555';
