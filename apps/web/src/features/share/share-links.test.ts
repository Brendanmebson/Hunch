import { describe, expect, it } from 'vitest';
import {
  cardFromParams,
  cardImagePath,
  clip,
  inviteLink,
  resultCard,
  resultLink,
  resultMessage,
} from './share-links';

describe('share links', () => {
  it('trims long text with an ellipsis and squashes whitespace', () => {
    expect(clip('  a   b ', 10)).toBe('a b');
    expect(clip('abcdefghij', 5)).toBe('abcd…');
  });

  it('builds the invite link with the group name', () => {
    expect(inviteLink('https://hunch.app', 'CHU-3MD', 'Estate Ballers')).toBe(
      'https://hunch.app/invite/CHU-3MD?g=Estate+Ballers',
    );
  });

  it('describes a settled slip', () => {
    const card = resultCard({ right: 3, counted: 3, match: 'Liverpool v Man City', points: 12 });
    expect(card).toEqual({ headline: 'I called 3 of 3', sub: 'Liverpool v Man City', badge: '+12 points', kind: 'result' });
    expect(resultMessage(card, 'https://x.test/share')).toContain('I called 3 of 3 on Liverpool v Man City');
  });

  it('round-trips a card through its link, and cuts what is too long', () => {
    const card = resultCard({ right: 1, counted: 2, match: 'x'.repeat(200), points: 4 });
    const params = Object.fromEntries(new URL(resultLink('https://hunch.app', card)).searchParams);
    const back = cardFromParams(params);
    expect(back.sub.length).toBeLessThanOrEqual(64);
    expect(cardImagePath(back)).toMatch(/^\/api\/og\?h=/);
  });

  it('falls back to the default headline when a link has none', () => {
    expect(cardFromParams({}).headline).toBe('Call every match with your group');
  });
});
