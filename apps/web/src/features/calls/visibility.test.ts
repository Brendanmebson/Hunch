import type { Fixture, Group } from '@hunch/types';
import { describe, expect, it } from 'vitest';
import { canSeeGroupCall } from './visibility';

const group = { hideUntilPick: true } as Group;
const sundayMatch = {
  kickoffAt: '2026-12-20T15:00:00Z',
  lockAt: '2026-12-19T15:00:00Z',
  status: { kind: 'scheduled' },
} as Fixture;

describe('canSeeGroupCall', () => {
  it('stays hidden from someone who has not picked while picks are open', () => {
    expect(canSeeGroupCall(group, sundayMatch, undefined, new Date('2026-12-19T14:00:00Z'))).toBe(false);
  });

  it('opens to everyone once picks close, even before that match kicks off', () => {
    expect(canSeeGroupCall(group, sundayMatch, undefined, new Date('2026-12-19T16:00:00Z'))).toBe(true);
  });

  it('opens to someone who has picked', () => {
    expect(canSeeGroupCall(group, sundayMatch, { '1x2': 'H' }, new Date('2026-12-19T14:00:00Z'))).toBe(true);
  });
});
