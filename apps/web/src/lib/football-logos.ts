/**
 * Club and league names, as the fixtures spell them, mapped to the logo files in
 * public/crests and public/leagues. See public/crests/CREDITS.md before launch.
 */
const CLUB_LOGO_SLUGS: Readonly<Record<string, string>> = {
  Arsenal: 'arsenal',
  'Aston Villa': 'aston-villa',
  Brighton: 'brighton',
  Chelsea: 'chelsea',
  Fulham: 'fulham',
  Liverpool: 'liverpool',
  'Man City': 'man-city',
  'Man United': 'man-united',
  Newcastle: 'newcastle',
  Tottenham: 'tottenham',
  'Athletic Club': 'athletic-club',
  'Atlético Madrid': 'atletico-madrid',
  Barcelona: 'barcelona',
  Getafe: 'getafe',
  'Real Madrid': 'real-madrid',
  'Real Sociedad': 'real-sociedad',
  Sevilla: 'sevilla',
  Villarreal: 'villarreal',
  'AC Milan': 'ac-milan',
  Atalanta: 'atalanta',
  Inter: 'inter',
  Lazio: 'lazio',
  Napoli: 'napoli',
  Roma: 'roma',
  Torino: 'torino',
  Bayern: 'bayern',
  Dortmund: 'dortmund',
  Freiburg: 'freiburg',
  'RB Leipzig': 'rb-leipzig',
  Wolfsburg: 'wolfsburg',
  Lyon: 'lyon',
  Marseille: 'marseille',
  PSG: 'psg',
  Enyimba: 'enyimba',
  'Kano Pillars': 'kano-pillars',
  'Kwara United': 'kwara-united',
  'Rangers Int.': 'rangers-international',
  'Remo Stars': 'remo-stars',
  'Rivers United': 'rivers-united',
  'Shooting Stars': 'shooting-stars',
};

export const LEAGUE_LOGOS = {
  'Premier League': '/leagues/premier-league.png',
  'La Liga': '/leagues/la-liga.png',
  'Serie A': '/leagues/serie-a.png',
  Bundesliga: '/leagues/bundesliga.png',
  'Ligue 1': '/leagues/ligue-1.png',
  'Champions League': '/leagues/champions-league.png',
  'Europa League': '/leagues/europa-league.png',
  Eredivisie: '/leagues/eredivisie.png',
  'Primeira Liga': '/leagues/primeira-liga.png',
  'Süper Lig': '/leagues/super-lig.png',
  'Saudi Pro League': '/leagues/saudi-pro-league.png',
  MLS: '/leagues/mls.png',
  Brasileirão: '/leagues/brasileirao.png',
  'Liga MX': '/leagues/liga-mx.png',
  NPFL: '/leagues/npfl.png',
  'Federation Cup': '/leagues/federation-cup.png',
} as const;

export type LeagueName = keyof typeof LEAGUE_LOGOS;

/** The crest file for a club, or undefined when we don't hold one. */
export const clubLogoFor = (teamName: string): string | undefined => {
  const slug = CLUB_LOGO_SLUGS[teamName];
  return slug === undefined ? undefined : `/crests/${slug}.png`;
};
