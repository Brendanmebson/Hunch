import { SQUAD_SLOTS } from '@hunch/markets';
import type { Fixture, FixtureStatus, Outcome, Squads } from '@hunch/types';
import { pickSeedSquadSlots, SEED_SQUADS } from './squads';

/** West Africa Time, the prototype's kick-off clock. */
export const SEED_TIME_ZONE = 'Africa/Lagos';
const WAT_OFFSET = '+01:00';

type SeedFixtureRow = {
  readonly id: string;
  readonly league: string;
  /** Kick-off, HH:MM WAT. */
  readonly kickoff: string;
  readonly home: readonly [name: string, colour: string];
  readonly away: readonly [name: string, colour: string];
  readonly homeRate: number;
  readonly awayRate: number;
  readonly status?: FixtureStatus;
  readonly isCup?: boolean;
};

/** The prototype's sample matchday, in its order. */
const SEED_FIXTURE_ROWS: readonly SeedFixtureRow[] = [
  {
    id: 'che-avl',
    league: 'Premier League',
    kickoff: '13:00',
    home: ['Chelsea', '#034694'],
    away: ['Aston Villa', '#670e36'],
    homeRate: 1.7,
    awayRate: 1.2,
    status: { kind: 'finished', score: [2, 1], halfTime: [1, 0] },
  },
  {
    id: 'get-sev',
    league: 'La Liga',
    kickoff: '14:00',
    home: ['Getafe', '#005999'],
    away: ['Sevilla', '#d8001e'],
    homeRate: 1.0,
    awayRate: 1.0,
    status: { kind: 'finished', score: [0, 0], halfTime: [0, 0] },
  },
  {
    id: 'ars-new',
    league: 'Premier League',
    kickoff: '15:00',
    home: ['Arsenal', '#ef0107'],
    away: ['Newcastle', '#241f20'],
    homeRate: 1.9,
    awayRate: 1.0,
    status: { kind: 'live', minute: 52, score: [1, 0] },
  },
  {
    id: 'bri-ful',
    league: 'Premier League',
    kickoff: '15:00',
    home: ['Brighton', '#0057b8'],
    away: ['Fulham', '#222222'],
    homeRate: 1.5,
    awayRate: 1.2,
  },
  {
    id: 'tor-laz',
    league: 'Serie A',
    kickoff: '15:00',
    home: ['Torino', '#8a1e03'],
    away: ['Lazio', '#5fb8e0'],
    homeRate: 1.1,
    awayRate: 1.3,
  },
  {
    id: 'fre-wol',
    league: 'Bundesliga',
    kickoff: '15:30',
    home: ['Freiburg', '#e2001a'],
    away: ['Wolfsburg', '#4f9a24'],
    homeRate: 1.5,
    awayRate: 1.2,
  },
  {
    id: 'pil-kwa',
    league: 'Federation Cup',
    kickoff: '16:00',
    home: ['Kano Pillars', '#1b5fa8'],
    away: ['Kwara United', '#0f7a3c'],
    homeRate: 1.3,
    awayRate: 1.0,
    isCup: true,
  },
  {
    id: 'rso-vil',
    league: 'La Liga',
    kickoff: '16:15',
    home: ['Real Sociedad', '#0067b1'],
    away: ['Villarreal', '#e8c400'],
    homeRate: 1.3,
    awayRate: 1.3,
  },
  {
    id: 'liv-mci',
    league: 'Premier League',
    kickoff: '17:30',
    home: ['Liverpool', '#c8102e'],
    away: ['Man City', '#6cabdd'],
    homeRate: 1.8,
    awayRate: 1.6,
  },
  {
    id: 'bvb-rbl',
    league: 'Bundesliga',
    kickoff: '17:30',
    home: ['Dortmund', '#f2d200'],
    away: ['RB Leipzig', '#dd0741'],
    homeRate: 1.9,
    awayRate: 1.6,
  },
  {
    id: 'ata-rom',
    league: 'Serie A',
    kickoff: '18:00',
    home: ['Atalanta', '#1e71b8'],
    away: ['Roma', '#8e1f2f'],
    homeRate: 1.6,
    awayRate: 1.1,
  },
  {
    id: 'int-nap',
    league: 'Serie A',
    kickoff: '20:45',
    home: ['Inter', '#0068a8'],
    away: ['Napoli', '#12a0d7'],
    homeRate: 1.5,
    awayRate: 1.1,
  },
  {
    id: 'psg-lyo',
    league: 'Ligue 1',
    kickoff: '20:45',
    home: ['PSG', '#004170'],
    away: ['Lyon', '#c8102e'],
    homeRate: 2.3,
    awayRate: 0.9,
  },
  {
    id: 'rma-ath',
    league: 'La Liga',
    kickoff: '21:00',
    home: ['Real Madrid', '#e0e0e0'],
    away: ['Athletic Club', '#ee2523'],
    homeRate: 2.1,
    awayRate: 0.9,
  },
  {
    id: 'efl-cup-che-new',
    league: 'EFL Cup',
    kickoff: '19:45',
    home: ['Chelsea', '#034694'],
    away: ['Newcastle', '#241f20'],
    homeRate: 1.6,
    awayRate: 1.2,
    isCup: true,
  },
  {
    id: 'efl-cup-ars-liv',
    league: 'EFL Cup',
    kickoff: '20:00',
    home: ['Arsenal', '#ef0107'],
    away: ['Liverpool', '#c8102e'],
    homeRate: 1.5,
    awayRate: 1.5,
    isCup: true,
  },
  {
    id: 'fa-cup-mci-bri',
    league: 'FA Cup',
    kickoff: '17:00',
    home: ['Man City', '#6cabdd'],
    away: ['Brighton', '#0057b8'],
    homeRate: 2.1,
    awayRate: 1.0,
    isCup: true,
  },
  {
    id: 'copa-bar-get',
    league: 'Copa del Rey',
    kickoff: '19:00',
    home: ['Barcelona', '#a50044'],
    away: ['Getafe', '#005999'],
    homeRate: 2.2,
    awayRate: 0.8,
    isCup: true,
  },
  {
    id: 'copa-atm-rso',
    league: 'Copa del Rey',
    kickoff: '21:30',
    home: ['Atlético Madrid', '#cb3524'],
    away: ['Real Sociedad', '#0067b1'],
    homeRate: 1.6,
    awayRate: 1.1,
    isCup: true,
  },
  {
    id: 'coppa-mil-laz',
    league: 'Coppa Italia',
    kickoff: '20:00',
    home: ['AC Milan', '#fb090b'],
    away: ['Lazio', '#5fb8e0'],
    homeRate: 1.6,
    awayRate: 1.1,
    isCup: true,
  },
  {
    id: 'intl-eng-bra',
    league: 'International',
    kickoff: '19:00',
    home: ['England', '#ffffff'],
    away: ['Brazil', '#f9dd16'],
    homeRate: 1.4,
    awayRate: 1.4,
    isCup: true,
  },
  {
    id: 'intl-esp-ger',
    league: 'International',
    kickoff: '21:45',
    home: ['Spain', '#c60b1e'],
    away: ['Germany', '#111111'],
    homeRate: 1.5,
    awayRate: 1.4,
    isCup: true,
  },
  {
    id: 'fic-rma-flu',
    league: 'FIFA Intercontinental Cup',
    kickoff: '18:00',
    home: ['Real Madrid', '#e0e0e0'],
    away: ['Flamengo', '#c3281e'],
    homeRate: 2.0,
    awayRate: 1.1,
    isCup: true,
  },
];

