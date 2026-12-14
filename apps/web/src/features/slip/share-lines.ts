import { marketMapFor, optionLabel, pickEntries } from '@hunch/markets';
import type { Fixture, PickSet } from '@hunch/types';
import { draftFor, type Drafts } from './slip-logic';

/** Picks named per line before the rest are counted as "+N". */
const PICKS_NAMED = 3;

/**
 * One line per match still open that has picks, drafts first: "Liverpool v Man City: Liverpool, 2–1 +1".
 * Saved matches come first in the order they were saved, then matches only on the slip, as in the prototype.
 */
export const shareLines = (
  openFixtures: readonly Fixture[],
  saved: Readonly<Record<string, PickSet>>,
  drafts: Drafts,
): string[] => {
  const fixtureIds = [...new Set([...Object.keys(saved), ...Object.keys(drafts)])];
  return fixtureIds.flatMap((fixtureId) => {
    const fixture = openFixtures.find((candidate) => candidate.id === fixtureId);
    if (!fixture) return [];
    const picks = pickEntries(draftFor(drafts, saved, fixture.id));
    const markets = marketMapFor(fixture);
    const named = picks.slice(0, PICKS_NAMED).flatMap(([marketKey, optionKey]) => {
      const market = markets.get(marketKey);
      return market ? [optionLabel(market, optionKey)] : [];
    });
    if (!named.length) return [];
    const extra = picks.length - PICKS_NAMED;
    return [
      `${fixture.home.name} v ${fixture.away.name}: ${named.join(', ')}${extra > 0 ? ` +${extra}` : ''}`,
    ];
  });
};
