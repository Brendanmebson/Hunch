import type { SavePicksResult } from '@hunch/supabase';
import { plural } from '@/lib/format';

export const matchesLabel = (count: number) => plural(count, 'match', 'matches');

/** What to tell the player after a save, one sentence per kind of result. */
export const saveSummary = (results: readonly SavePicksResult[]): string => {
  const count = (status: SavePicksResult['status']) =>
    results.filter((result) => result.status === status).length;
  const saved = count('saved');
  const locked = count('locked');
  const contradicts = count('contradicts');
  const tooMany = count('too_many');
  const unknown = count('unknown_fixture');
  return [
    saved ? `Saved ${matchesLabel(saved)}. The group calls now include you.` : '',
    locked ? `${matchesLabel(locked)} kicked off first, so those picks weren’t saved.` : '',
    contradicts
      ? `${matchesLabel(contradicts)} still ${contradicts === 1 ? 'has' : 'have'} picks that contradict each other.`
      : '',
    tooMany ? `${matchesLabel(tooMany)} still over the pick limit.` : '',
    unknown
      ? `${matchesLabel(unknown)} ${unknown === 1 ? 'is' : 'are'} no longer listed, so ${unknown === 1 ? 'it was' : 'they were'} removed.`
      : '',
  ]
    .filter(Boolean)
    .join(' ');
};
