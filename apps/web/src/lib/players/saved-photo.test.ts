import { describe, expect, it } from 'vitest';
import { savedPhotoUrl } from './saved-photo';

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
