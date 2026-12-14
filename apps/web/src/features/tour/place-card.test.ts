import { describe, expect, it } from 'vitest';
import { layoutFor, unionOf, type Box } from './place-card';
import { TOUR_STEPS } from './tour-steps';

const phone = { width: 390, height: 800 };
const card = { width: 320, height: 240 };
const box = (top: number, height: number): Box => ({ top, left: 20, width: 100, height });

const overlaps = (spotlight: Box, cardTop: number) =>
  spotlight.top < cardTop + card.height && cardTop < spotlight.top + spotlight.height;

describe('layoutFor', () => {
  it('centres the card with nothing to point at', () => {
    expect(layoutFor(null, card, phone)).toEqual({ card: { top: 280, left: 35 }, spotlight: null });
  });

  it.each([
    ['near the top', box(80, 120)],
    ['near the bottom', box(740, 56)],
    ['taller than the space left', box(80, 900)],
  ])('keeps the card on screen and off a target %s', (_, target) => {
    const { card: at, spotlight } = layoutFor(target, card, phone);
    expect(at.top).toBeGreaterThanOrEqual(0);
    expect(at.top + card.height).toBeLessThanOrEqual(phone.height);
    expect(at.left).toBeGreaterThanOrEqual(0);
    expect(spotlight && overlaps(spotlight, at.top)).toBe(false);
  });
});

describe('unionOf', () => {
  it('wraps every box, and is null for none', () => {
    expect(unionOf([])).toBeNull();
    expect(unionOf([box(0, 10), box(30, 10)])).toEqual({ top: 0, left: 20, width: 100, height: 40 });
  });
});

describe('TOUR_STEPS', () => {
  it('stays short enough to sit through', () => {
    expect(TOUR_STEPS.length).toBeLessThanOrEqual(12);
  });

  it('starts on Home and ends on how points are worked out', () => {
    expect(TOUR_STEPS[0]?.path).toBe('/home');
    expect(TOUR_STEPS.at(-1)?.title).toContain('divisions');
  });
});
