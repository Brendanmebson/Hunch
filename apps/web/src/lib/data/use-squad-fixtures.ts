import { marketMapFor } from '@hunch/markets';
import type { Fixture, PickSet } from '@hunch/types';
import { useQueries } from '@tanstack/react-query';
import { useDataSource } from './data-source-context';
import { queryKeys } from './queries';

/** Whether a pick names a player, which the match list can only give as a shirt number. */
const needsSquad = (fixture: Fixture, picks: PickSet | undefined): boolean => {
  if (fixture.squads || !picks) return false;
  const markets = marketMapFor(fixture);
  return Object.keys(picks).some((key) => markets.get(key)?.isPlayerMarket);
};

/**
 * The same matches, with the full match (squads, names and photos) swapped in wherever a player is
 * picked. Each is fetched once and shared with the match page.
 */
export const useSquadFixtures = (
  fixtures: readonly Fixture[],
  picks: Readonly<Record<string, PickSet>>,
): readonly Fixture[] => {
  const dataSource = useDataSource();
  const wanted = fixtures.filter((fixture) => needsSquad(fixture, picks[fixture.id]));
  const answers = useQueries({
    queries: wanted.map((fixture) => ({
      queryKey: queryKeys.fixture(fixture.id),
      queryFn: () => dataSource.getFixture(fixture.id),
    })),
  });
  const full = new Map(answers.flatMap(({ data }) => (data ? [[data.id, data] as const] : [])));
  return fixtures.map((fixture) => full.get(fixture.id) ?? fixture);
};
