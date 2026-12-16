import type { CupRound, CupTie } from '@hunch/types';

export type Cup = {
  readonly name: string;
  /** League name as fixtures spell it, so the logo and fixtures line up. */
  readonly league: string;
  /** API-Football id, when the live feed can say how far the cup has got. */
  readonly leagueId?: number;
  /** Sample progress, shown only when the live feed has none. */
  readonly rounds: readonly CupRound[];
};

/** A country (or the international game): its league, if any, and the cups under it. */
export type CompetitionGroup = {
  readonly id: string;
  readonly label: string;
  /** API-Football id of the league with a table, when the group has one. */
  readonly leagueId: number | null;
  readonly cups: readonly Cup[];
};

export const isPlayed = (tie: CupTie) => tie.score !== null;

/** Every tie played, or the round is marked complete (a league phase has no ties to list). */
export const isRoundDone = (round: CupRound): boolean =>
  round.complete ?? (round.ties.length > 0 && round.ties.every(isPlayed));

/** The round a cup has reached: the first with a tie still to play, else the last. */
export const currentRoundOf = (cup: Cup): CupRound | undefined =>
  cup.rounds.find((round) => round.ties.some((tie) => !isPlayed(tie))) ?? cup.rounds.at(-1);

/** The winner of a played tie. Level scores are settled by the note, which names the winner first. */
export const tieWinner = (tie: CupTie): string | null => {
  if (!tie.score) return null;
  const [home, away] = tie.score;
  if (home !== away) return home > away ? tie.home : tie.away;
  return tie.note?.startsWith(tie.away) ? tie.away : tie.home;
};

/** Where the cup stands: "Final played", "Quarter-finals", and so on. */
export const cupStageLabel = (cup: Cup): string => {
  const round = currentRoundOf(cup);
  if (!round) return 'Not started';
  return isRoundDone(round) && round === cup.rounds.at(-1) ? `${round.name} played` : round.name;
};

/** Teams still in the cup: winners of the latest played round, plus anyone yet to play in the current one. */
export const teamsStillIn = (cup: Cup): readonly string[] => {
  const current = currentRoundOf(cup);
  if (!current) return [];
  const pending = current.ties.filter((tie) => !isPlayed(tie)).flatMap((tie) => [tie.home, tie.away]);
  const winners = current.ties.map(tieWinner).filter((team): team is string => team !== null);
  return [...pending, ...winners];
};

const tie = (home: string, away: string, score: CupTie['score'], note?: string): CupTie => ({
  home,
  away,
  score,
  ...(note ? { note } : {}),
});

/** Seed progress. Real cup data arrives with the live feed. */
export const COMPETITION_GROUPS: readonly CompetitionGroup[] = [
  {
    id: 'england',
    label: 'England',
    leagueId: 39,
    cups: [
      {
        name: 'EFL Cup',
        league: 'EFL Cup',
        leagueId: 48,
        rounds: [
          {
            name: 'Round of 16',
            ties: [
              tie('Chelsea', 'Everton', [2, 0]),
              tie('Newcastle', 'Fulham', [1, 1], 'Newcastle 4-3 on pens'),
              tie('Arsenal', 'Brentford', [3, 1]),
              tie('Liverpool', 'Crystal Palace', [2, 1]),
            ],
          },
          {
            name: 'Quarter-finals',
            ties: [tie('Chelsea', 'Newcastle', null), tie('Arsenal', 'Liverpool', null)],
          },
          { name: 'Semi-finals', ties: [] },
          { name: 'Final', ties: [] },
        ],
      },
      {
        name: 'FA Cup',
        league: 'FA Cup',
        leagueId: 45,
        rounds: [
          {
            name: 'Third round',
            ties: [tie('Man City', 'Brighton', null), tie('Man United', 'Tottenham', null)],
          },
          { name: 'Fourth round', ties: [] },
          { name: 'Fifth round', ties: [] },
          { name: 'Quarter-finals', ties: [] },
          { name: 'Semi-finals', ties: [] },
          { name: 'Final', ties: [] },
        ],
      },
    ],
  },
  {
    id: 'spain',
    label: 'Spain',
    leagueId: 140,
    cups: [
      {
        name: 'Copa del Rey',
        league: 'Copa del Rey',
        leagueId: 143,
        rounds: [
          {
            name: 'Round of 32',
            ties: [
              tie('Real Madrid', 'Alavés', [3, 0]),
              tie('Sevilla', 'Villarreal', [1, 2]),
              tie('Barcelona', 'Getafe', null),
              tie('Atlético Madrid', 'Real Sociedad', null),
            ],
          },
          { name: 'Round of 16', ties: [] },
          { name: 'Quarter-finals', ties: [] },
          { name: 'Semi-finals', ties: [] },
          { name: 'Final', ties: [] },
        ],
      },
    ],
  },
  {
    id: 'italy',
    label: 'Italy',
    leagueId: 135,
    cups: [
      {
        name: 'Coppa Italia',
        league: 'Coppa Italia',
        leagueId: 137,
        rounds: [
          {
            name: 'Round of 16',
            ties: [
              tie('Inter', 'Torino', [2, 0]),
              tie('Napoli', 'Genoa', [1, 0]),
              tie('AC Milan', 'Lazio', null),
              tie('Roma', 'Atalanta', null),
            ],
          },
          { name: 'Quarter-finals', ties: [] },
          { name: 'Semi-finals', ties: [] },
          { name: 'Final', ties: [] },
        ],
      },
    ],
  },
  {
    id: 'europe',
    label: 'Europe',
    leagueId: null,
    cups: [
      {
        name: 'Champions League',
        league: 'Champions League',
        leagueId: 2,
        rounds: [
          { name: 'League phase', ties: [], complete: true },
          {
            name: 'Round of 16',
            ties: [tie('Arsenal', 'Inter', null), tie('Real Madrid', 'PSG', null)],
          },
          { name: 'Quarter-finals', ties: [] },
          { name: 'Semi-finals', ties: [] },
          { name: 'Final', ties: [] },
        ],
      },
    ],
  },
  { id: 'germany', label: 'Germany', leagueId: 78, cups: [] },
  { id: 'france', label: 'France', leagueId: 61, cups: [] },
  { id: 'netherlands', label: 'Netherlands', leagueId: 88, cups: [] },
  { id: 'portugal', label: 'Portugal', leagueId: 94, cups: [] },
  {
    id: 'international',
    label: 'International',
    leagueId: null,
    cups: [
      {
        name: 'International break',
        league: 'International',
        rounds: [
          {
            name: 'Friendlies',
            ties: [tie('England', 'Brazil', null), tie('Spain', 'Germany', null)],
          },
        ],
      },
      {
        name: 'FIFA Intercontinental Cup',
        league: 'FIFA Intercontinental Cup',
        leagueId: 1168,
        rounds: [
          { name: 'Derby of the Americas', ties: [tie('Pyramids', 'Flamengo', [0, 1])] },
          { name: 'Final', ties: [tie('Real Madrid', 'Flamengo', null)] },
        ],
      },
    ],
  },
];
