import { describe, expect, it } from 'vitest';
import { pickTeam, searchTerm } from './team-search';

describe('finding a club in the football API', () => {
  it('searches without the letters a club is only sometimes written with', () => {
    expect(searchTerm('SL Benfica')).toBe('benfica');
    expect(searchTerm('Sporting CP')).toBe('sporting');
  });

  it('takes the senior side with the same name, not a youth or reserve one', () => {
    const results = [
      { id: 1, name: 'Benfica U19' },
      { id: 2, name: 'Benfica B' },
      { id: 211, name: 'Benfica' },
    ];
    expect(pickTeam('SL Benfica', results)?.id).toBe(211);
  });

  it('takes nobody when it cannot tell which is meant', () => {
    const results = [
      { id: 1, name: 'Sporting Gijon' },
      { id: 2, name: 'Sporting Charleroi' },
    ];
    expect(pickTeam('Sporting CP', results)).toBeUndefined();
  });
});
