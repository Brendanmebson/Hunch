import { describe, expect, it } from 'vitest';
import { saveSummary } from './save-summary';

describe('saveSummary', () => {
  it('reports each kind of result in its own sentence', () => {
    expect(
      saveSummary([
        { status: 'saved', fixtureId: 'a' },
        { status: 'saved', fixtureId: 'b' },
        { status: 'locked', fixtureId: 'c' },
        { status: 'contradicts', fixtureId: 'd' },
        { status: 'unknown_fixture', fixtureId: 'e' },
      ]),
    ).toBe(
      'Saved 2 matches. The group calls now include you. 1 match kicked off first, so those picks weren’t saved. 1 match still has picks that contradict each other. 1 match is no longer listed, so it was removed.',
    );
  });

  it('says nothing for an empty result', () => {
    expect(saveSummary([])).toBe('');
  });
});
