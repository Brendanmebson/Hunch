import { describe, expect, it } from 'vitest';
import { buildGameBoard } from '../src';

const plays = [
  ...Array.from({ length: 12 }, (_, index) => ({
    playerName: `P${index}`,
    date: '2026-12-10',
    score: 20 - index,
  })),
  { playerName: 'You', date: '2026-12-09', score: 1 },
  { playerName: 'You', date: '2026-11-01', score: 99 },
];

describe('buildGameBoard', () => {
  it('shows the top ten and the player, ranked by best score in the range', () => {
    const { rows, history } = buildGameBoard(plays, '2026-12-07', 'You');
    expect(rows).toHaveLength(11);
    expect(rows.at(-1)).toMatchObject({ playerName: 'You', rank: 13, best: 1 });
    expect(history).toHaveLength(10);
    expect(history[0]?.playerName).toBe('P0');
  });

  it('counts every score for all time', () => {
    const [first] = buildGameBoard(plays, null, 'You').rows;
    expect(first).toMatchObject({ playerName: 'You', best: 99, days: 2 });
  });
});
