import { describe, expect, it } from 'vitest';
import { COMPETITION_GROUPS, cupStageLabel, teamsStillIn, tieWinner } from './competitions';

const cupNamed = (name: string) => {
  const cup = COMPETITION_GROUPS.flatMap((group) => group.cups).find((option) => option.name === name);
  if (!cup) throw new Error(`no cup ${name}`);
  return cup;
};

describe('cup progress', () => {
  it('sits on the first round with a tie still to play', () => {
    expect(cupStageLabel(cupNamed('EFL Cup'))).toBe('Quarter-finals');
    expect(cupStageLabel(cupNamed('Copa del Rey'))).toBe('Round of 32');
  });

  it('names the winner of a level tie from its note', () => {
    expect(tieWinner({ home: 'Newcastle', away: 'Fulham', score: [1, 1], note: 'Newcastle 4-3 on pens' })).toBe(
      'Newcastle',
    );
    expect(tieWinner({ home: 'A', away: 'B', score: [1, 1], note: 'B 5-4 on pens' })).toBe('B');
  });

  it('lists who is still in the current round', () => {
    expect(teamsStillIn(cupNamed('EFL Cup'))).toEqual(['Chelsea', 'Newcastle', 'Arsenal', 'Liverpool']);
  });
});
