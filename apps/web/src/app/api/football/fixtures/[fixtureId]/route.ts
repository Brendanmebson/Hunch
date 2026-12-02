import { respondFromFeed } from '@/lib/football/server-feed';

/** One fixture, with the six players per side behind the player markets. */
export const GET = async (
  _request: Request,
  { params }: RouteContext<'/api/football/fixtures/[fixtureId]'>,
) => {
  const { fixtureId } = await params;
  return respondFromFeed((feed) => feed.getFixture(fixtureId));
};
