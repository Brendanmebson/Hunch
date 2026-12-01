import type { Goal, Outcome } from '@hunch/types';
import type { SimulatedFixture } from '../src';

export const LEAGUE_FIXTURE: SimulatedFixture = {
  id: 'che-avl',
  home: { name: 'Chelsea', colour: '#034694' },
  away: { name: 'Aston Villa', colour: '#670e36' },
  homeRate: 1.7,
  awayRate: 1.2,
  isCup: false,
};

export const CUP_FIXTURE: SimulatedFixture = {
  id: 'pil-kwa',
  home: { name: 'Kano Pillars', colour: '#1b5fa8' },
  away: { name: 'Kwara United', colour: '#0f7a3c' },
  homeRate: 1.3,
  awayRate: 1.0,
  isCup: true,
};

/** Chelsea 2–1 Aston Villa (HT 1–0): the prototype's full-time record. */
export const CHELSEA_WIN: Outcome = {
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
};

/** Getafe 0–0 Sevilla: the prototype's goalless full-time record. */
export const GOALLESS: Outcome = {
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
};

/** A scoreline with no other details, as the contradiction check sees it. */
export const scoreline = (h1: number, a1: number, h2: number, a2: number): Outcome => ({ h1, a1, h2, a2 });

export const withGoals = (outcome: Outcome, goals: readonly Goal[]): Outcome => ({ ...outcome, goals });
