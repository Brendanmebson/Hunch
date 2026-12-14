import type { ApiStanding } from './api-types';

/**
 * A finished season, worked out from the provider's table and scorers, in the
 * names the app's season predictions use.
 */

export type ScorerRecord = { readonly name: string; readonly goals: number };

/** Providers' spellings that differ from the app's. */
const CLUB_ALIASES: Readonly<Record<string, string>> = {
  // football-data.org
  'Brighton Hove': 'Brighton',
  Nottingham: 'Nottingham Forest',
  Barça: 'Barcelona',
  Atleti: 'Atlético Madrid',
  Athletic: 'Athletic Club',
  Santander: 'Racing Santander',
  Celta: 'Celta Vigo',
  'Sevilla FC': 'Sevilla',
  Milan: 'AC Milan',
  'Como 1907': 'Como',
  'Venezia FC': 'Venezia',
  Frankfurt: 'Eintracht Frankfurt',
  Bremen: 'Werder Bremen',
  '1. FC Köln': 'Köln',
  HSV: 'Hamburg',
  'SC Paderborn': 'Paderborn',
  "M'gladbach": 'Gladbach',
  'Olympique Lyon': 'Lyon',
  'Stade Rennais': 'Rennes',
  'RC Lens': 'Lens',
  'Angers SCO': 'Angers',
  // API-Football
  'Manchester City': 'Man City',
  'Manchester United': 'Man United',
  'Atletico Madrid': 'Atlético Madrid',
  Alaves: 'Alavés',
  Malaga: 'Málaga',
  'Bayern München': 'Bayern',
  'Borussia Dortmund': 'Dortmund',
  'Bayer Leverkusen': 'Leverkusen',
  'Borussia Mönchengladbach': 'Gladbach',
  'VfB Stuttgart': 'Stuttgart',
  'SC Freiburg': 'Freiburg',
  'Paris Saint Germain': 'PSG',
};

const TOP_FOUR = 4;

const plain = (name: string): string => name.normalize('NFKD').replace(/\p{M}/gu, '').toLowerCase().trim();

/** The app's spelling of a scorer, so picks match. Someone nobody could pick keeps the provider's. */
const asContender = (name: string, contenders: readonly string[]): string =>
  contenders.find((contender) => plain(contender) === plain(name)) ?? name;

export type SeasonResult = {
  readonly winner: string;
  readonly topFour: readonly string[];
  readonly relegated: readonly string[];
  /** Every joint top scorer. Empty if the provider sent no scorers. */
  readonly goldenBoot: readonly string[];
};

export type SeasonResultOutcome =
  | { readonly status: 'unfinished' }
  /** Nothing is settled on a guess: these need adding to CLUB_ALIASES. */
  | { readonly status: 'unknown_club'; readonly clubs: readonly string[] }
  | { readonly status: 'finished'; readonly result: SeasonResult };

type SeasonResultInput = {
  readonly clubs: readonly string[];
  readonly relegationPlaces: number;
  readonly standings: readonly ApiStanding[];
  readonly scorers: readonly ScorerRecord[];
  readonly contenders: readonly string[];
};

export const seasonResultFrom = ({
  clubs,
  relegationPlaces,
  standings,
  scorers,
  contenders,
}: SeasonResultInput): SeasonResultOutcome => {
  // Home and away against every other club.
  const matches = 2 * (clubs.length - 1);
  if (standings.length !== clubs.length || standings.some((row) => row.all.played < matches))
    return { status: 'unfinished' };

  const table = [...standings]
    .sort((a, b) => a.rank - b.rank)
    .map(({ team }) => CLUB_ALIASES[team.name] ?? team.name);
  const unknown = table.filter((club) => !clubs.includes(club));
  const [winner] = table;
  if (unknown.length || !winner) return { status: 'unknown_club', clubs: unknown };

  const most = Math.max(0, ...scorers.map((scorer) => scorer.goals));
  return {
    status: 'finished',
    result: {
      winner,
      topFour: table.slice(0, TOP_FOUR),
      relegated: table.slice(-relegationPlaces),
      goldenBoot: scorers
        .filter((scorer) => most > 0 && scorer.goals === most)
        .map((scorer) => asContender(scorer.name, contenders)),
    },
  };
};
