import { describe, expect, it } from 'vitest';
import { savedPhotoUrl, withPlayerPhotos } from './saved-photo';

describe('saved player photos', () => {
  it('finds a squad player by name, however the feed spells the club', () => {
    expect(savedPhotoUrl('Erling Haaland', 'Manchester City')).toContain('Erling+Haaland');
    expect(savedPhotoUrl('E. Haaland', 'Man City')).toContain('Erling+Haaland');
  });

  it('gives nothing rather than another player’s face', () => {
    expect(savedPhotoUrl('E. Haaland', 'Arsenal')).toBeNull();
    expect(savedPhotoUrl('John Smith', 'Man City')).toBeNull();
  });
});

describe('squad players on a match', () => {
  it('gives everyone a photo address and the number on the club’s list', () => {
    const player = { id: '1', name: 'Jonas Wind', shirt: null, photoUrl: null };
    const fixture = {
      home: { name: 'SL Benfica' },
      away: { name: 'Braga' },
      squads: { home: [player], away: [] },
    } as unknown as Parameters<typeof withPlayerPhotos>[0];
    const [dressed] =
      withPlayerPhotos(fixture, { home: [{ name: 'J. Wind', number: 23 }], away: [] }).squads?.home ?? [];
    expect(dressed?.shirt).toBe('23');
    expect(dressed?.photoUrl).toContain('Jonas+Wind');
  });
});
