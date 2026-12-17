import { respondFromFeed } from '@/lib/football/server-feed';

/** Goals, cards and substitutions in order. 404 before kick-off. */
export const GET = async (
  _request: Request,
  { params }: RouteContext<'/api/football/fixtures/[fixtureId]/events'>,
) => {
  const { fixtureId } = await params;
  return respondFromFeed((feed) => feed.getMatchEvents(fixtureId));
};
