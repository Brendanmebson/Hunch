import { describe, expect, it } from 'vitest';
import { countVisit, isPromptDue, markPrompted } from './visit-count';

const memory = (): Storage => {
  const values = new Map<string, string>();
  return {
    get length() {
      return values.size;
    },
    clear: () => values.clear(),
    getItem: (key) => values.get(key) ?? null,
    key: (index) => [...values.keys()][index] ?? null,
    removeItem: (key) => void values.delete(key),
    setItem: (key, value) => void values.set(key, value),
  };
};

describe('the reminder pop-up', () => {
  it('counts each tab once', () => {
    const local = memory();
    const tab = memory();
    expect(countVisit(local, tab)).toBe(1);
    expect(countVisit(local, tab)).toBe(1);
    expect(countVisit(local, memory())).toBe(2);
  });

  it('is due from the third visit, and only until it has been shown', () => {
    const local = memory();
    expect(isPromptDue(countVisit(local, memory()), local)).toBe(false);
    expect(isPromptDue(countVisit(local, memory()), local)).toBe(false);
    expect(isPromptDue(countVisit(local, memory()), local)).toBe(true);
    markPrompted(local);
    expect(isPromptDue(countVisit(local, memory()), local)).toBe(false);
  });
});
