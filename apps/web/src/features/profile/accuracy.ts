import type { Market } from '@hunch/markets';
import type { SettledCall } from '@hunch/supabase';

export type Accuracy = { readonly right: number; readonly total: number };
export type CategoryAccuracy = Accuracy & { readonly category: string };

export const hitRate = ({ right, total }: Accuracy): number =>
  total ? Math.round((right / total) * 100) : 0;

export const overallAccuracy = (calls: readonly SettledCall[]): Accuracy => ({
  right: calls.filter((call) => call.isRight).length,
  total: calls.length,
});

/** Right calls per market category, the most-played first. Markets the catalogue no longer has go under Other. */
export const accuracyByCategory = (
  calls: readonly SettledCall[],
  markets: ReadonlyMap<string, Pick<Market, 'category'>>,
): CategoryAccuracy[] => {
  const totals = new Map<string, Accuracy>();
  for (const call of calls) {
    const category = markets.get(call.marketKey)?.category ?? 'Other';
    const running = totals.get(category) ?? { right: 0, total: 0 };
    totals.set(category, { right: running.right + (call.isRight ? 1 : 0), total: running.total + 1 });
  }
  return [...totals.entries()]
    .map(([category, accuracy]) => ({ category, ...accuracy }))
    .sort((a, b) => b.total - a.total);
};
