import type {
  Fixture,
  Goal,
  MarketCategory,
  Outcome,
  ResultCode,
  Side,
  SquadPlayer,
  Verdict,
} from '@hunch/types';
import {
  awayGoals,
  bothTeamsScored,
  formatLine,
  goalsFor,
  halfTimeResult,
  homeGoals,
  isPlayerKey,
  matchResult,
  minuteWindow,
  resultOf,
  sideOfKey,
  totalGoals,
} from './outcome';
import { SQUAD_SLOTS } from './squad';

export type MarketOption = {
  readonly key: string;
  readonly label: string;
  /** Shorter label for option buttons, used by player markets ("No. 9 · ST"). */
  readonly shortLabel?: string;
  /** Player markets with real squads: the player's photo. */
  readonly photoUrl?: string;
};

export type SettleRule = (outcome: Outcome, optionKey: string) => Verdict;

export type Market = {
  readonly key: string;
  /** Short name used in call chips and on the slip ("Goals", "GG/NG"). */
  readonly name: string;
  /** Title of the card the market appears on. Several markets can share a card. */
  readonly card: string;
  readonly category: MarketCategory;
  readonly options: readonly MarketOption[];
  readonly settle: SettleRule;
  /** Points for a right pick: 1, or 3 for the hard markets. */
  readonly points: 1 | 3;
  /** How often a simulated player picks this market (0–1). */
  readonly popularity: number;
  /** The over/under line, for markets shown as a ladder of lines. */
  readonly line?: number;
  /** Correct-score grids: how many goals per side the grid covers. */
  readonly grid?: 3 | 5;
  readonly isPlayerMarket: boolean;
  readonly note?: string;
};

export type MarketFixture = Pick<Fixture, 'id' | 'home' | 'away' | 'isCup' | 'squads'>;

export const MARKET_CATEGORIES = [
  'Result',
  'Goals',
  'Score',
  'Handicap',
  'Combos',
  'Goalscorer',
  'Players',
  'Corners',
  'Cards',
  'Specials',
] as const satisfies readonly MarketCategory[];

const DOUBLE_CHANCE: Readonly<Record<string, readonly ResultCode[]>> = {
  '1X': ['H', 'D'],
  X2: ['D', 'A'],
  '12': ['H', 'A'],
};
/** The prototype built these with Object.keys(), which lists the number-like "12" first. */
const DOUBLE_CHANCE_KEYS = ['12', '1X', 'X2'] as const;
const RESULT_CODES = ['H', 'D', 'A'] as const;
const DEFAULT_POPULARITY = 0.1;
const HALF_TIME_MINUTE = 45;

type OptionTuple = readonly [key: string, label: string, shortLabel?: string, photoUrl?: string];
type MarketExtras = {
  readonly popularity?: number;
  readonly isHard?: boolean;
  readonly line?: number;
  readonly grid?: 3 | 5;
  readonly isPlayerMarket?: boolean;
  readonly note?: string;
};
type OverUnderExtras = MarketExtras & { readonly popularityByLine?: Readonly<Record<number, number>> };
type GoalPredicate = (goals: readonly Goal[], optionKey: string) => boolean;

const toOption = ([key, label, shortLabel, photoUrl]: OptionTuple): MarketOption => ({
  key,
  label,
  ...(shortLabel === undefined ? {} : { shortLabel }),
  ...(photoUrl === undefined ? {} : { photoUrl }),
});

const isInDoubleChance = (doubleChanceKey: string, result: ResultCode): boolean =>
  (DOUBLE_CHANCE[doubleChanceKey] ?? []).includes(result);

const lastOf = <T>(items: readonly T[]): T | undefined => items[items.length - 1];

const countGoalsBy = (goals: readonly Goal[], playerKey: string): number =>
  goals.filter((goal) => goal.scorer === playerKey).length;

