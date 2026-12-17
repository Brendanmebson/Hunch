import { ageOf, CLUBS, leagueOf, PLAYERS, type Footballer } from './players';
import { dailyPick } from './daily';

export const MAX_GUESSES = 8;
/** An age or squad number this close to the answer is "nearly". */
export const CLOSE_BY = 2;

export type Match = 'exact' | 'close' | 'miss';
export type Numeric = { readonly match: Match; readonly arrow: 'up' | 'down' | null; readonly value: number };

export type GuessResult = {
  readonly player: Footballer;
  readonly country: Match;
  readonly league: Match;
  readonly club: Match;
  readonly position: Match;
  readonly age: Numeric;
  readonly number: Numeric;
  readonly isCorrect: boolean;
};

const numeric = (guess: number, answer: number): Numeric => {
  const gap = Math.abs(guess - answer);
  return {
    value: guess,
    match: gap === 0 ? 'exact' : gap <= CLOSE_BY ? 'close' : 'miss',
    // The arrow points to where the answer is.
    arrow: guess === answer ? null : answer > guess ? 'up' : 'down',
  };
};

const same = (a: unknown, b: unknown): Match => (a === b ? 'exact' : 'miss');

/** How a guess lines up with the mystery player, one cell per attribute. */
export const compareGuess = (guess: Footballer, answer: Footballer, year: number): GuessResult => ({
  player: guess,
  country: same(guess.country, answer.country),
  league: same(leagueOf(guess), leagueOf(answer)),
  club: same(guess.club, answer.club),
  position: same(guess.position, answer.position),
  age: numeric(ageOf(guess, year), ageOf(answer, year)),
  number: numeric(guess.number, answer.number),
  isCorrect: guess.name === answer.name,
});

/** The same mystery player for everyone on a date. */
export const mysteryPlayerFor = (date: string): Footballer => dailyPick(PLAYERS, date, 13);

/** Found on guess 1 scores 8, on guess 8 scores 1, never found scores 0. */
export const mysteryScore = (guesses: number, isSolved: boolean): number =>
  isSolved ? MAX_GUESSES + 1 - guesses : 0;

export const clubCode = (player: Footballer): string => CLUBS[player.club].code;

const LEAGUE_CODES: Readonly<Record<string, string>> = {
  'Premier League': 'PL',
  'La Liga': 'LL',
  'Serie A': 'SA',
  Bundesliga: 'BL',
  'Ligue 1': 'L1',
  'Saudi Pro League': 'SPL',
  MLS: 'MLS',
  'Süper Lig': 'SL',
};

export const leagueCode = (player: Footballer): string => LEAGUE_CODES[leagueOf(player)] ?? leagueOf(player);
