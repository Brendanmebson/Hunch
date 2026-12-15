/**
 * Clubs a player can support. Names are spelled as the fixtures spell them, so the
 * web app finds their crest files; colours are the home kit, which the character's
 * free club kit wears. The database checks the same names in set_favourite_club.
 */
export type Club = {
  readonly name: string;
  readonly colour: string;
  readonly league: string;
  /** The main front-of-shirt sponsor in 2026/27, printed across the chest. Left out when none is confirmed. */
  readonly sponsor?: string;
  /** A second line printed under the sponsor, like Arsenal's "Fly Better". */
  readonly sponsorTagline?: string;
  /** Who makes the club's 2026/27 kit. Its name is printed small on the chest and shorts. */
  readonly kitMaker: string;
};

export const CLUBS = [
  {
    name: 'Arsenal',
    colour: '#ef0107',
    league: 'Premier League',
    sponsor: 'Emirates',
    sponsorTagline: 'Fly Better',
    kitMaker: 'Adidas',
  },
  {
    name: 'Aston Villa',
    colour: '#670e36',
    league: 'Premier League',
    sponsor: 'Visit Rwanda',
    kitMaker: 'Adidas',
  },
  {
    name: 'Bournemouth',
    colour: '#da291c',
    league: 'Premier League',
    sponsor: 'Vitality',
    kitMaker: 'Hummel',
  },
  { name: 'Brentford', colour: '#e30613', league: 'Premier League', sponsor: 'Indeed', kitMaker: 'Joma' },
  {
    name: 'Brighton',
    colour: '#0057b8',
    league: 'Premier League',
    sponsor: 'American Express',
    kitMaker: 'Nike',
  },
  { name: 'Chelsea', colour: '#034694', league: 'Premier League', sponsor: 'USDC', kitMaker: 'Nike' },
  {
    name: 'Crystal Palace',
    colour: '#1b458f',
    league: 'Premier League',
    sponsor: 'Temporal',
    kitMaker: 'Macron',
  },
  {
    name: 'Everton',
    colour: '#003399',
    league: 'Premier League',
    sponsor: 'CMC Markets',
    kitMaker: 'Castore',
  },
  { name: 'Fulham', colour: '#f4f4f4', league: 'Premier League', sponsor: 'ClickHouse', kitMaker: 'Adidas' },
  {
    name: 'Leeds United',
    colour: '#f4f4f4',
    league: 'Premier League',
    sponsor: 'Red Bull',
    kitMaker: 'Adidas',
  },
  {
    name: 'Liverpool',
    colour: '#c8102e',
    league: 'Premier League',
    sponsor: 'Standard Chartered',
    kitMaker: 'Adidas',
  },
  {
    name: 'Man City',
    colour: '#6cabdd',
    league: 'Premier League',
    sponsor: 'Etihad Airways',
    kitMaker: 'Puma',
  },
  {
    name: 'Man United',
    colour: '#da291c',
    league: 'Premier League',
    sponsor: 'Snapdragon',
    kitMaker: 'Adidas',
  },
  {
    name: 'Newcastle',
    colour: '#241f20',
    league: 'Premier League',
    sponsor: 'Knox Hydration',
    kitMaker: 'Adidas',
  },
  {
    name: 'Nottingham Forest',
    colour: '#dd0000',
    league: 'Premier League',
    sponsor: 'Marex',
    kitMaker: 'Adidas',
  },
  { name: 'Tottenham', colour: '#f4f4f4', league: 'Premier League', sponsor: 'AIA', kitMaker: 'Nike' },
  { name: 'Athletic Club', colour: '#ee2523', league: 'La Liga', sponsor: 'Kutxabank', kitMaker: 'Castore' },
  { name: 'Atlético Madrid', colour: '#cb3524', league: 'La Liga', sponsor: 'Riyadh Air', kitMaker: 'Nike' },
  { name: 'Barcelona', colour: '#a50044', league: 'La Liga', sponsor: 'Spotify', kitMaker: 'Nike' },
  {
    name: 'Celta Vigo',
    colour: '#8ac3ee',
    league: 'La Liga',
    sponsor: 'Estrella Galicia',
    kitMaker: 'Hummel',
  },
  { name: 'Getafe', colour: '#005999', league: 'La Liga', sponsor: 'Tecnocasa', kitMaker: 'Joma' },
  { name: 'Osasuna', colour: '#d91a21', league: 'La Liga', sponsor: 'Kosner', kitMaker: 'Macron' },
  { name: 'Rayo Vallecano', colour: '#f4f4f4', league: 'La Liga', sponsor: 'Digi', kitMaker: 'Umbro' },
  { name: 'Real Betis', colour: '#0bb363', league: 'La Liga', sponsor: 'Gree', kitMaker: 'Hummel' },
  { name: 'Real Madrid', colour: '#f4f4f4', league: 'La Liga', sponsor: 'Fly Emirates', kitMaker: 'Adidas' },
  {
    name: 'Real Sociedad',
    colour: '#0067b1',
    league: 'La Liga',
    sponsor: 'Baghdadi Capital',
    kitMaker: 'Joma',
  },
  { name: 'Sevilla', colour: '#f4f4f4', league: 'La Liga', sponsor: 'Fundación 1890', kitMaker: 'Adidas' },
  { name: 'Valencia', colour: '#f4f4f4', league: 'La Liga', sponsor: 'TM Real Estate', kitMaker: 'Puma' },
  { name: 'Villarreal', colour: '#f5d000', league: 'La Liga', sponsor: 'Pamesa Cerámica', kitMaker: 'Joma' },
  { name: 'AC Milan', colour: '#fb090b', league: 'Serie A', sponsor: 'Fly Emirates', kitMaker: 'Puma' },
  { name: 'Atalanta', colour: '#1e71b8', league: 'Serie A', sponsor: 'Lete', kitMaker: 'New Balance' },
  { name: 'Bologna', colour: '#1a2f48', league: 'Serie A', sponsor: 'Saputo', kitMaker: 'Macron' },
  { name: 'Fiorentina', colour: '#5d2e8c', league: 'Serie A', sponsor: 'Mediacom', kitMaker: 'Joma' },
  { name: 'Genoa', colour: '#a30d2d', league: 'Serie A', sponsor: 'Pulsee', kitMaker: 'Kappa' },
  { name: 'Inter', colour: '#0068a8', league: 'Serie A', sponsor: 'Betsson', kitMaker: 'Nike' },
  { name: 'Juventus', colour: '#f4f4f4', league: 'Serie A', sponsor: 'Jeep', kitMaker: 'Adidas' },
  { name: 'Lazio', colour: '#87d8f7', league: 'Serie A', sponsor: 'Polymarket', kitMaker: 'Mizuno' },
  { name: 'Napoli', colour: '#12a0d7', league: 'Serie A', sponsor: 'MSC', kitMaker: 'EA7' },
  { name: 'Roma', colour: '#8e1f2f', league: 'Serie A', sponsor: 'Eurobet', kitMaker: 'Adidas' },
  { name: 'Torino', colour: '#8a1e03', league: 'Serie A', sponsor: 'Suzuki', kitMaker: 'Joma' },
  { name: 'Udinese', colour: '#f4f4f4', league: 'Serie A', kitMaker: 'Macron' },
  { name: 'Bayern', colour: '#dc052d', league: 'Bundesliga', sponsor: 'Telekom', kitMaker: 'Adidas' },
  { name: 'Dortmund', colour: '#fde100', league: 'Bundesliga', sponsor: 'Vodafone', kitMaker: 'Puma' },
  {
    name: 'Eintracht Frankfurt',
    colour: '#e1000f',
    league: 'Bundesliga',
    sponsor: 'Indeed',
    kitMaker: 'Adidas',
  },
  { name: 'Freiburg', colour: '#e2001a', league: 'Bundesliga', sponsor: 'Lexware', kitMaker: 'Nike' },
  { name: 'Gladbach', colour: '#f4f4f4', league: 'Bundesliga', sponsor: 'Reuter', kitMaker: 'Puma' },
  { name: 'Hoffenheim', colour: '#1961b5', league: 'Bundesliga', sponsor: 'SAP', kitMaker: 'Macron' },
  {
    name: 'Leverkusen',
    colour: '#e32221',
    league: 'Bundesliga',
    sponsor: 'BarmeniaGothaer',
    kitMaker: 'New Balance',
  },
  { name: 'RB Leipzig', colour: '#f4f4f4', league: 'Bundesliga', sponsor: 'Red Bull', kitMaker: 'Puma' },
  { name: 'Stuttgart', colour: '#f4f4f4', league: 'Bundesliga', sponsor: 'LBBW', kitMaker: 'Jako' },
  { name: 'Wolfsburg', colour: '#65b32e', league: 'Bundesliga', sponsor: 'Volkswagen', kitMaker: 'Nike' },
  { name: 'Lens', colour: '#d31f26', league: 'Ligue 1', sponsor: 'Auchan', kitMaker: 'Adidas' },
  { name: 'Lille', colour: '#e01e13', league: 'Ligue 1', sponsor: 'Boulanger', kitMaker: 'New Balance' },
  { name: 'Lyon', colour: '#f4f4f4', league: 'Ligue 1', sponsor: 'Fly Emirates', kitMaker: 'Adidas' },
  { name: 'Marseille', colour: '#f4f4f4', league: 'Ligue 1', sponsor: 'CMA CGM', kitMaker: 'Puma' },
  { name: 'Monaco', colour: '#e8112d', league: 'Ligue 1', sponsor: 'APM Monaco', kitMaker: 'Mizuno' },
  { name: 'Nice', colour: '#d6001c', league: 'Ligue 1', sponsor: 'Robinhood', kitMaker: 'Kappa' },
  { name: 'PSG', colour: '#004170', league: 'Ligue 1', sponsor: 'Qatar Airways', kitMaker: 'Nike' },
  { name: 'Rennes', colour: '#e13327', league: 'Ligue 1', sponsor: 'Samsic', kitMaker: 'Puma' },
] as const satisfies readonly Club[];

export const CLUB_LEAGUES = [...new Set(CLUBS.map((club) => club.league))];

export const clubByName = (name: string | null): Club | undefined =>
  name === null ? undefined : CLUBS.find((club) => club.name === name);
