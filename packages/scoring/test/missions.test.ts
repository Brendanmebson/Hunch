/// <reference types="node" />
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { missionRows, MISSIONS, weekStartOf, type MissionCounts } from '../src';

const NOTHING: MissionCounts = {
  today: { matchesPicked: 0, messagesSent: 0, gamesPlayed: 0 },
  week: { matchesPicked: 0, rightPicks: 0, gameDays: 0 },
  ever: {
    matchesPicked: 0,
    privateGroups: 0,
    seasonPicks: 0,
    hasClub: 0,
    bestPenalties: 0,
    bestKeepyUps: 0,
  },
};

const sql = readFileSync(
  new URL('../../../supabase/migrations/20261213000000_missions.sql', import.meta.url),
  'utf8',
);

describe('missions', () => {
  it('starts weeks on Monday', () => {
    expect(weekStartOf('2026-12-13')).toBe('2026-12-07');
    expect(weekStartOf('2026-12-14')).toBe('2026-12-14');
  });

  it('claims daily, weekly and one-off missions under their own period', () => {
    const rows = missionRows({
      counts: { ...NOTHING, today: { ...NOTHING.today, matchesPicked: 3 } },
      claimedIds: [],
      today: '2026-12-13',
    });
    expect(rows.find((row) => row.claimId === 'mission:d-pick:2026-12-13')).toMatchObject({
      status: 'available',
      progress: 1,
    });
    expect(rows.map((row) => row.claimId)).toContain('mission:w-calls:2026-12-07');
    expect(rows.map((row) => row.claimId)).toContain('mission:s-club:once');
  });

  it('keeps a claimed mission claimed', () => {
    const [first] = missionRows({
      counts: NOTHING,
      claimedIds: ['mission:d-pick:2026-12-13'],
      today: '2026-12-13',
    });
    expect(first?.status).toBe('claimed');
  });

  it('matches the targets and amounts in the database', () => {
    for (const { id, kind, target, coins } of MISSIONS) {
      expect(sql).toMatch(new RegExp(`\\('${id}', '${kind}', '\\w+', '\\w+', ${target}, ${coins}\\)`));
    }
  });
});
