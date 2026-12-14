import { describe, expect, it } from 'vitest';
import { completeTag, splitMentions, tagBeingTyped } from './mentions';

describe('tagging', () => {
  const names = new Set(['tobi', 'ola_34']);

  it('marks only the people in the group', () => {
    expect(splitMentions('oi @Tobi and @nobody', names)).toEqual([
      { text: 'oi ', name: null },
      { text: '@Tobi', name: 'Tobi' },
      { text: ' and ', name: null },
      { text: '@nobody', name: null },
    ]);
  });

  it('sees a tag being typed at the end, but not an email address', () => {
    expect(tagBeingTyped('hello @to')).toBe('to');
    expect(tagBeingTyped('@')).toBe('');
    expect(tagBeingTyped('me@mail')).toBeNull();
    expect(tagBeingTyped('@tobi ')).toBeNull();
  });

  it('fills in the chosen name', () => {
    expect(completeTag('hello @to', 'Tobi')).toBe('hello @Tobi ');
  });
});
