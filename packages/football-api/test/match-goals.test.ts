import { describe, expect, it } from 'vitest';
import { toMatchGoals } from '../src';
import type { ApiEvent, ApiFixtureDetail } from '../src/api-types';

const event = (
  teamId: number,
  name: string | null,
  elapsed: number,
  detail = 'Normal Goal',
  extra: number | null = null,
): ApiEvent => ({
  time: { elapsed, extra },
  team: { id: teamId },
  player: { id: 1, name },
  assist: { id: null, name: null },
  type: 'Goal',
  detail,
});

const match = (home: number, away: number, events?: readonly ApiEvent[]): ApiFixtureDetail =>
  ({
    teams: { home: { id: 1 }, away: { id: 2 } },
    goals: { home, away },
    ...(events ? { events } : {}),
  }) as unknown as ApiFixtureDetail;

describe('toMatchGoals', () => {
  it('lists every goal with scorer and minute, in order', () => {
    const goals = toMatchGoals(match(1, 1, [event(2, 'Jackson', 67), event(1, 'Palmer', 23)]));
    expect(goals).toEqual([
      { side: 'H', minute: 23, extra: null, scorer: 'Palmer', kind: 'goal' },
      { side: 'A', minute: 67, extra: null, scorer: 'Jackson', kind: 'goal' },
    ]);
  });

  it('marks penalties, keeps stoppage time and skips missed penalties', () => {
    const goals = toMatchGoals(
      match(1, 0, [event(1, 'Salah', 45, 'Penalty', 2), event(1, 'Nunez', 50, 'Missed Penalty')]),
    );
    expect(goals).toEqual([{ side: 'H', minute: 45, extra: 2, scorer: 'Salah', kind: 'penalty' }]);
  });

  it('gives an own goal to the side the score says it counted for', () => {
    // Filed under the away team, but the score is 1-0 to the home side.
    expect(toMatchGoals(match(1, 0, [event(2, 'Silva', 30, 'Own Goal')]))?.[0]).toMatchObject({
      side: 'H',
      kind: 'own-goal',
    });
    expect(toMatchGoals(match(0, 1, [event(2, 'Silva', 30, 'Own Goal')]))?.[0]).toMatchObject({ side: 'A' });
  });

  it('drops penalty-shootout kicks beyond the score', () => {
    const goals = toMatchGoals(
      match(1, 1, [
        event(1, 'A', 35),
        event(2, 'B', 62),
        event(1, 'C', 92, 'Penalty'),
        event(2, 'D', 95, 'Penalty'),
      ]),
    );
    expect(goals?.map((goal) => goal.scorer)).toEqual(['A', 'B']);
  });

  it('accepts event team ids saved before a second-provider match was shifted', () => {
    const shifted = {
      teams: { home: { id: 1_000_000_010 }, away: { id: 1_000_000_020 } },
      goals: { home: 1, away: 0 },
      events: [event(10, 'Home Scorer', 12)],
    } as unknown as ApiFixtureDetail;
    expect(toMatchGoals(shifted)?.[0]?.side).toBe('H');
  });

  it('is null when the feed sent no events, and empty for a goalless match with events', () => {
    expect(toMatchGoals(match(0, 0))).toBeNull();
    expect(toMatchGoals(match(0, 0, []))).toEqual([]);
  });
});
