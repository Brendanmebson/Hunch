import type { Fixture, FixtureStatus } from '@hunch/types';
import { describe, expect, it } from 'vitest';
import { groupLive } from './live-model';

const fixture = (id: string, league: string, kickoffAt: string, status: FixtureStatus): Fixture =>
  ({
    id,
    league,
    kickoffAt,
    status,
    home: { name: 'Home', colour: '#000000' },
    away: { name: 'Away', colour: '#ffffff' },
  }) as Fixture;

const fixtures = [
  fixture('upcoming-late', 'La Liga', '2026-12-05T20:00:00Z', { kind: 'scheduled' }),
  fixture('upcoming-early', 'Premier League', '2026-12-05T15:00:00Z', { kind: 'scheduled' }),
  fixture('live', 'Premier League', '2026-12-05T13:00:00Z', { kind: 'live', minute: 52, score: [1, 0] }),
  fixture('done-old', 'Premier League', '2026-12-04T15:00:00Z', {
    kind: 'finished',
    score: [2, 1],
    halfTime: [1, 0],
  }),
  fixture('done-new', 'La Liga', '2026-12-05T10:00:00Z', {
    kind: 'finished',
    score: [0, 0],
    halfTime: [0, 0],
  }),
];

describe('groupLive', () => {
  it('splits matches into live, upcoming and finished', () => {
    const sections = groupLive(fixtures, null);
    expect(sections.live.map((entry) => entry.id)).toEqual(['live']);
    expect(sections.upcoming.map((entry) => entry.id)).toEqual(['upcoming-early', 'upcoming-late']);
    expect(sections.finished.map((entry) => entry.id)).toEqual(['done-new', 'done-old']);
  });

  it('keeps only the chosen league', () => {
    const sections = groupLive(fixtures, 'La Liga');
    expect(sections.live).toEqual([]);
    expect(sections.upcoming.map((entry) => entry.id)).toEqual(['upcoming-late']);
    expect(sections.finished.map((entry) => entry.id)).toEqual(['done-new']);
  });
});
