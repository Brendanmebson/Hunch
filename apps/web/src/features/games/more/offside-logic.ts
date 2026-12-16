import type { RandomSource } from '@hunch/markets';
import { CLUBS, type ClubId } from './players';

/** Distance from the goal line the attack is heading for, in metres; width is across the pitch. */
export type Spot = { readonly depth: number; readonly width: number };

export type Side = 'left' | 'right';

/** How far each player travels, in metres, over the length of the play: positive runs towards goal. */
export type Runs = {
  readonly defenders: readonly number[];
  readonly attackers: readonly number[];
  readonly carrier: number;
  readonly target: number;
};

/** How the attack ends once the pass has been played, whatever the flag says. */
export type Outcome = 'goal' | 'corner' | 'goalKick';

/** What the referee can give: offside, or whatever the play came to. */
export type VarCall = 'offside' | Outcome;

export const VAR_CALLS: readonly VarCall[] = ['offside', 'goal', 'corner', 'goalKick'];

export type OffsideScene = {
  /** Which end of the pitch the attacking team is going for. */
  readonly direction: Side;
  readonly home: ClubId;
  readonly away: ClubId;
  /** The side with the ball, and so the one whose goal is being checked. */
  readonly attacking: 'home' | 'away';
  /** The score before the goal being checked, home first. */
  readonly score: readonly [number, number];
  /** Minutes on the clock when the play starts. */
  readonly minute: number;
  readonly runs: Runs;
  readonly defenders: readonly Spot[];
  readonly attackers: readonly Spot[];
  readonly carrier: Spot;
  /** The attacker the pass is played to. */
  readonly target: Spot;
  /** The second-last defender, who sets the line. The keeper counts as the last. */
  readonly line: number;
  readonly isOffside: boolean;
  /** Where the play ends up after the pass: the play carries on to this even when the attacker was offside. */
  readonly outcome: Outcome;
  /** Where the ball crosses the goal line, across the pitch. Inside the posts for a goal, outside for the rest. */
  readonly aim: number;
};

/** The right answer: offside beats everything, otherwise it is how the play ended. */
export const answerOf = (scene: OffsideScene): VarCall => (scene.isOffside ? 'offside' : scene.outcome);

export const SCENE_ROUNDS = 10;
/** The play runs this long, and the review stays on its last frame. */
export const PLAY_MS = 3000;
/** After the pass, the shot, save or miss takes this long before the review freezes. */
export const FOLLOW_MS = 2000;
/** The time given to call it once the replay is frozen. */
export const DECIDE_MS = 5000;
/** The last frame of the play, which is the moment the pass arrives: the review stays here. */
export const PASS_AT = 1;
/** How far through the play the pass leaves the carrier's foot. */
export const RELEASE_AT = 0.8;
/** The target is at least this far either side of the line, so no call is a coin flip. */
const MARGIN = 3;

const OUTCOMES: readonly Outcome[] = ['goal', 'corner', 'goalKick'];

const between = (random: RandomSource, from: number, to: number): number => from + random() * (to - from);

const CLUB_IDS = Object.keys(CLUBS) as ClubId[];

/** Two clubs whose shirts are easy to tell apart. */
const pickTeams = (random: RandomSource): [ClubId, ClubId] => {
  for (;;) {
    const home = CLUB_IDS[Math.floor(random() * CLUB_IDS.length)] as ClubId;
    const away = CLUB_IDS[Math.floor(random() * CLUB_IDS.length)] as ClubId;
    if (CLUBS[home].colours[0] !== CLUBS[away].colours[0] && CLUBS[home].colours[0] !== CLUBS[away].colours[1] && home !== away)
      return [home, away];
  }
};

export const buildScene = (random: RandomSource): OffsideScene => {
  const [home, away] = pickTeams(random);
  const keeper: Spot = { depth: 2, width: 30 };
  const defenders: Spot[] = [keeper];
  const lineDepth = between(random, 12, 30);
  // The second-last defender, then two more behind the line, deeper up the pitch.
  defenders.push({ depth: lineDepth, width: between(random, 10, 50) });
  defenders.push({ depth: lineDepth + between(random, 3, 12), width: between(random, 5, 55) });
  defenders.push({ depth: lineDepth + between(random, 6, 16), width: between(random, 5, 55) });
  const isOffside = random() < 0.5;
  const gap = between(random, MARGIN, 8);
  const target: Spot = {
    depth: isOffside ? lineDepth - gap : lineDepth + gap,
    width: between(random, 8, 52),
  };
  const carrier: Spot = { depth: Math.max(target.depth, lineDepth) + between(random, 8, 18), width: between(random, 8, 52) };
  const attackers: Spot[] = [
    { depth: lineDepth + between(random, 2, 10), width: between(random, 6, 54) },
    { depth: lineDepth + between(random, 6, 18), width: between(random, 6, 54) },
  ];
  const runs: Runs = {
    defenders: defenders.map((_, index) => (index === 0 ? 0 : between(random, -2, 3))),
    attackers: attackers.map(() => between(random, 8, 16)),
    carrier: between(random, 4, 10),
    target: between(random, 4, 8),
  };
  const outcome = OUTCOMES[Math.floor(random() * OUTCOMES.length)] as Outcome;
  const isLow = random() < 0.5;
  const aim = outcome === 'goal' ? between(random, 22, 38) : isLow ? between(random, 8, 13) : between(random, 47, 52);
  return {
    direction: random() < 0.5 ? 'left' : 'right',
    home,
    away,
    attacking: random() < 0.5 ? 'home' : 'away',
    score: [Math.floor(random() * 3), Math.floor(random() * 3)],
    minute: 10 + Math.floor(random() * 78),
    runs,
    defenders,
    attackers,
    carrier,
    target,
    line: lineDepth,
    isOffside,
    outcome,
    aim,
  };
};
