import type {
  GroupBallonDorCall,
  GroupSeasonCall,
  LeagueContenders,
  SeasonLeague,
  SeasonPicks,
  SeasonPlayer,
} from '@hunch/types';
import { BALLON_DOR_CONTENDERS, SEASON_CONTENDERS } from './season-players';

/**
 * The 2026/27 line-ups, as the standings feed had them in December 2026. Predictions close at 12am on 4 January, Lagos time. From next season,
 * set this to the day the season starts.
 */
export const SEASON_CLOSES_AT = '2027-01-04T00:00:00+01:00';

const NO_CONTENDERS: LeagueContenders = { goldenBoot: [], topAssist: [], goldenGlove: [] };

/** Who can be picked for a league's awards. Empty for a league nobody has drawn up a list for. */
export const contendersIn = (league: string): LeagueContenders => SEASON_CONTENDERS[league] ?? NO_CONTENDERS;

const league = (name: string, relegationPlaces: number, clubs: readonly string[]): SeasonLeague => ({
  league: name,
  clubs: [...clubs].sort((a, b) => a.localeCompare(b)),
  relegationPlaces,
  closesAt: SEASON_CLOSES_AT,
  contenders: contendersIn(name),
});

export const SEED_SEASON_LEAGUES: readonly SeasonLeague[] = [
  league('Premier League', 3, [
    'Arsenal',
    'Aston Villa',
    'Bournemouth',
    'Brentford',
    'Brighton',
    'Chelsea',
    'Coventry City',
    'Crystal Palace',
    'Everton',
    'Fulham',
    'Hull City',
    'Ipswich Town',
    'Leeds United',
    'Liverpool',
    'Man City',
    'Man United',
    'Newcastle',
    'Nottingham Forest',
    'Sunderland',
    'Tottenham',
  ]),
  league('La Liga', 3, [
    'Alavés',
    'Athletic Club',
    'Atlético Madrid',
    'Barcelona',
    'Celta Vigo',
    'Deportivo',
    'Elche',
    'Espanyol',
    'Getafe',
    'Levante',
    'Málaga',
    'Osasuna',
    'Racing Santander',
    'Rayo Vallecano',
    'Real Betis',
    'Real Madrid',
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
    'Fiorentina',
    'Frosinone',
    'Genoa',
    'Inter',
    'Juventus',
    'Lazio',
    'Lecce',
    'Monza',
    'Napoli',
    'Parma',
    'Roma',
    'Sassuolo',
    'Torino',
    'Udinese',
    'Venezia',
  ]),
  league('Bundesliga', 2, [
    'Augsburg',
    'Bayern',
    'Dortmund',
    'Eintracht Frankfurt',
    'Elversberg',
    'Freiburg',
    'Gladbach',
    'Hamburg',
    'Hoffenheim',
    'Köln',
    'Leverkusen',
    'Mainz',
    'Paderborn',
    'RB Leipzig',
    'Schalke',
    'Stuttgart',
    'Union Berlin',
    'Werder Bremen',
  ]),
  league('Ligue 1', 2, [
    'Angers',
    'Auxerre',
    'Brest',
    'Le Havre',
    'Le Mans',
    'Lens',
    'Lille',
    'Lorient',
    'Lyon',
    'Marseille',
    'Monaco',
    'Nice',
    'Paris FC',
    'PSG',
    'Rennes',
    'Strasbourg',
    'Toulouse',
    'Troyes',
  ]),
];

export const EMPTY_SEASON_PICKS: SeasonPicks = {
  winner: null,
  goldenBoot: null,
  topAssist: null,
  goldenGlove: null,
  topFour: [],
  relegated: [],
};

export const TOP_FOUR_SIZE = 4;

export const SEASON_AWARDS = ['goldenBoot', 'topAssist', 'goldenGlove'] as const;
export type SeasonAward = (typeof SEASON_AWARDS)[number];

export type SeasonPicksProblem =
  | 'unknown_club'
  | 'unknown_player'
  | 'duplicate_club'
  | 'too_many_top_four'
  | 'too_many_relegated'
  | 'club_in_top_four_and_relegated'
  | 'winner_relegated';

const isNamed = (players: readonly SeasonPlayer[], name: string | null): boolean =>
  name === null || players.some((player) => player.name === name);

/** Checks a season slip against the league: real clubs and contenders, the right number of places, no club both up and down. */
export const seasonPicksProblem = (league: SeasonLeague, picks: SeasonPicks): SeasonPicksProblem | null => {
  const named = [picks.winner, ...picks.topFour, ...picks.relegated].filter(
    (club): club is string => club !== null,
  );
  if (named.some((club) => !league.clubs.includes(club))) return 'unknown_club';
  if (SEASON_AWARDS.some((award) => !isNamed(league.contenders[award], picks[award])))
    return 'unknown_player';
  const hasDuplicates = (clubs: readonly string[]) => new Set(clubs).size !== clubs.length;
  if (hasDuplicates(picks.topFour) || hasDuplicates(picks.relegated)) return 'duplicate_club';
  if (picks.topFour.length > TOP_FOUR_SIZE) return 'too_many_top_four';
  if (picks.relegated.length > league.relegationPlaces) return 'too_many_relegated';
  if (picks.topFour.some((club) => picks.relegated.includes(club))) return 'club_in_top_four_and_relegated';
  if (picks.winner && picks.relegated.includes(picks.winner)) return 'winner_relegated';
  return null;
};

