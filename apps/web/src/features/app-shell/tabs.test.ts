import { describe, expect, it } from 'vitest';
import { APP_TABS, isTabActive } from './tabs';

const activeLabel = (pathname: string) => APP_TABS.find((tab) => isTabActive(tab, pathname))?.label ?? null;

describe('isTabActive', () => {
  it.each([
    ['/today', 'Today'],
    ['/match/che-avl', 'Today'],
    ['/group/CHU-3MD', 'Groups'],
    ['/groups', 'Groups'],
    ['/table', 'Table'],
    ['/shop', null],
    ['/todayish', null],
  ])('%s → %s', (pathname, label) => {
    expect(activeLabel(pathname)).toBe(label);
  });
});
