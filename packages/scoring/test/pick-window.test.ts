import { describe, expect, it } from 'vitest';
import { isPickWindowOpen } from '../src';

const kickoffAt = '2026-11-29T15:00:00+01:00';

describe('isPickWindowOpen', () => {
  it('is open before kick-off', () => {
    expect(
      isPickWindowOpen({ kickoffAt, status: { kind: 'scheduled' } }, new Date('2026-11-29T13:59:59Z')),
    ).toBe(true);
  });

  it('closes at kick-off even if the status has not caught up', () => {
    expect(
      isPickWindowOpen({ kickoffAt, status: { kind: 'scheduled' } }, new Date('2026-11-29T14:00:00Z')),
    ).toBe(false);
  });

  it('is closed once a match is live or finished, whatever the clock says', () => {
    const early = new Date('2026-11-29T08:00:00Z');
    expect(isPickWindowOpen({ kickoffAt, status: { kind: 'live', minute: 3, score: [0, 0] } }, early)).toBe(
      false,
    );
    expect(
      isPickWindowOpen({ kickoffAt, status: { kind: 'finished', score: [1, 0], halfTime: [0, 0] } }, early),
    ).toBe(false);
  });
});
