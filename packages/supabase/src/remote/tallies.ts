import type { PlayerPicks } from '@hunch/markets';

export type TallyRow = { readonly market_key: string; readonly option_key: string; readonly backers: number };

/**
 * The database only shares a group's counts (how many back each option), never
 * anyone's picks. This turns those counts back into anonymous voters, so the
 * same buildGroupCall the demo uses gives the same call from real data.
 */
export const votersFromTallies = (tallies: readonly TallyRow[], pickerCount: number): PlayerPicks[] => {
  const largestMarket = new Map<string, number>();
  for (const row of tallies)
    largestMarket.set(row.market_key, (largestMarket.get(row.market_key) ?? 0) + row.backers);
  const voterCount = Math.max(pickerCount, ...largestMarket.values(), 0);
  const voters = Array.from({ length: voterCount }, (): Record<string, string> => ({}));

  const nextVoter = new Map<string, number>();
  for (const row of tallies) {
    let index = nextVoter.get(row.market_key) ?? 0;
    for (let backer = 0; backer < row.backers; backer++, index++) {
      const voter = voters[index];
      if (voter) voter[row.market_key] = row.option_key;
    }
    nextVoter.set(row.market_key, index);
  }
  return voters.map((picks, index) => ({ playerName: `member-${index + 1}`, picks }));
};
