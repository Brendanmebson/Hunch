import { describe, expect, it } from 'vitest';
import { APP_TABS, isTabActive } from './tabs';

const activeLabel = (pathname: string) => APP_TABS.find((tab) => isTabActive(tab, pathname))?.label ?? null;

describe('isTabActive', () => {
  it.each([
    ['/today', 'Today'],
    ['/match/che-avl', 'Today'],
    ['/home', 'Home'],
    ['/group/CHU-3MD', 'Home'],
    ['/groups', 'Home'],
    ['/table', 'Home'],
    ['/leagues', 'Leagues'],
    ['/slips', 'Hunch Slips'],
    ['/season', null],
    ['/shop', null],
    ['/todayish', null],
  ])('%s → %s', (pathname, label) => {
    expect(activeLabel(pathname)).toBe(label);
  });
});
