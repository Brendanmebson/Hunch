import type { RandomSource } from '@hunch/markets';

export type Contender = { readonly name: string; readonly value: number };

export type Duel = {
  readonly id: string;
  /** Asked when two are shown side by side. */
  readonly pairQuestion: string;
  /** Asked about one contender and a number, answered yes or no. It always asks about "more than". */
  readonly lineQuestion: (name: string, line: string) => string;
  /** The word shown beside each value once the answer is revealed. */
  readonly unit: string;
  /** True when the bigger number wins the pair; false when the smaller one does (an earlier year). */
  readonly isBiggerRight: boolean;
  readonly contenders: readonly Contender[];
};

const c = (name: string, value: number): Contender => ({ name, value });

/**
 * Settled facts only, so an answer never goes out of date: finished seasons and tournaments,
 * founding years, birth years and round stadium sizes.
 */
export const DUELS: readonly Duel[] = [
  {
    id: 'stadium',
    pairQuestion: 'Which stadium holds more fans?',
    lineQuestion: (name, line) => `Does ${name} hold more than ${line} fans?`,
    unit: 'seats',
    isBiggerRight: true,
    contenders: [
      c('Camp Nou', 99_000), c('Wembley', 90_000), c('Estadio Azteca', 87_000), c('Signal Iduna Park', 81_000),
      c('Santiago Bernabéu', 78_000), c('San Siro', 75_000), c('Allianz Arena', 75_500), c('Old Trafford', 74_000),
      c('Anfield', 61_000), c('Emirates Stadium', 60_700), c('Etihad Stadium', 53_400), c('Parc des Princes', 48_000),
      c('Juventus Stadium', 41_500), c('Stamford Bridge', 40_000), c('Craven Cottage', 29_600),
    ],
  },
  {
    id: 'founded',
    pairQuestion: 'Which club was founded first?',
    lineQuestion: (name, line) => `Was ${name} founded after ${line}?`,
    unit: '',
    isBiggerRight: false,
    contenders: [
      c('Man City', 1880), c('Man United', 1878), c('Arsenal', 1886), c('Liverpool', 1892), c('Tottenham', 1882),
      c('Chelsea', 1905), c('Juventus', 1897), c('AC Milan', 1899), c('Inter', 1908), c('Barcelona', 1899),
      c('Real Madrid', 1902), c('Bayern', 1900), c('Dortmund', 1909), c('Ajax', 1900), c('Benfica', 1904),
      c('Napoli', 1926), c('PSG', 1970),
    ],
  },
  {
    id: 'season-goals',
    pairQuestion: 'Who scored more Premier League goals in that season?',
    lineQuestion: (name, line) => `Did ${name} score more than ${line} Premier League goals?`,
    unit: 'goals',
    isBiggerRight: true,
    contenders: [
      c('Haaland, 2022-23', 36), c('Shearer, 1994-95', 34), c('Salah, 2017-18', 32), c('Ronaldo, 2007-08', 31),
      c('Suárez, 2013-14', 31), c('Kane, 2017-18', 30), c('Henry, 2003-04', 30), c('Drogba, 2009-10', 29),
      c('Kane, 2016-17', 29), c('Agüero, 2014-15', 26), c('Van Nistelrooy, 2002-03', 25), c('Lukaku, 2016-17', 25),
      c('Vardy, 2015-16', 24), c('Son, 2021-22', 23),
    ],
  },
  {
    id: 'career-goals',
    pairQuestion: 'Who scored more Premier League goals in his career?',
    lineQuestion: (name, line) => `Did ${name} score more than ${line} Premier League goals?`,
    unit: 'goals',
    isBiggerRight: true,
    contenders: [
      c('Alan Shearer', 260), c('Harry Kane', 213), c('Wayne Rooney', 208), c('Andy Cole', 187),
      c('Sergio Agüero', 184), c('Frank Lampard', 177), c('Thierry Henry', 175), c('Robbie Fowler', 163),
      c('Jermain Defoe', 162), c('Michael Owen', 150),
    ],
  },
  {
    id: 'world-cup-2022',
    pairQuestion: 'Who scored more goals at the 2022 World Cup?',
    lineQuestion: (name, line) => `Did ${name} score more than ${line} goals at the 2022 World Cup?`,
    unit: 'goals',
    isBiggerRight: true,
    contenders: [
      c('Kylian Mbappé', 8), c('Lionel Messi', 7), c('Julián Álvarez', 4), c('Olivier Giroud', 4), c('Cody Gakpo', 3),
      c('Marcus Rashford', 3), c('Bukayo Saka', 3), c('Harry Kane', 2), c('Neymar', 2), c('Robert Lewandowski', 2),
      c('Cristiano Ronaldo', 1),
    ],
  },
  {
    id: 'born',
    pairQuestion: 'Who was born first?',
    lineQuestion: (name, line) => `Was ${name} born after ${line}?`,
    unit: '',
    isBiggerRight: false,
    contenders: [
      c('Pelé', 1940), c('Johan Cruyff', 1947), c('Diego Maradona', 1960), c('Zinedine Zidane', 1972),
      c('David Beckham', 1975), c('Ronaldo Nazário', 1976), c('Thierry Henry', 1977), c('Ronaldinho', 1980),
      c('Cristiano Ronaldo', 1985), c('Lionel Messi', 1987), c('Neymar', 1992), c('Erling Haaland', 2000),
    ],
  },
  {
    id: 'points',
    pairQuestion: 'Which side finished with more Premier League points?',
    lineQuestion: (name, line) => `Did ${name} finish with more than ${line} points?`,
    unit: 'points',
    isBiggerRight: true,
    contenders: [
      c('Man City, 2017-18', 100), c('Liverpool, 2019-20', 99), c('Man City, 2018-19', 98), c('Chelsea, 2004-05', 95),
      c('Arsenal, 2003-04', 90), c('Leicester, 2015-16', 81), c('Sunderland, 2005-06', 15), c('Derby, 2007-08', 11),
    ],
  },
  {
    id: 'world-cup-hosts',
    pairQuestion: 'Which country hosted the World Cup first?',
    lineQuestion: (name, line) => `Did ${name} host the World Cup after ${line}?`,
    unit: '',
    isBiggerRight: false,
    contenders: [
      c('Uruguay', 1930), c('Italy', 1934), c('Switzerland', 1954), c('Sweden', 1958), c('Chile', 1962),
      c('England', 1966), c('West Germany', 1974), c('Argentina', 1978), c('Spain', 1982), c('USA', 1994),
      c('France', 1998), c('South Africa', 2010), c('Russia', 2018), c('Qatar', 2022),
    ],
  },
];