type GoalSelector = (goals: readonly Goal[]) => Goal | undefined;
const firstGoal: GoalSelector = (goals) => goals[0];
const lastGoal: GoalSelector = (goals) => lastOf(goals);

/** "Team to score first/last": settles from the scoreline alone when only one side scored. */
const settleScoringSide = (outcome: Outcome, optionKey: string, selectGoal: GoalSelector): Verdict => {
  if (!totalGoals(outcome)) return optionKey === 'N';
  if (optionKey === 'N') return false;
  if (!homeGoals(outcome)) return optionKey === 'A';
  if (!awayGoals(outcome)) return optionKey === 'H';
  if (!outcome.goals) return null;
  const goal = selectGoal(outcome.goals);
  return goal ? goal.side === optionKey : null;
};

/** Goalscorer markets: "none" needs a goalless game; a player can't score if their side didn't. */
const settleScorer = (outcome: Outcome, optionKey: string, predicate: GoalPredicate): Verdict => {
  if (optionKey === 'none') return totalGoals(outcome) === 0;
  if (!goalsFor(outcome, sideOfKey(optionKey))) return false;
  if (!outcome.goals) return null;
  return predicate(outcome.goals, optionKey);
};

const settleFirstGoalTime = (outcome: Outcome, optionKey: string): Verdict => {
  if (!totalGoals(outcome)) return optionKey === 'N';
  if (optionKey === 'N') return false;
  const opener = outcome.goals?.[0];
  if (opener) return minuteWindow(opener.minute) === optionKey;
  const firstHalfHadGoal = outcome.h1 + outcome.a1 > 0;
  const windowEnd = Number(optionKey);
  if (firstHalfHadGoal && windowEnd > HALF_TIME_MINUTE) return false;
  if (!firstHalfHadGoal && windowEnd <= HALF_TIME_MINUTE) return false;
  return null;
};

const settleWinningMargin = (outcome: Outcome, optionKey: string): Verdict => {
  const difference = homeGoals(outcome) - awayGoals(outcome);
  if (optionKey === 'D') return difference === 0;
  const margin = optionKey.startsWith('H') ? difference : -difference;
  const wanted = Number(optionKey.slice(1));
  return wanted === 3 ? margin >= 3 : margin === wanted;
};

const settleCupQualifier = (outcome: Outcome, optionKey: string): Verdict => {
  const result = matchResult(outcome);
  if (result !== 'D') return result === optionKey;
  return outcome.cupWinner ? outcome.cupWinner === optionKey : null;
};

const settleMethodOfVictory = (outcome: Outcome, optionKey: string): Verdict => {
  const result = matchResult(outcome);
  if (result !== 'D') return optionKey === `${result}90`;
  if (outcome.cupWinner && outcome.cupMethod) return optionKey === outcome.cupWinner + outcome.cupMethod;
  return optionKey.endsWith('90') ? false : null;
};

const scoreGrid = (size: 3 | 5): OptionTuple[] => {
  const cells: OptionTuple[] = [];
  for (let home = 0; home < size; home++) {
    for (let away = 0; away < size; away++) cells.push([`${home}-${away}`, `${home}–${away}`]);
  }
  cells.push(['oth', 'Any other score']);
  return cells;
};

/** One side's six player options: real names and photos when the fixture has squads, else shirt numbers. */
const playerOptions = (
  side: Side,
  teamName: string,
  squad: readonly SquadPlayer[] | undefined,
): OptionTuple[] =>
  SQUAD_SLOTS.map((slot, index): OptionTuple => {
    const player = squad?.[index];
    if (!player)
      return [`${side}${index}`, `${teamName} No. ${slot.shirt}`, `No. ${slot.shirt} · ${slot.position}`];
    const shortLabel = player.shirt ? `${player.shirt} · ${player.name}` : player.name;
    return player.photoUrl
      ? [`${side}${index}`, `${teamName}: ${player.name}`, shortLabel, player.photoUrl]
      : [`${side}${index}`, `${teamName}: ${player.name}`, shortLabel];
  });

