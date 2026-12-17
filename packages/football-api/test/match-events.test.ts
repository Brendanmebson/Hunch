import { describe, expect, it } from 'vitest';
import { toMatchEvents } from '../src';
import type { ApiEvent, ApiFixtureDetail } from '../src/api-types';

const event = (teamId: number, type: string, detail: string, elapsed: number, player: string, other?: string): ApiEvent => ({
  time: { elapsed, extra: null },
  team: { id: teamId },
  player: { id: 1, name: player },
  assist: { id: null, name: other ?? null },
  type,
  detail,
});

const match = (events?: readonly ApiEvent[]): ApiFixtureDetail =>
  ({
    teams: { home: { id: 1 }, away: { id: 2 } },
    goals: { home: 1, away: 0 },
    ...(events ? { events } : {}),
  }) as unknown as ApiFixtureDetail;

describe('toMatchEvents', () => {
  it('lists goals, cards and substitutions in minute order', () => {
    const events = toMatchEvents(
      match([
        event(2, 'subst', 'Substitution 1', 60, 'Off Man', 'On Man'),
        event(1, 'Goal', 'Normal Goal', 23, 'Palmer'),
        event(2, 'Card', 'Yellow Card', 40, 'Rudiger'),
        event(1, 'Card', 'Red Card', 80, 'Silva'),
      ]),
    );
    expect(events?.map((e) => [e.minute, e.side, e.kind, e.player, e.other])).toEqual([
      [23, 'H', 'goal', 'Palmer', null],
      [40, 'A', 'yellow', 'Rudiger', null],
      [60, 'A', 'sub', 'Off Man', 'On Man'],
      [80, 'H', 'red', 'Silva', null],
    ]);
  });

  it('is null when the feed sent no events', () => {
    expect(toMatchEvents(match())).toBeNull();
  });
});
