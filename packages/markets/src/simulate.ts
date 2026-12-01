import type { Fixture, Goal, Outcome, PickSet, PlayerKey, Side, SquadSlot } from '@hunch/types';
import { marketsFor } from './catalogue';
import { awayGoals, homeGoals } from './outcome';
import { poisson, weightedIndex, type RandomSource } from './random';
import { SQUAD_SLOTS, SQUAD_SLOT_INDEXES } from './squad';

export type SimulatedFixture = Pick<Fixture, 'id' | 'home' | 'away' | 'isCup' | 'homeRate' | 'awayRate'>;

const MAX_GOALS_PER_SIDE = 5;
/** Each simulated player scales the fixture's rates by a mood between 0.65 and 1.35. */
const MOOD_FLOOR = 0.65;
const MOOD_SPREAD = 0.7;
const MINUTES_IN_MATCH = 90;
const HALF_TIME_MINUTE = 45;
const CORNERS_PER_HOME_GOAL = 5 / 1.4;
const CORNERS_PER_AWAY_GOAL = 4.4 / 1.2;
const HOME_YELLOW_RATE = 1.7;
const AWAY_YELLOW_RATE = 2;
const SHOTS_PER_SCORING_WEIGHT = 2.4 / 1.5;
const CUP_HOME_WIN_CHANCE = 0.5;
const ASSIST_CHANCE = 0.72;
const RED_CARD_CHANCE = 0.12;
const PENALTY_CHANCE = 0.22;
const EXTRA_TIME_CHANCE = 0.35;
const SCORING_WEIGHTS = SQUAD_SLOTS.map((slot) => slot.scoringWeight);
const BOOKING_WEIGHTS = SQUAD_SLOTS.map((slot) => slot.bookingWeight);

const slotAt = (index: number): SquadSlot => SQUAD_SLOT_INDEXES[index] ?? 0;
const playerKey = (side: Side, index: number): PlayerKey => `${side}${slotAt(index)}`;

const shuffleInPlace = <T>(items: T[], random: RandomSource): void => {
  for (let index = items.length - 1; index > 0; index--) {
    const swapWith = Math.floor(random() * (index + 1));
    const current = items[index];
    const other = items[swapWith];
    if (current === undefined || other === undefined) continue;
    items[index] = other;
    items[swapWith] = current;
  }
};

const simulateGoals = (fixture: SimulatedFixture, random: RandomSource, mood: () => number): Goal[] => {
  const homeCount = Math.min(MAX_GOALS_PER_SIDE, poisson(fixture.homeRate * mood(), random));
  const awayCount = Math.min(MAX_GOALS_PER_SIDE, poisson(fixture.awayRate * mood(), random));
  const goals: Goal[] = [];
  for (const [side, count] of [
    ['H', homeCount],
    ['A', awayCount],
  ] as const) {
    for (let index = 0; index < count; index++) {
      const scorerIndex = weightedIndex(SCORING_WEIGHTS, random);
      const minute = 1 + Math.floor(random() * MINUTES_IN_MATCH);
      const assist =
        random() < ASSIST_CHANCE
          ? playerKey(side, weightedIndex(SCORING_WEIGHTS, random, scorerIndex))
          : null;
      goals.push({ side, minute, scorer: playerKey(side, scorerIndex), assist });
    }
  }
  return goals.sort((a, b) => a.minute - b.minute);
};

const raceToFive = (sequence: readonly Side[]): Side | 'N' => {
  const counts = { H: 0, A: 0 };
  for (const side of sequence) {
    counts[side]++;
    if (counts[side] === 5) return side;
  }
  return 'N';
};

/**
 * One simulated player's belief about the whole match. Their picks are read off
 * this single imagined outcome, so a simulated slip never contradicts itself.
 */
export const simulateBelief = (fixture: SimulatedFixture, random: RandomSource): Outcome => {
  const mood = () => MOOD_FLOOR + MOOD_SPREAD * random();
  const goals = simulateGoals(fixture, random, mood);
  const goalsIn = (side: Side, firstHalf: boolean) =>
    goals.filter(
      (goal) =>
        goal.side === side && (firstHalf ? goal.minute <= HALF_TIME_MINUTE : goal.minute > HALF_TIME_MINUTE),
    ).length;

  const homeCorners = poisson(CORNERS_PER_HOME_GOAL * fixture.homeRate * mood(), random);
  const awayCorners = poisson(CORNERS_PER_AWAY_GOAL * fixture.awayRate * mood(), random);
  const cornerOrder: Side[] = [...Array<Side>(homeCorners).fill('H'), ...Array<Side>(awayCorners).fill('A')];
  shuffleInPlace(cornerOrder, random);

  const homeYellows = poisson(HOME_YELLOW_RATE, random);
  const awayYellows = poisson(AWAY_YELLOW_RATE, random);
  const booked = new Set<PlayerKey>();
  for (let index = 0; index < homeYellows; index++)
    booked.add(playerKey('H', weightedIndex(BOOKING_WEIGHTS, random)));
  for (let index = 0; index < awayYellows; index++)
    booked.add(playerKey('A', weightedIndex(BOOKING_WEIGHTS, random)));

  const shotsOnTarget: Partial<Record<PlayerKey, number>> = {};
  SQUAD_SLOTS.forEach((slot, index) => {
    for (const side of ['H', 'A'] as const) {
      const key = playerKey(side, index);
      const rate = side === 'H' ? fixture.homeRate : fixture.awayRate;
      const shots =
        goals.filter((goal) => goal.scorer === key).length +
        poisson(slot.scoringWeight * SHOTS_PER_SCORING_WEIGHT * rate, random);
      if (shots) shotsOnTarget[key] = shots;
    }
  });

  const red = random() < RED_CARD_CHANCE ? 1 : 0;
  const penalty = random() < PENALTY_CHANCE;
  const outcome: Outcome = {
    h1: goalsIn('H', true),
    a1: goalsIn('A', true),
    h2: goalsIn('H', false),
    a2: goalsIn('A', false),
    goals,
    corners: {
      home: homeCorners,
      away: awayCorners,
      first: cornerOrder[0] ?? 'N',
      raceToFive: raceToFive(cornerOrder),
    },
    cards: { yellow: homeYellows + awayYellows, red },
    booked: [...booked],
    penalty,
    shotsOnTarget,
  };
  if (!fixture.isCup || homeGoals(outcome) !== awayGoals(outcome)) return outcome;
  return {
    ...outcome,
    cupWinner: random() < CUP_HOME_WIN_CHANCE ? 'H' : 'A',
    cupMethod: random() < EXTRA_TIME_CHANCE ? 'ET' : 'P',
  };
};

/** A simulated player's slip: each market picked by popularity, always consistent with their belief. */
export const simulatePicks = (fixture: SimulatedFixture, random: RandomSource): PickSet => {
  const belief = simulateBelief(fixture, random);
  const picks: Record<string, string> = {};
  for (const market of marketsFor(fixture)) {
    if (random() >= market.popularity) continue;
    const rightOptions = market.options.filter((option) => market.settle(belief, option.key) === true);
    if (!rightOptions.length) continue;
    const chosen = rightOptions[Math.floor(random() * rightOptions.length)];
    if (chosen) picks[market.key] = chosen.key;
  }
  return picks;
};
