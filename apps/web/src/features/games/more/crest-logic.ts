import type { RandomSource } from '@hunch/markets';
import { hasLogo } from './club-logo';
import { CLUBS, type ClubId } from './players';

export const PAIRS = 8;

export type Card = { readonly id: number; readonly club: ClubId };

export const buildDeck = (random: RandomSource): Card[] => {
  // Only clubs whose real logo we hold, so every card is a recognisable badge.
  const ids = (Object.keys(CLUBS) as ClubId[]).filter((id) => hasLogo(CLUBS[id].name));
  const picked: ClubId[] = [];
  const pool = [...ids];
  while (picked.length < PAIRS) picked.push(...pool.splice(Math.floor(random() * pool.length), 1));
  const deck = [...picked, ...picked];
  for (let index = deck.length - 1; index > 0; index--) {
    const swap = Math.floor(random() * (index + 1));
    [deck[index], deck[swap]] = [deck[swap] as ClubId, deck[index] as ClubId];
  }
  return deck.map((club, id) => ({ id, club }));
};

/** Eight moves is perfect and scores 10; every extra move costs a point. */
export const crestScore = (moves: number): number => Math.max(0, 10 - Math.max(0, moves - PAIRS));
