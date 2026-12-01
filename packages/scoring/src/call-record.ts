import type { GroupCall } from '@hunch/markets';
import type { Outcome, Verdict } from '@hunch/types';

export type MarkedCall = { readonly call: GroupCall; readonly isRight: boolean };

export type CallRecord = { readonly marked: readonly MarkedCall[]; readonly rightCount: number };

/** How the group's call did at full time. Calls the outcome can't settle are left out. */
export const markGroupCalls = (calls: readonly GroupCall[], outcome: Outcome): CallRecord => {
  const marked = calls.flatMap((call): MarkedCall[] => {
    const verdict: Verdict = call.market.settle(outcome, call.optionKey);
    return verdict === null ? [] : [{ call, isRight: verdict }];
  });
  return { marked, rightCount: marked.filter((entry) => entry.isRight).length };
};
