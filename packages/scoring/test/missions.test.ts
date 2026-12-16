/// <reference types="node" />
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { GAME_IDS, GAME_RULES, gameQuestsFor, missionRows, MISSIONS, weekStartOf, type MissionCounts } from '../src';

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

  it('asks for two different random games a day, the same for everyone, and varies by day', () => {
    const seen = new Set<string>();
    for (let day = 1; day <= 40; day++) {
      const date = new Date(Date.UTC(2026, 11, day)).toISOString().slice(0, 10);
      const [first, second] = gameQuestsFor(date);
      expect(gameQuestsFor(date)).toEqual([first, second]);
      expect(first).not.toBe(second);
      seen.add(`${first}`);
      seen.add(`${second}`);
    }
    expect(seen.size).toBeGreaterThan(GAME_IDS.length / 2);
  });

  it('shows game quests only where the day’s scores are known, and pays them once the target is reached', () => {
    expect(missionRows({ counts: NOTHING, claimedIds: [], today: '2026-12-16' }).filter((row) => row.claimId.includes(':d-game-'))).toEqual([]);
    const [game] = gameQuestsFor('2026-12-16');
    if (!game) throw new Error('no quest');
    const rows = missionRows({
      counts: { ...NOTHING, today: { ...NOTHING.today, gameBests: { [game]: GAME_RULES[game].coinTarget } } },
      claimedIds: [],
      today: '2026-12-16',
    });
    const quests = rows.filter((row) => row.claimId.includes(':d-game-'));
    expect(quests).toHaveLength(2);
    expect(quests.find((row) => row.claimId === `mission:d-game-${game}:2026-12-16`)?.status).toBe('available');
    expect(quests.filter((row) => row.status === 'in_progress')).toHaveLength(1);
  });

  it('matches the targets and amounts in the database', () => {
    for (const { id, kind, target, coins } of MISSIONS) {
      expect(sql).toMatch(new RegExp(`\\('${id}', '${kind}', '\\w+', '\\w+', ${target}, ${coins}\\)`));
    }
  });
});
