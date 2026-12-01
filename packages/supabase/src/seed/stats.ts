import { hashString, poisson, seededRandom } from '@hunch/markets';
import type {
  DeepStats,
  Fixture,
  FixtureStats,
  FormMatch,
  HeadToHeadMeeting,
  StandingRow,
} from '@hunch/types';

/**
 * Sample stats, generated the way the prototype did so the numbers match it.
 * The live version reads form, head to head and tables from the fixtures feed.
 */

const LEAGUE_SIZES: Readonly<Record<string, number>> = {
  'Premier League': 20,
  'La Liga': 20,
  'Serie A': 20,
  Bundesliga: 18,
  'Ligue 1': 18,
  NPFL: 20,
};
const FORM_DATES = ['22 Nov', '8 Nov', '1 Nov', '25 Oct', '18 Oct'];
const MEETING_DATES = ['Apr 2026', 'Dec 2025', 'Mar 2025', 'Oct 2024', 'Feb 2024'];
const NPFL_FILLERS = ['Plateau Utd', 'Akwa Utd', 'Heartland', 'Lobi Stars', 'Bayelsa Utd'];
const MATCHES_PLAYED = 13;
const AWAY_STRENGTH_BOOST = 1.25;

/** A club's attacking strength: its best expected-goals rate on the matchday. */
const strengthOf = (club: string, fixtures: readonly Fixture[]): number =>
  fixtures.reduce((strength, fixture) => {
    if (fixture.home.name === club) return Math.max(strength, fixture.homeRate);
    if (fixture.away.name === club) return Math.max(strength, fixture.awayRate * AWAY_STRENGTH_BOOST);
    return strength;
  }, 1);

/** Clubs playing in a league on the matchday, minus some. */
const clubsInLeague = (
  league: string,
  excluded: readonly string[],
  fixtures: readonly Fixture[],
): string[] => {
  const clubs = new Set<string>();
  for (const fixture of fixtures.filter((candidate) => candidate.league === league)) {
    clubs.add(fixture.home.name);
    clubs.add(fixture.away.name);
  }
  for (const club of excluded) clubs.delete(club);
  return [...clubs];
};

const resultOf = (goalsFor: number, goalsAgainst: number): FormMatch['result'] =>
  goalsFor > goalsAgainst ? 'W' : goalsFor < goalsAgainst ? 'L' : 'D';

const lastFive = (fixture: Fixture, club: string, fixtures: readonly Fixture[]): FormMatch[] => {
  const random = seededRandom(hashString(`form${club}`));
  const pool = clubsInLeague(
    fixture.isCup ? 'NPFL' : fixture.league,
    [fixture.home.name, fixture.away.name],
    fixtures,
  );
  return FORM_DATES.map((date, index) => {
    const opponent = pool.length ? (pool[index % pool.length] ?? '') : (NPFL_FILLERS[index] ?? '');
    const isHome = random() < 0.5;
    const goalsFor = poisson(strengthOf(club, fixtures) * (isHome ? 1.1 : 0.9), random);
    const goalsAgainst = poisson(strengthOf(opponent, fixtures) * (isHome ? 0.8 : 1), random);
    return { date, opponent, isHome, goalsFor, goalsAgainst, result: resultOf(goalsFor, goalsAgainst) };
  });
};

const headToHead = (fixture: Fixture, fixtures: readonly Fixture[]): HeadToHeadMeeting[] => {
  const random = seededRandom(hashString(`h2h${fixture.home.name}${fixture.away.name}`));
  return MEETING_DATES.map((date, index) => {
    const home = index % 2 === 0 ? fixture.home.name : fixture.away.name;
    const away = index % 2 === 0 ? fixture.away.name : fixture.home.name;
    return {
      date,
      home,
      away,
      homeGoals: poisson(strengthOf(home, fixtures) * 1.05, random),
      awayGoals: poisson(strengthOf(away, fixtures) * 0.9, random),
    };
  });
};

const leagueTable = (fixture: Fixture, fixtures: readonly Fixture[]): FixtureStats['table'] => {
  const leagueSize = LEAGUE_SIZES[fixture.league];
  if (fixture.isCup || leagueSize === undefined) return null;
  const clubs = clubsInLeague(fixture.league, [], fixtures)
    .map((club) => ({ club, strength: strengthOf(club, fixtures) }))
    .sort((a, b) => b.strength - a.strength);
  const rows = clubs.map(({ club, strength }, index): StandingRow => {
    const position =
      clubs.length > 1 ? Math.round(1 + ((index * (leagueSize - 1)) / (clubs.length - 1)) * 0.85) : 1;
    const random = seededRandom(hashString(`tbl${club}`));
    const points = Math.max(4, Math.round(31 - (position - 1) * 1.45 + random() * 3));
    const won = Math.floor(points / 3) - Math.floor(random() * 2);
    const drawn = points - won * 3;
    const lost = Math.max(0, MATCHES_PLAYED - won - drawn);
    const goalDifference = Math.round((strength - 1.2) * 12 + random() * 4 - 2);
    return { position, club, played: MATCHES_PLAYED, won, drawn, lost, goalDifference, points };
  });
  return { rows, leagueSize };
};

export const seedFixtureStats = (fixture: Fixture, fixtures: readonly Fixture[]): FixtureStats => ({
  homeForm: lastFive(fixture, fixture.home.name, fixtures),
  awayForm: lastFive(fixture, fixture.away.name, fixtures),
  headToHead: headToHead(fixture, fixtures),
  table: leagueTable(fixture, fixtures),
});

const oneDecimal = (value: number): number => Math.round(value * 10) / 10;

export const seedDeepStats = (fixture: Fixture, groupId: string): DeepStats => {
  const random = seededRandom(hashString(`deep${fixture.id}${groupId}`));
  const outOfTen = () => Math.floor(random() * 4) + 5;
  const around = (base: number) => oneDecimal(base + random() * 2);
  return {
    cornersPerGame: [around(4.5), around(3.8)],
    cardsPerGame: [around(1.6), around(1.9)],
    averageFirstGoalMinute: [20 + Math.floor(random() * 25), 28 + Math.floor(random() * 25)],
    groupCallsRight: outOfTen(),
    yourHitRate: 45 + Math.floor(random() * 30),
    over25InLast10: [outOfTen(), outOfTen()],
  };
};
