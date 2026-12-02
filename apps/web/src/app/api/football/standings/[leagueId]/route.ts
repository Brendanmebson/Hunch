import { respondFromFeed } from '@/lib/football/server-feed';

/** A real league's table this season, with form and the league's numbers. */
export const GET = async (
  _request: Request,
  { params }: RouteContext<'/api/football/standings/[leagueId]'>,
) => {
  const { leagueId } = await params;
  const id = Number(leagueId);
  return respondFromFeed((feed) => (Number.isInteger(id) ? feed.getLeagueTable(id) : Promise.resolve(null)));
};