/** The calendar date (YYYY-MM-DD) in Lagos for an instant. */
export const lagosDate = (instant: Date): string =>
  new Intl.DateTimeFormat('en-CA', {
    timeZone: SEED_TIME_ZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(instant);

/** The sample matchday, placed on the given day so the demo always reads as "today". */
/**
 * Real player names for both sides, when both clubs have a squad in the seed data.
 * Like the live feed, a fixture gets squads only when both sides have them.
 */
const seedSquadsFor = (homeName: string, awayName: string): Squads | undefined => {
  const home = pickSeedSquadSlots(SEED_SQUADS[homeName], SQUAD_SLOTS);
  const away = pickSeedSquadSlots(SEED_SQUADS[awayName], SQUAD_SLOTS);
  return home && away ? { home, away } : undefined;
};

export const seedFixtures = (matchday: Date): Fixture[] => {
  const date = lagosDate(matchday);
  return SEED_FIXTURE_ROWS.map((row) => {
    const squads = seedSquadsFor(row.home[0], row.away[0]);
    return {
      id: row.id,
      league: row.league,
      kickoffAt: `${date}T${row.kickoff}:00${WAT_OFFSET}`,
      home: { name: row.home[0], colour: row.home[1] },
      away: { name: row.away[0], colour: row.away[1] },
      homeRate: row.homeRate,
      awayRate: row.awayRate,
      isCup: row.isCup ?? false,
      status: row.status ?? { kind: 'scheduled' },
      ...(squads ? { squads } : {}),
    };
  });
};

/** Full-time records for the finished sample matches. Player keys are side + squad slot. */
export const SEED_OUTCOMES: Readonly<Record<string, Outcome>> = {
  'che-avl': {
    h1: 1,
    a1: 0,
    h2: 1,
    a2: 1,
    goals: [
      { side: 'H', minute: 23, scorer: 'H0', assist: 'H1' },
      { side: 'A', minute: 58, scorer: 'A0', assist: 'A2' },
      { side: 'H', minute: 77, scorer: 'H2', assist: 'H0' },
    ],
    corners: { home: 6, away: 4, first: 'H', raceToFive: 'H' },
    cards: { yellow: 4, red: 0 },
    booked: ['H4', 'A5', 'A4', 'H5'],
    penalty: false,
    shotsOnTarget: { H0: 3, H2: 2, H1: 1, A0: 2, A3: 1 },
  },
  'get-sev': {
    h1: 0,
    a1: 0,
    h2: 0,
    a2: 0,
    goals: [],
    corners: { home: 3, away: 5, first: 'A', raceToFive: 'A' },
    cards: { yellow: 5, red: 1 },
    booked: ['H5', 'H4', 'A4', 'A5', 'H1'],
    penalty: true,
    shotsOnTarget: { H0: 1, A0: 1, A1: 1 },
  },
};