const buildCatalogue = (fixture: MarketFixture): Market[] => {
  const home = fixture.home.name;
  const away = fixture.away.name;
  const markets: Market[] = [];
  let category: MarketCategory = 'Result';
  let card = '';

  const nameOf = (code: string): string => (code === 'H' ? home : code === 'A' ? away : 'Draw');
  const homeDrawAway: OptionTuple[] = [
    ['H', home],
    ['D', 'Draw'],
    ['A', away],
  ];
  const yesNo: OptionTuple[] = [
    ['Y', 'Yes'],
    ['N', 'No'],
  ];
  const players: OptionTuple[] = [
    ...playerOptions('H', home, fixture.squads?.home),
    ...playerOptions('A', away, fixture.squads?.away),
  ];
  const playersOrNone: OptionTuple[] = [...players, ['none', 'No goalscorer']];

  const add = (
    key: string,
    name: string,
    options: readonly OptionTuple[],
    settle: SettleRule,
    extras: MarketExtras = {},
  ) => {
    const { popularity = DEFAULT_POPULARITY, isHard = false, isPlayerMarket = false, ...rest } = extras;
    markets.push({
      key,
      name,
      card,
      category,
      options: options.map(toOption),
      settle,
      points: isHard ? 3 : 1,
      popularity,
      isPlayerMarket,
      ...rest,
    });
  };

  const overUnder = (
    keyPrefix: string,
    name: string,
    lines: readonly number[],
    measure: (outcome: Outcome) => number | null,
    extras: OverUnderExtras = {},
  ) => {
    const { popularityByLine = {}, ...rest } = extras;
    for (const line of lines) {
      add(
        keyPrefix + String(line),
        name,
        [
          ['O', `Over ${line}`],
          ['U', `Under ${line}`],
        ],
        (outcome, optionKey) => {
          const value = measure(outcome);
          return value === null ? null : value > line === (optionKey === 'O');
        },
        { ...rest, line, popularity: popularityByLine[line] ?? DEFAULT_POPULARITY },
      );
    }
  };

  const neitherOr = (optionKey: string, homeDid: boolean, awayDid: boolean): boolean =>
    optionKey === 'H' ? homeDid : optionKey === 'A' ? awayDid : !homeDid && !awayDid;

  category = 'Result';
  card = 'Match result';
  add('1x2', 'Result', homeDrawAway, (o, k) => matchResult(o) === k, { popularity: 0.7 });
  card = 'Double chance';
  add(
    'dc',
    'Double chance',
    [
      ['1X', `${home} or draw`],
      ['X2', `${away} or draw`],
      ['12', 'Either team wins'],
    ],
    (o, k) => isInDoubleChance(k, matchResult(o)),
    { popularity: 0.2 },
  );
  card = 'Draw no bet';
  add(
    'dnb',
    'Draw no bet',
    [
      ['H', home],
      ['A', away],
    ],
    (o, k) => (matchResult(o) === 'D' ? null : matchResult(o) === k),
  );
  card = 'Half-time result';
  add('ht', 'Half-time', homeDrawAway, (o, k) => halfTimeResult(o) === k, { popularity: 0.2 });
  card = 'Half-time / full-time';
  add(
    'htft',
    'HT/FT',
    RESULT_CODES.flatMap((half) =>
      RESULT_CODES.map((full): OptionTuple => [half + full, `${nameOf(half)} / ${nameOf(full)}`]),
    ),
    (o, k) => halfTimeResult(o) + matchResult(o) === k,
    { popularity: 0.12, isHard: true },
  );
  card = 'Win to nil';
  add(
    'wtn',
    'Win to nil',
    [
      ['H', home],
      ['A', away],
      ['N', 'Neither'],
    ],
    (o, k) =>
      neitherOr(
        k,
        homeGoals(o) > awayGoals(o) && !awayGoals(o),
        awayGoals(o) > homeGoals(o) && !homeGoals(o),
      ),
  );
  card = 'Win either half';
  add(
    'weh',
    'Win either half',
    [
      ['H', home],
      ['A', away],
      ['N', 'Neither team'],
    ],
    (o, k) => neitherOr(k, o.h1 > o.a1 || o.h2 > o.a2, o.a1 > o.h1 || o.a2 > o.h2),
  );
  card = 'Win both halves';
  add(
    'wbh',
    'Win both halves',
    [
      ['H', home],
      ['A', away],
      ['N', 'Neither'],
    ],
    (o, k) => neitherOr(k, o.h1 > o.a1 && o.h2 > o.a2, o.a1 > o.h1 && o.a2 > o.h2),
  );

  category = 'Goals';
  card = 'Total goals';
  overUnder('ou', 'Goals', [0.5, 1.5, 2.5, 3.5, 4.5, 5.5], totalGoals, {
    popularityByLine: { 1.5: 0.3, 2.5: 0.35 },
  });
  card = 'GG / NG';
  add(
    'btts',
    'GG/NG',
    [
      ['Y', 'GG, both score'],
      ['N', 'NG, not both'],
    ],
    (o, k) => bothTeamsScored(o) === (k === 'Y'),
    { popularity: 0.45 },
  );
  card = 'Exact total goals';
  add(
    'exg',
    'Exact goals',
    [
      ['0', '0'],
      ['1', '1'],
      ['2', '2'],
      ['3', '3'],
      ['4', '4'],
      ['5', '5'],
      ['6', '6+'],
    ],
    (o, k) => (k === '6' ? totalGoals(o) >= 6 : totalGoals(o) === Number(k)),
    { isHard: true },
  );
  card = `${home} goals`;
  overUnder('th', `${home} goals`, [0.5, 1.5, 2.5], homeGoals);
  card = `${away} goals`;
  overUnder('ta', `${away} goals`, [0.5, 1.5, 2.5], awayGoals);
  card = 'Odd or even goals';
  add(
    'oe',
    'Odd/even',
    [
      ['O', 'Odd'],
      ['E', 'Even'],
    ],
    (o, k) => (totalGoals(o) % 2 ? 'O' : 'E') === k,
  );
  card = 'First half goals';
  overUnder('h1', '1st half goals', [0.5, 1.5, 2.5], (o) => o.h1 + o.a1);
  card = 'Second half goals';
  overUnder('h2', '2nd half goals', [0.5, 1.5, 2.5], (o) => o.h2 + o.a2);
  card = 'Highest scoring half';
  add(
    'hsh',
    'Busier half',
    [
      ['1', 'First half'],
      ['2', 'Second half'],
      ['E', 'Equal'],
    ],
    (o, k) => {
      const first = o.h1 + o.a1;
      const second = o.h2 + o.a2;
      return (first > second ? '1' : second > first ? '2' : 'E') === k;
    },
  );
  card = 'Clean sheet';
  add(
    'csh',
    'Clean sheet',
    [
      ['H', `${home} keeps one`],
      ['A', `${away} keeps one`],
      ['N', 'Neither'],
    ],
    (o, k) => (k === 'H' ? !awayGoals(o) : k === 'A' ? !homeGoals(o) : bothTeamsScored(o)),
  );
  card = 'Time of first goal';
  add(
    'tfg',
    'First goal',
    [
      ['15', '1–15 min'],
      ['30', '16–30 min'],
      ['45', '31–45 min'],
      ['60', '46–60 min'],
      ['75', '61–75 min'],
      ['90', '76–90 min'],
      ['N', 'No goal'],
    ],
    settleFirstGoalTime,
  );

  category = 'Score';
  card = 'Correct score';
  add(
    'cs',
    'Score',
    scoreGrid(5),
    (o, k) => (k === 'oth' ? homeGoals(o) > 4 || awayGoals(o) > 4 : `${homeGoals(o)}-${awayGoals(o)}` === k),
    { grid: 5, popularity: 0.35, isHard: true },
  );
  card = 'Half-time score';
  add(
    'htcs',
    'HT score',
    scoreGrid(3),
    (o, k) => (k === 'oth' ? o.h1 > 2 || o.a1 > 2 : `${o.h1}-${o.a1}` === k),
    {
      grid: 3,
      isHard: true,
    },
  );
  card = 'Winning margin';
  add(
    'wm',
    'Margin',
    [
      ['H1', `${home} by 1`],
      ['H2', `${home} by 2`],
      ['H3', `${home} by 3+`],
      ['D', 'Draw'],
      ['A1', `${away} by 1`],
      ['A2', `${away} by 2`],
      ['A3', `${away} by 3+`],
    ],
    settleWinningMargin,
  );

  category = 'Handicap';
  card = 'Asian handicap';
  for (const line of [-1.5, -0.5, 0.5, 1.5]) {
    add(
      `ah${line}`,
      'Asian handicap',
      [
        ['H', `${home} ${formatLine(line)}`],
        ['A', `${away} ${formatLine(-line)}`],
      ],
      (o, k) => homeGoals(o) - awayGoals(o) + line > 0 === (k === 'H'),
    );
  }
  card = 'European handicap';
  for (const line of [-1, 1]) {
    add(
      `eh${line}`,
      'European handicap',
      [
        ['H', `${home} (${formatLine(line)})`],
        ['D', `Draw (${formatLine(line)})`],
        ['A', `${away} (${formatLine(-line)})`],
      ],
      (o, k) => resultOf(homeGoals(o) + line, awayGoals(o)) === k,
    );
  }
  card = 'Asian total goals';
  overUnder('at', 'Asian total', [2.25, 2.75, 3.25], totalGoals, {
    note: 'Quarter lines: a pick counts when it lands on the winning side.',
  });

  category = 'Combos';
  const resultWith = (tails: readonly (readonly [string, string])[]): OptionTuple[] =>
    RESULT_CODES.flatMap((result) =>
      tails.map(([tail, label]): OptionTuple => [result + tail, `${nameOf(result)} & ${label}`]),
    );
  const overTwoAndAHalf = (o: Outcome): boolean => totalGoals(o) > 2.5;
  card = 'Result & GG/NG';
  add(
    'rbt',
    'Result & GG/NG',
    resultWith([
      ['Y', 'GG'],
      ['N', 'NG'],
    ]),
    (o, k) => matchResult(o) === k[0] && bothTeamsScored(o) === (k[1] === 'Y'),
  );
  card = 'Result & goals';
  add(
    'rou',
    'Result & goals',
    resultWith([
      ['O', 'over 2.5'],
      ['U', 'under 2.5'],
    ]),
    (o, k) => matchResult(o) === k[0] && overTwoAndAHalf(o) === (k[1] === 'O'),
  );
  card = 'GG/NG & goals';
  add(
    'bou',
    'GG/NG & goals',
    [
      ['YO', 'GG & over 2.5'],
      ['YU', 'GG & under 2.5'],
      ['NO', 'NG & over 2.5'],
      ['NU', 'NG & under 2.5'],
    ],
    (o, k) => bothTeamsScored(o) === (k[0] === 'Y') && overTwoAndAHalf(o) === (k[1] === 'O'),
  );
  card = 'Double chance & goals';
  add(
    'dou',
    'Double chance & goals',
    DOUBLE_CHANCE_KEYS.flatMap((chance) =>
      (
        [
          ['O', 'over 2.5'],
          ['U', 'under 2.5'],
        ] as const
      ).map(([tail, label]): OptionTuple => [
        chance + tail,
        `${chance === '12' ? 'Either team wins' : `${nameOf(chance === '1X' ? 'H' : 'A')} or draw`} & ${label}`,
      ]),
    ),
    (o, k) => isInDoubleChance(k.slice(0, 2), matchResult(o)) && overTwoAndAHalf(o) === (k[2] === 'O'),
  );

  category = 'Goalscorer';
  card = 'Anytime goalscorer';
  add(
    'any',
    'Anytime scorer',
    playersOrNone,
    (o, k) => settleScorer(o, k, (goals, player) => goals.some((goal) => goal.scorer === player)),
    { isPlayerMarket: true, popularity: 0.3 },
  );
  card = 'First goalscorer';
  add(
    'fgs',
    'First scorer',
    playersOrNone,
    (o, k) => settleScorer(o, k, (goals, player) => goals[0]?.scorer === player),
    { isPlayerMarket: true, isHard: true },
  );
  card = 'Last goalscorer';
  add(
    'lgs',
    'Last scorer',
    playersOrNone,
    (o, k) => settleScorer(o, k, (goals, player) => lastOf(goals)?.scorer === player),
    { isPlayerMarket: true, isHard: true },
  );
  card = 'To score 2 or more';
  add(
    'two',
    '2+ goals',
    players,
    (o, k) => {
      if (goalsFor(o, sideOfKey(k)) < 2) return false;
      return o.goals ? countGoalsBy(o.goals, k) >= 2 : null;
    },
    { isPlayerMarket: true },
  );
  card = 'To score a hat-trick';
  add(
    'hat',
    'Hat-trick',
    players,
    (o, k) => {
      if (goalsFor(o, sideOfKey(k)) < 3) return false;
      return o.goals ? countGoalsBy(o.goals, k) >= 3 : null;
    },
    { isPlayerMarket: true, popularity: 0.05, isHard: true },
  );
  const homeAwayNoGoal: OptionTuple[] = [
    ['H', home],
    ['A', away],
    ['N', 'No goal'],
  ];
  card = 'Team to score first';
  add('tsf', 'Scores first', homeAwayNoGoal, (o, k) => settleScoringSide(o, k, firstGoal), {
    popularity: 0.15,
  });
  card = 'Team to score last';
  add('tsl', 'Scores last', homeAwayNoGoal, (o, k) => settleScoringSide(o, k, lastGoal));

  category = 'Players';
  card = '2+ shots on target';
  add(
    'sot',
    '2+ shots on target',
    players,
    (o, k) => {
      if (!o.shotsOnTarget) return null;
      return isPlayerKey(k) && (o.shotsOnTarget[k] ?? 0) >= 2;
    },
    { isPlayerMarket: true },
  );
  card = 'To assist';
  add(
    'ast',
    'Assist',
    players,
    (o, k) => {
      if (!goalsFor(o, sideOfKey(k))) return false;
      return o.goals ? o.goals.some((goal) => goal.assist === k) : null;
    },
    { isPlayerMarket: true },
  );
  card = 'To score or assist';
  add(
    'soa',
    'Score or assist',
    players,
    (o, k) => {
      if (!goalsFor(o, sideOfKey(k))) return false;
      return o.goals ? o.goals.some((goal) => goal.scorer === k || goal.assist === k) : null;
    },
    { isPlayerMarket: true },
  );
  card = 'To be booked';
  add('bkd', 'Booked', players, (o, k) => (o.booked ? o.booked.some((player) => player === k) : null), {
    isPlayerMarket: true,
  });

  category = 'Corners';
  card = 'Total corners';
  overUnder('co', 'Corners', [8.5, 9.5, 10.5, 11.5], (o) =>
    o.corners ? o.corners.home + o.corners.away : null,
  );
  card = 'Corner handicap';
  add(
    'ch',
    'Corner handicap',
    [
      ['H', `${home} −1.5`],
      ['A', `${away} +1.5`],
    ],
    (o, k) => (o.corners ? o.corners.home - o.corners.away - 1.5 > 0 === (k === 'H') : null),
  );
  card = 'First corner';
  add(
    'fc',
    'First corner',
    [
      ['H', home],
      ['A', away],
      ['N', 'No corners'],
    ],
    (o, k) => (o.corners?.first === undefined ? null : o.corners.first === k),
  );
  card = 'Race to 5 corners';
  add(
    'r5',
    'Race to 5 corners',
    [
      ['H', home],
      ['A', away],
      ['N', 'Neither gets 5'],
    ],
    (o, k) => (o.corners?.raceToFive === undefined ? null : o.corners.raceToFive === k),
  );

  category = 'Cards';
  card = 'Total cards';
  overUnder('cd', 'Cards', [2.5, 3.5, 4.5, 5.5], (o) => (o.cards ? o.cards.yellow + o.cards.red : null));
  card = 'Booking points';
  overUnder(
    'bp',
    'Booking points',
    [30.5, 40.5, 50.5],
    (o) => (o.cards ? o.cards.yellow * 10 + o.cards.red * 25 : null),
    {
      note: '10 a yellow, 25 a red.',
    },
  );
  card = 'Red card in match';
  add('red', 'Red card', yesNo, (o, k) => (o.cards ? o.cards.red > 0 === (k === 'Y') : null));

  category = 'Specials';
  card = 'Penalty awarded';
  add('pen', 'Penalty', yesNo, (o, k) => (o.penalty === undefined ? null : o.penalty === (k === 'Y')));

  if (fixture.isCup) {
    card = 'To qualify';
    add(
      'q',
      'To qualify',
      [
        ['H', home],
        ['A', away],
      ],
      settleCupQualifier,
      { popularity: 0.3 },
    );
    card = 'Method of victory';
    add(
      'mov',
      'Method of victory',
      (['H', 'A'] as const).flatMap((side) =>
        (
          [
            ['90', 'in 90 minutes'],
            ['ET', 'in extra time'],
            ['P', 'on penalties'],
          ] as const
        ).map(([method, label]): OptionTuple => [side + method, `${nameOf(side)} ${label}`]),
      ),
      settleMethodOfVictory,
    );
  }

  return markets;
};

