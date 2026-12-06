import type { Fixture } from '@hunch/types';

export type LiveSections = {
  readonly live: readonly Fixture[];
  readonly upcoming: readonly Fixture[];
  readonly finished: readonly Fixture[];
};

const byKickoffAscending = (a: Fixture, b: Fixture): number =>
  Date.parse(a.kickoffAt) - Date.parse(b.kickoffAt);

/** Live matches first, then the next kick-offs, then results with the latest first. */
export const groupLive = (fixtures: readonly Fixture[], league: string | null): LiveSections => {
  const shown = league === null ? fixtures : fixtures.filter((fixture) => fixture.league === league);
  return {
    live: shown.filter((fixture) => fixture.status.kind === 'live').sort(byKickoffAscending),
    upcoming: shown.filter((fixture) => fixture.status.kind === 'scheduled').sort(byKickoffAscending),
    finished: shown
      .filter((fixture) => fixture.status.kind === 'finished')
      .sort((a, b) => byKickoffAscending(b, a)),
  };
};
