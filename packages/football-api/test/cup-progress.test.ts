import { describe, expect, it } from 'vitest';
import type { ApiFixtureItem } from '../src/api-types';
import { toCupProgress } from '../src/cup-progress';

type Leg = {
  readonly round: string;
  readonly date: string;
  readonly home: [id: number, name: string];
  readonly away: [id: number, name: string];
  readonly status?: string;
  readonly goals?: [number, number];
  readonly extra?: [number, number];
  readonly pens?: [number, number];
};

const leg = (input: Leg): ApiFixtureItem => ({
  fixture: { id: 1, date: input.date, status: { short: input.status ?? 'FT', elapsed: null } },
  league: { id: 48, name: 'League Cup', season: 2026, round: input.round },
  teams: {
    home: { id: input.home[0], name: input.home[1], logo: '', winner: null },
    away: { id: input.away[0], name: input.away[1], logo: '', winner: null },
  },
  goals: { home: null, away: null },
  score: {
    halftime: { home: null, away: null },
    fulltime: { home: input.goals?.[0] ?? null, away: input.goals?.[1] ?? null },
    extratime: { home: input.extra?.[0] ?? null, away: input.extra?.[1] ?? null },
    penalty: { home: input.pens?.[0] ?? null, away: input.pens?.[1] ?? null },
  },
});

const ARS: [number, string] = [1, 'Arsenal'];
const LIV: [number, string] = [2, 'Liverpool'];
const CHE: [number, string] = [3, 'Chelsea'];
const NEW: [number, string] = [4, 'Newcastle'];

describe('toCupProgress', () => {
  it('orders rounds by date and leaves unplayed ties without a score', () => {
    const progress = toCupProgress(48, 'EFL Cup', 2026, [
      leg({ round: 'Quarter-finals', date: '2026-12-16T20:00:00Z', home: CHE, away: NEW, status: 'NS' }),
      leg({ round: 'Round of 16', date: '2026-11-01T20:00:00Z', home: ARS, away: LIV, goals: [2, 1] }),
    ]);
    expect(progress.rounds.map((round) => round.name)).toEqual(['Round of 16', 'Quarter-finals']);
    expect(progress.rounds[0]?.ties[0]).toEqual({ home: 'Arsenal', away: 'Liverpool', score: [2, 1] });
    expect(progress.rounds[1]?.ties[0]?.score).toBeNull();
  });

  it('adds extra time and names the shoot-out winner', () => {
    const progress = toCupProgress(48, 'EFL Cup', 2026, [
      leg({
        round: 'Final',
        date: '2027-03-01T15:00:00Z',
        home: ARS,
        away: LIV,
        status: 'PEN',
        goals: [1, 1],
        extra: [0, 0],
        pens: [3, 4],
      }),
    ]);
    expect(progress.rounds[0]?.ties[0]).toEqual({
      home: 'Arsenal',
      away: 'Liverpool',
      score: [1, 1],
      note: 'Liverpool 4-3 on pens',
    });
  });

  it('folds two legs into one tie, flipping the second leg to the first leg’s home side', () => {
    const progress = toCupProgress(48, 'EFL Cup', 2026, [
      leg({ round: 'Semi-finals', date: '2027-01-10T20:00:00Z', home: ARS, away: LIV, goals: [2, 0] }),
      leg({ round: 'Semi-finals', date: '2027-02-10T20:00:00Z', home: LIV, away: ARS, goals: [1, 0] }),
    ]);
    expect(progress.rounds[0]?.ties).toEqual([{ home: 'Arsenal', away: 'Liverpool', score: [2, 1] }]);
  });

  it('shows the first leg while the second is still to come', () => {
    const progress = toCupProgress(48, 'EFL Cup', 2026, [
      leg({ round: 'Semi-finals', date: '2027-01-10T20:00:00Z', home: ARS, away: LIV, goals: [2, 0] }),
      leg({ round: 'Semi-finals', date: '2027-02-10T20:00:00Z', home: LIV, away: ARS, status: 'NS' }),
    ]);
    expect(progress.rounds[0]?.ties[0]).toEqual({
      home: 'Arsenal',
      away: 'Liverpool',
      score: null,
      note: 'Leg 1: 2-0',
    });
  });

  it('collapses a league phase into one round without ties', () => {
    const progress = toCupProgress(2, 'Champions League', 2026, [
      leg({ round: 'League Stage - 1', date: '2026-09-15T20:00:00Z', home: ARS, away: LIV, goals: [1, 0] }),
      leg({ round: 'League Stage - 2', date: '2026-10-01T20:00:00Z', home: CHE, away: NEW, goals: [1, 0] }),
      leg({ round: 'Round of 16', date: '2027-03-01T20:00:00Z', home: ARS, away: CHE, status: 'NS' }),
    ]);
    expect(progress.rounds.map((round) => round.name)).toEqual(['League phase', 'Round of 16']);
    expect(progress.rounds[0]).toEqual({ name: 'League phase', ties: [], complete: true });
  });
});
