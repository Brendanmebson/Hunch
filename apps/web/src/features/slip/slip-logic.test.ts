import { describe, expect, it } from 'vitest';
import {
  countPicks,
  draftFor,
  removePick,
  samePicks,
  toggleBanker,
  togglePick,
  withDraft,
} from './slip-logic';

describe('slip logic', () => {
  const saved = { 'che-avl': { '1x2': 'H' } };

  it('shows the draft first, then saved picks, then nothing', () => {
    expect(draftFor({ 'che-avl': { '1x2': 'A' } }, saved, 'che-avl')).toEqual({ '1x2': 'A' });
    expect(draftFor({}, saved, 'che-avl')).toEqual({ '1x2': 'H' });
    expect(draftFor({}, saved, 'liv-mci')).toEqual({});
  });

  it('toggles an option on and off', () => {
    const picked = togglePick({}, 'btts', 'Y');
    expect(picked).toEqual({ btts: 'Y' });
    expect(togglePick(picked, 'btts', 'N')).toEqual({ btts: 'N' });
    expect(togglePick(picked, 'btts', 'Y')).toEqual({});
  });

  it('takes a match off the slip when its draft matches what is saved', () => {
    const onSlip = withDraft({}, 'che-avl', { '1x2': 'A' }, saved['che-avl']);
    expect(onSlip).toEqual({ 'che-avl': { '1x2': 'A' } });
    expect(withDraft(onSlip, 'che-avl', { '1x2': 'H' }, saved['che-avl'])).toEqual({});
  });

  it('keeps an emptied saved match on the slip, so saving clears it', () => {
    expect(withDraft({}, 'che-avl', removePick({ '1x2': 'H' }, '1x2'), saved['che-avl'])).toEqual({
      'che-avl': {},
    });
  });

  it('keeps a changed pick in its place on the slip', () => {
    expect(Object.keys(togglePick({ a: '1', b: '2', c: '3' }, 'a', '9'))).toEqual(['a', 'b', 'c']);
  });

  it('counts picks across the given matches', () => {
    expect(countPicks({ a: { x: '1', y: '2' }, b: { z: '3' }, c: { w: '4' } }, ['a', 'b'])).toBe(3);
  });

  it('compares pick sets by content', () => {
    expect(samePicks({ a: '1', b: '2' }, { b: '2', a: '1' })).toBe(true);
    expect(samePicks({ a: '1' }, { a: '2' })).toBe(false);
  });
});

describe('the five-pick limit and the Banker', () => {
  const full = { a: '1', b: '1', c: '1', d: '1', e: '1' };

  it('ignores a sixth market but lets a picked one change', () => {
    expect(togglePick(full, 'f', '1')).toEqual(full);
    expect(togglePick(full, 'a', '2')).toEqual({ ...full, a: '2' });
  });

  it('does not count the Banker as a pick, and drops it with its pick', () => {
    const banked = toggleBanker(full, 'a');
    expect(countPicks({ match: banked }, ['match'])).toBe(5);
    expect(togglePick(banked, 'a', '1')).toEqual({ b: '1', c: '1', d: '1', e: '1' });
    expect(removePick(banked, 'b')).toMatchObject({ banker: 'a' });
    expect(toggleBanker(banked, 'a')).toEqual(full);
  });
});
