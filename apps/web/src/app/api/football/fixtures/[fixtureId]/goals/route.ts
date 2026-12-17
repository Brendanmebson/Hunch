import { respondFromFeed } from '@/lib/football/server-feed';

/** Who scored and when. 404 before kick-off. */
export const GET = async (
  _request: Request,
  { params }: RouteContext<'/api/football/fixtures/[fixtureId]/goals'>,
) => {
  const { fixtureId } = await params;
  return respondFromFeed((feed) => feed.getMatchGoals(fixtureId));
};