type CatalogueEntry = { readonly list: readonly Market[]; readonly byKey: ReadonlyMap<string, Market> };

/** Bounded so a long-running server doesn't keep every fixture it has ever seen. */
const MAX_CACHED_FIXTURES = 500;
const catalogueCache = new Map<string, CatalogueEntry>();

/** Everything the catalogue depends on, so a fixture whose teams change gets fresh markets. */
const cacheKeyOf = (fixture: MarketFixture): string =>
  [
    fixture.id,
    fixture.isCup,
    fixture.home.name,
    fixture.away.name,
    ...(fixture.squads ? [...fixture.squads.home, ...fixture.squads.away].map((player) => player.id) : []),
  ].join('|');

const catalogueEntryFor = (fixture: MarketFixture): CatalogueEntry => {
  const key = cacheKeyOf(fixture);
  const cached = catalogueCache.get(key);
  if (cached) return cached;
  const list = buildCatalogue(fixture);
  const entry = { list, byKey: new Map(list.map((market) => [market.key, market])) };
  if (catalogueCache.size >= MAX_CACHED_FIXTURES) {
    const oldestKey = catalogueCache.keys().next().value;
    if (oldestKey !== undefined) catalogueCache.delete(oldestKey);
  }
  catalogueCache.set(key, entry);
  return entry;
};

/** Every market offered on a fixture, in display order. */
export const marketsFor = (fixture: MarketFixture): readonly Market[] => catalogueEntryFor(fixture).list;

export const marketMapFor = (fixture: MarketFixture): ReadonlyMap<string, Market> =>
  catalogueEntryFor(fixture).byKey;

export const optionLabel = (market: Market, optionKey: string): string =>
  market.options.find((option) => option.key === optionKey)?.label ?? optionKey;
