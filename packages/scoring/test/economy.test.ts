import { describe, expect, it } from 'vitest';
import { badgesFor, COIN_PACKS, coinPackBonusPercent, nextStreak, rewardRows } from '../src';

describe('rewardRows', () => {
  const rows = rewardRows({
    checkedInToday: false,
    playedToday: true,
    streakDays: 2,
    claimedIds: ['right-get-sev'],
    settledMatches: [
      { fixtureId: 'che-avl', title: 'Chelsea v Aston Villa', rightPicks: 4 },
      { fixtureId: 'get-sev', title: 'Getafe v Sevilla', rightPicks: 1 },
      { fixtureId: 'xyz', title: 'Nobody v Anybody', rightPicks: 0 },
    ],
  });

  it('lists rewards in the prototype order', () => {
    expect(rows.map((row) => row.id)).toEqual([
      'check-in',
      'right-che-avl',
      'right-get-sev',
      'right-xyz',
      'streak-bonus',
      'invite',
      'season',
    ]);
  });

  it('pays 3 coins a right pick and only once', () => {
    expect(rows.find((row) => row.id === 'right-che-avl')).toMatchObject({ coins: 12, status: 'available' });
    expect(rows.find((row) => row.id === 'right-get-sev')?.status).toBe('claimed');
    expect(rows.find((row) => row.id === 'right-xyz')?.status).toBe('not_yet');
  });

  it('holds the streak bonus until day 3 and keeps the season reward locked', () => {
    expect(rows.find((row) => row.id === 'streak-bonus')?.status).toBe('not_yet');
    expect(rows.find((row) => row.id === 'season')?.status).toBe('locked');
  });

  it('says "Back tomorrow" after checking in', () => {
    expect(
      rewardRows({
        checkedInToday: true,
        playedToday: true,
        streakDays: 3,
        claimedIds: [],
        settledMatches: [],
      })[0],
    ).toMatchObject({
      status: 'not_yet',
      note: 'Back tomorrow',
    });
  });
});

describe('nextStreak', () => {
  it('grows on consecutive days and on the first check-in', () => {
    expect(nextStreak({ streakDays: 2, daysSinceLastCheckIn: 1, shields: 0 })).toEqual({
      streakDays: 3,
      usedShield: false,
    });
    expect(nextStreak({ streakDays: 2, daysSinceLastCheckIn: null, shields: 0 })).toEqual({
      streakDays: 3,
      usedShield: false,
    });
  });

  it('spends a shield to survive a missed day, otherwise resets', () => {
    expect(nextStreak({ streakDays: 5, daysSinceLastCheckIn: 3, shields: 1 })).toEqual({
      streakDays: 6,
      usedShield: true,
    });
    expect(nextStreak({ streakDays: 5, daysSinceLastCheckIn: 3, shields: 0 })).toEqual({
      streakDays: 1,
      usedShield: false,
    });
  });
});

describe('badgesFor', () => {
  it('tracks progress up to each target', () => {
    const badges = badgesFor({ matchesPicked: 2, streakDays: 3, itemsOwned: 7 });
    expect(badges.map((badge) => [badge.id, badge.progress, badge.isEarned])).toEqual([
      ['first-slip', 1, true],
      ['regular', 2, false],
      ['on-a-run', 3, true],
      ['collector', 5, true],
      ['season-ticket', 2, false],
      ['streak-master', 3, false],
      ['wardrobe', 7, false],
      ['hot-hand', 0, false],
      ['unbeaten', 0, false],
      ['streak-legend', 3, false],
      ['halfway', 0, false],
      ['pass-champion', 0, false],
      ['pro-member', 0, false],
    ]);
  });

  it('counts runs, pass tiers and Pro for the newer badges', () => {
    const badges = badgesFor({
      matchesPicked: 0,
      streakDays: 0,
      itemsOwned: 0,
      bestRun: 6,
      passTier: 10,
      isPro: true,
    });
    const earned = badges.filter((badge) => badge.isEarned).map((badge) => badge.id);
    expect(earned).toEqual(['hot-hand', 'halfway', 'pass-champion', 'pro-member']);
  });
});

describe('coin packs', () => {
  it('show the same bonus labels as the prototype', () => {
    expect(COIN_PACKS.map((pack) => coinPackBonusPercent(pack.coins, pack.priceNaira))).toEqual([
      0, 12, 20, 28,
    ]);
  });
});

describe('check-in', () => {
  it('waits until the player has done something today', () => {
    const [checkIn] = rewardRows({
      checkedInToday: false,
      playedToday: false,
      streakDays: 2,
      claimedIds: [],
      settledMatches: [],
    });
    expect(checkIn).toMatchObject({ status: 'not_yet', note: 'Play first' });
  });
});