/** Drops anything saved that's no longer on offer, such as a club that has since gone down. */
export const currentSeasonPicks = (league: SeasonLeague, picks: SeasonPicks): SeasonPicks => {
  const club = (name: string) => league.clubs.includes(name);
  const player = (award: SeasonAward) =>
    isNamed(league.contenders[award], picks[award]) ? picks[award] : null;
  return {
    winner: picks.winner && club(picks.winner) ? picks.winner : null,
    goldenBoot: player('goldenBoot'),
    topAssist: player('topAssist'),
    goldenGlove: player('goldenGlove'),
    topFour: picks.topFour.filter(club),
    relegated: picks.relegated.filter(club),
  };
};

/** Checks a Ballon d'Or pick is one of the names on offer. Null takes the pick back. */
export const isBallonDorContender = (name: string | null): boolean => isNamed(BALLON_DOR_CONTENDERS, name);

/** The clubs the demo's made-up players fancy, strongest first. */
const FANCIED: Readonly<Record<string, readonly string[]>> = {
  'Premier League': ['Arsenal', 'Liverpool', 'Man City', 'Chelsea', 'Tottenham', 'Man United'],
  'La Liga': ['Real Madrid', 'Barcelona', 'Atlético Madrid', 'Athletic Club', 'Villarreal', 'Real Betis'],
  'Serie A': ['Inter', 'Napoli', 'Juventus', 'AC Milan', 'Atalanta', 'Roma'],
  Bundesliga: ['Bayern', 'Dortmund', 'Leverkusen', 'RB Leipzig', 'Eintracht Frankfurt', 'Stuttgart'],
  'Ligue 1': ['PSG', 'Marseille', 'Monaco', 'Lyon', 'Lille', 'Nice'],
};

/** Squaring pushes the draw towards the front of the list, where the favourites are. */
const draw = <T>(from: readonly T[], random: () => number): T | undefined =>
  from[Math.floor(random() ** 2 * from.length)];

/** A made-up player's season picks. Favourites come up more often. */
export const simulateSeasonPicks = (league: SeasonLeague, random: () => number): SeasonPicks => {
  const fancied = FANCIED[league.league] ?? league.clubs;
  const topFour = new Set<string>();
  while (topFour.size < Math.min(TOP_FOUR_SIZE, fancied.length)) {
    topFour.add(draw(fancied, random) ?? '');
  }
  const player = (award: SeasonAward) => draw(league.contenders[award], random)?.name ?? null;
  return {
    winner: draw(fancied, random) ?? null,
    goldenBoot: player('goldenBoot'),
    topAssist: player('topAssist'),
    goldenGlove: player('goldenGlove'),
    topFour: [...topFour],
    relegated: [],
  };
};

export const simulateBallonDorPick = (random: () => number): string =>
  draw(BALLON_DOR_CONTENDERS, random)?.name ?? '';

/** Names from most backed to least; ties go alphabetically, so the order never jumps about. */
const byVotes = (names: readonly (string | null)[]): readonly (readonly [string, number])[] => {
  const votes = new Map<string, number>();
  for (const name of names) if (name !== null) votes.set(name, (votes.get(name) ?? 0) + 1);
  return [...votes].sort(([a, first], [b, second]) => second - first || a.localeCompare(b));
};

/** The most backed name and its share of everyone who named one, in percent. */
const favourite = (names: readonly (string | null)[]) => {
  const ranked = byVotes(names);
  const [top] = ranked;
  if (!top) return null;
  const named = ranked.reduce((total, [, votes]) => total + votes, 0);
  return { name: top[0], share: Math.round((top[1] / named) * 100) };
};

/** What a group called in one league, from each member's picks. */
export const summariseSeasonCalls = (league: string, picks: readonly SeasonPicks[]): GroupSeasonCall => {
  const winner = favourite(picks.map((pick) => pick.winner));
  const award = (key: SeasonAward) => favourite(picks.map((pick) => pick[key]))?.name ?? null;
  return {
    league,
    players: picks.length,
    winner: winner?.name ?? null,
    winnerShare: winner?.share ?? 0,
    goldenBoot: award('goldenBoot'),
    topAssist: award('topAssist'),
    goldenGlove: award('goldenGlove'),
    topFour: byVotes(picks.flatMap((pick) => pick.topFour))
      .slice(0, TOP_FOUR_SIZE)
      .map(([club]) => club),
  };
};

export const summariseBallonDorCalls = (picks: readonly string[]): GroupBallonDorCall | null => {
  const top = favourite(picks);
  return top ? { players: picks.length, player: top.name, share: top.share } : null;
};
