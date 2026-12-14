/// <reference types="node" />
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { maxSeasonPoints, SEASON_POINTS } from '../src';

/** The database adds the points up with its own copy of them. This fails if they drift. */
const sql = readFileSync(
  new URL('../../../supabase/migrations/20261225000000_season_points.sql', import.meta.url),
  'utf8',
);

describe('season points', () => {
  it('adds every call that can come in', () => {
    expect(maxSeasonPoints([{ relegationPlaces: 3 }, { relegationPlaces: 2 }])).toBe(1060);
  });

  it('matches the database', () => {
    for (const [name, points] of Object.entries(SEASON_POINTS))
      expect(sql).toContain(`${points} /* ${name} */`);
  });
});
