import { respondFromFeed } from '@/lib/football/server-feed';

/** Form, head to head and the league table around both clubs. */
export const GET = async (
  _request: Request,
  { params }: RouteContext<'/api/football/fixtures/[fixtureId]/stats'>,
) => {
  const { fixtureId } = await params;
  return respondFromFeed((feed) => feed.getFixtureStats(fixtureId));
};
