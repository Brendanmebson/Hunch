import { describe, expect, it } from 'vitest';
import { accuracyByCategory, hitRate, overallAccuracy } from './accuracy';

const calls = [
  { marketKey: '1x2', isRight: true },
  { marketKey: '1x2', isRight: false },
  { marketKey: 'gone', isRight: true },
];

describe('call accuracy', () => {
  it('counts overall and per category, busiest first', () => {
    expect(overallAccuracy(calls)).toEqual({ right: 2, total: 3 });
    expect(accuracyByCategory(calls, new Map([['1x2', { category: 'Result' }]]))).toEqual([
      { category: 'Result', right: 1, total: 2 },
      { category: 'Other', right: 1, total: 1 },
    ]);
  });

  it('is zero with nothing settled', () => {
    expect(hitRate(overallAccuracy([]))).toBe(0);
  });
});
