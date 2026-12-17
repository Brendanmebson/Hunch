import { describe, expect, it } from 'vitest';
import { createHybridClient, toMatchGoals } from '../src';
import type { FootballClient } from '../src/client';

const OFFSET = 1_000_000_000;

const secondary = {
  fixtureById: async () => ({
    fixture: { id: 7 },
    teams: { home: { id: 10 }, away: { id: 20 } },
    goals: { home: 1, away: 0 },
    events: [
      {
        time: { elapsed: 12, extra: null },
        team: { id: 10 },
        player: { id: 1, name: 'Home Scorer' },
        assist: { id: null, name: null },
        type: 'Goal',
        detail: 'Normal Goal',
      },
    ],
    statistics: [{ team: { id: 10 }, statistics: [] }],
  }),
} as unknown as FootballClient;

describe('createHybridClient', () => {
  it('moves a second-provider match’s events with its teams, so goals land on the right side', async () => {
    const client = createHybridClient({} as FootballClient, secondary);
    const detail = await client.fixtureById(OFFSET + 7, 'Africa/Lagos');
    expect(detail?.teams.home.id).toBe(OFFSET + 10);
    expect(detail?.events?.[0]?.team.id).toBe(OFFSET + 10);
    expect(detail?.statistics?.[0]?.team.id).toBe(OFFSET + 10);
    expect(detail && toMatchGoals(detail)?.[0]).toMatchObject({ side: 'H', scorer: 'Home Scorer' });
  });
});
