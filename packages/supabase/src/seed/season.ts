import type { SeasonLeague, SeasonPicks } from '@hunch/types';

/**
 * Sample season line-ups (2025/26). The live version takes clubs from the
 * standings feed. Picks close at the end of the January window.
 */
const SEASON_CLOSES_AT = '2027-01-31T23:59:00+01:00';

const league = (name: string, relegationPlaces: number, clubs: readonly string[]): SeasonLeague => ({
  league: name,
  clubs: [...clubs].sort((a, b) => a.localeCompare(b)),
  relegationPlaces,
  closesAt: SEASON_CLOSES_AT,
});

export const SEED_SEASON_LEAGUES: readonly SeasonLeague[] = [
  league('Premier League', 3, [
    'Arsenal',
    'Aston Villa',
    'Bournemouth',
    'Brentford',
    'Brighton',
    'Burnley',
    'Chelsea',
    'Crystal Palace',
    'Everton',
    'Fulham',
    'Leeds United',
    'Liverpool',
    'Man City',
    'Man United',
    'Newcastle',
    'Nottingham Forest',
    'Sunderland',
    'Tottenham',
    'West Ham',
    'Wolves',
  ]),
  league('La Liga', 3, [
    'Alavés',
    'Athletic Club',
    'Atlético Madrid',
    'Barcelona',
    'Celta Vigo',
    'Elche',
    'Espanyol',
    'Getafe',
    'Girona',
    'Levante',
    'Mallorca',
    'Osasuna',
    'Rayo Vallecano',
    'Real Betis',
    'Real Madrid',
    'Real Oviedo',
    'Real Sociedad',
    'Sevilla',
    'Valencia',
    'Villarreal',
  ]),
  league('Serie A', 3, [
    'AC Milan',
    'Atalanta',
    'Bologna',
    'Cagliari',
    'Como',
    'Cremonese',
    'Fiorentina',
    'Genoa',
    'Inter',
    'Juventus',
    'Lazio',
    'Lecce',
    'Napoli',
    'Parma',
    'Pisa',
    'Roma',
    'Sassuolo',
    'Torino',
    'Udinese',
    'Verona',
  ]),
  league('Bundesliga', 2, [
    'Augsburg',
    'Bayern',
    'Dortmund',
    'Eintracht Frankfurt',
    'Freiburg',
    'Gladbach',
    'Hamburg',
    'Heidenheim',
    'Hoffenheim',
    'Köln',
    'Leverkusen',
    'Mainz',
    'RB Leipzig',
    'St. Pauli',
    'Stuttgart',
    'Union Berlin',
    'Werder Bremen',
    'Wolfsburg',
  ]),
  league('Ligue 1', 2, [
    'Angers',
    'Auxerre',
    'Brest',
    'Le Havre',
    'Lens',
    'Lille',
    'Lorient',
    'Lyon',
    'Marseille',
    'Metz',
    'Monaco',
    'Nantes',
    'Nice',
    'Paris FC',
    'PSG',
    'Rennes',
    'Strasbourg',
    'Toulouse',
  ]),
  league('NPFL', 4, [
    'Abia Warriors',
    'Barau FC',
    'Bayelsa United',
    'Bendel Insurance',
    'El-Kanemi Warriors',
    'Enyimba',
    'Ikorodu City',
    'Kano Pillars',
    'Katsina United',
    'Kun Khalifa',
    'Kwara United',
    'Nasarawa United',
    'Niger Tornadoes',
    'Plateau United',
    'Rangers Int.',
    'Remo Stars',
    'Rivers United',
    'Shooting Stars',
    'Warri Wolves',
    'Wikki Tourists',
  ]),
];

export const EMPTY_SEASON_PICKS: SeasonPicks = {
  winner: null,
  goldenBootClub: null,
  topFour: [],
  relegated: [],
};

export const TOP_FOUR_SIZE = 4;

export type SeasonPicksProblem =
  | 'unknown_club'
  | 'duplicate_club'
  | 'too_many_top_four'
  | 'too_many_relegated'
  | 'club_in_top_four_and_relegated'
  | 'winner_relegated';

/** Checks a season slip against the league: real clubs, the right number of places, no club both up and down. */
export const seasonPicksProblem = (league: SeasonLeague, picks: SeasonPicks): SeasonPicksProblem | null => {
  const named = [picks.winner, picks.goldenBootClub, ...picks.topFour, ...picks.relegated].filter(
    (club): club is string => club !== null,
  );
  if (named.some((club) => !league.clubs.includes(club))) return 'unknown_club';
  const hasDuplicates = (clubs: readonly string[]) => new Set(clubs).size !== clubs.length;
  if (hasDuplicates(picks.topFour) || hasDuplicates(picks.relegated)) return 'duplicate_club';
  if (picks.topFour.length > TOP_FOUR_SIZE) return 'too_many_top_four';
  if (picks.relegated.length > league.relegationPlaces) return 'too_many_relegated';
  if (picks.topFour.some((club) => picks.relegated.includes(club))) return 'club_in_top_four_and_relegated';
  if (picks.winner && picks.relegated.includes(picks.winner)) return 'winner_relegated';
  return null;
};
