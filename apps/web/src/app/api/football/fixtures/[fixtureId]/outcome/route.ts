import { respondFromFeed } from '@/lib/football/server-feed';

/** The full-time record. 404 until the match has finished. */
export const GET = async (
  _request: Request,
  { params }: RouteContext<'/api/football/fixtures/[fixtureId]/outcome'>,
) => {
  const { fixtureId } = await params;
  return respondFromFeed((feed) => feed.getOutcome(fixtureId));
};
