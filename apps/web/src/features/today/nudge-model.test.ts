import { seedFixtures } from '@hunch/supabase';
import type { Fixture } from '@hunch/types';
import { describe, expect, it } from 'vitest';
import { closingSoon, formatMinutesLeft } from './nudge-model';

const now = new Date('2026-12-05T12:00:00Z');
const base = seedFixtures(now).find((fixture) => fixture.status.kind === 'scheduled');
if (!base) throw new Error('The seed needs a scheduled fixture');

// Seed matches have no matchweek deadline, so each one closes at its own kick-off.
const { lockAt: _unused, ...unlocked } = base;
const fixtureAt = (id: string, minutesAhead: number): Fixture => ({
  ...unlocked,
  id,
  kickoffAt: new Date(now.getTime() + minutesAhead * 60_000).toISOString(),
  status: { kind: 'scheduled' },
});

describe('closingSoon', () => {
  const soon = fixtureAt('soon', 40);
  const later = fixtureAt('later', 90);
  const far = fixtureAt('far', 600);

  it('finds the next unpicked match closing within three hours', () => {
    expect(closingSoon([later, soon, far], {}, now)).toMatchObject({
      fixture: { id: 'soon' },
      minutesLeft: 40,
      othersUnpicked: 2,
    });
  });

  it('skips matches the player has already called', () => {
    expect(closingSoon([soon, later], { soon: { '1x2': 'H' } }, now)?.fixture.id).toBe('later');
  });

  it('says nothing when the next unpicked match is hours away', () => {
    expect(closingSoon([far], {}, now)).toBeNull();
  });
});

describe('formatMinutesLeft', () => {
  it('reads naturally', () => {
    expect(formatMinutesLeft(42)).toBe('42 min');
    expect(formatMinutesLeft(125)).toBe('2 h 5 min');
    expect(formatMinutesLeft(120)).toBe('2 h');
  });
});