export type Round =
  | { readonly kind: 'pair'; readonly duel: Duel; readonly a: Contender; readonly b: Contender }
  | { readonly kind: 'line'; readonly duel: Duel; readonly subject: Contender; readonly line: number };

const pickFrom = <T>(items: readonly T[], random: RandomSource): T => items[Math.floor(random() * items.length)] as T;

/** A number near the value, never equal to it, so there is always a right answer. */
const lineNear = (value: number, random: RandomSource): number => {
  // Big crowds round to the nearest 500, years move a few either way, small counts by about a tenth.
  const [spread, step] =
    value > 10_000 ? [Math.round(value * 0.08), 500] : value > 1000 ? [8, 1] : [Math.max(1, Math.round(value * 0.12)), 1];
  for (;;) {
    const line = Math.max(0, Math.round((value + (random() * 2 - 1) * spread) / step) * step);
    if (line !== value) return line;
  }
};

export const nextRound = (random: RandomSource): Round => {
  const duel = pickFrom(DUELS, random);
  if (random() < 0.35) {
    const subject = pickFrom(duel.contenders, random);
    return { kind: 'line', duel, subject, line: lineNear(subject.value, random) };
  }
  for (;;) {
    const a = pickFrom(duel.contenders, random);
    const b = pickFrom(duel.contenders, random);
    if (a.value !== b.value) return { kind: 'pair', duel, a, b };
  }
};

export const questionOf = (round: Round): string =>
  round.kind === 'pair'
    ? round.duel.pairQuestion
    : round.duel.lineQuestion(round.subject.name, round.line.toLocaleString('en-GB', { useGrouping: round.line > 10_000 }));

/** The right pick in a pair: the contender that wins. */
export const winnerOf = (round: Extract<Round, { kind: 'pair' }>): Contender =>
  (round.a.value > round.b.value) === round.duel.isBiggerRight ? round.a : round.b;

/** Yes is right for a line question when the value is more than the number asked about. */
export const lineAnswer = (round: Extract<Round, { kind: 'line' }>): boolean => round.subject.value > round.line;

/** Two significant figures: close enough to help, not enough to give the answer away on a close call. */
export const roughly = (value: number): number => {
  if (value < 20) return value;
  const size = 10 ** (Math.floor(Math.log10(value)) - 1);
  return Math.round(value / size) * size;
};
