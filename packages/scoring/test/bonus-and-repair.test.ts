import { describe, expect, it } from 'vitest';
import { bonusFor, bonusLabel, repairableStreak } from '../src';

describe('bonusFor', () => {
  it('pays no bonus on most rolls and more on lucky ones', () => {
    expect(bonusFor(10, 0)).toEqual({ bonus: 0, label: null });
    expect(bonusFor(10, 0.7)).toEqual({ bonus: 5, label: 'Nice bonus' });
    expect(bonusFor(10, 0.9)).toEqual({ bonus: 10, label: 'Double up' });
    expect(bonusFor(10, 0.999)).toEqual({ bonus: 30, label: 'Jackpot' });
  });

  it('names the tier from what was paid', () => {
    expect(bonusLabel(10, 0)).toBeNull();
    expect(bonusLabel(10, 10)).toBe('Double up');
  });
});

describe('repairableStreak', () => {
  const broken = { days: 5, brokenOn: '2026-12-14' };
  it('can be repaired on the day it broke and the day after', () => {
    expect(repairableStreak(broken, '2026-12-14')).toEqual(broken);
    expect(repairableStreak(broken, '2026-12-15')).toEqual(broken);
    expect(repairableStreak(broken, '2026-12-16')).toBeNull();
  });

  it('ignores short streaks and nothing broken', () => {
    expect(repairableStreak({ days: 2, brokenOn: '2026-12-14' }, '2026-12-14')).toBeNull();
    expect(repairableStreak(null, '2026-12-14')).toBeNull();
  });
});
