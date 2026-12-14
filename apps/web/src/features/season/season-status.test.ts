import type { SeasonLeague } from '@hunch/types';
import { describe, expect, it } from 'vitest';
import { closesLabel, seasonStatus } from './season-status';

const CLOSES = '2027-01-04T00:00:00+01:00';
const league: SeasonLeague = {
  league: 'Serie A',
  clubs: [],
  contenders: { goldenBoot: [], topAssist: [], goldenGlove: [] },
  relegationPlaces: 3,
  closesAt: CLOSES,
};

describe('season prediction deadline', () => {
  it('reads as 12am on 4 January in Lagos', () => {
    expect(closesLabel(CLOSES)).toBe('4 January, 12am');
  });

  it('counts down the days while open', () => {
    expect(seasonStatus([league], Date.parse('2026-12-14T09:00:00+01:00'))).toMatchObject({
      isClosed: false,
      daysLeft: 21,
    });
  });

  it('closes on the stroke of midnight', () => {
    expect(seasonStatus([league], Date.parse(CLOSES) - 1).isClosed).toBe(false);
    expect(seasonStatus([league], Date.parse(CLOSES)).isClosed).toBe(true);
  });
});
