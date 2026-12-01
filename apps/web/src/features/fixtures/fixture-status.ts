import type { Fixture } from '@hunch/types';
import { formatKickoff } from '@/lib/format';

export const hasStarted = (fixture: Fixture): boolean => fixture.status.kind !== 'scheduled';

/** "FT", "52′ live", or the kick-off time. */
export const statusLabel = (fixture: Fixture): string => {
  switch (fixture.status.kind) {
    case 'finished':
      return 'FT';
    case 'live':
      return `${fixture.status.minute}′ live`;
    case 'scheduled':
      return formatKickoff(fixture.kickoffAt);
    default:
      return assertNever(fixture.status);
  }
};

/** "2–1", or null before kick-off. */
export const scoreLabel = (fixture: Fixture): string | null =>
  fixture.status.kind === 'scheduled' ? null : `${fixture.status.score[0]}–${fixture.status.score[1]}`;

const assertNever = (value: never): never => {
  throw new Error(`Unhandled fixture status: ${JSON.stringify(value)}`);
};
