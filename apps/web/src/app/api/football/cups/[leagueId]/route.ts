import { respondFromFeed } from '@/lib/football/server-feed';

/** How far a cup has got this season, round by round. */
export const GET = async (
  _request: Request,
  { params }: RouteContext<'/api/football/cups/[leagueId]'>,
) => {
  const { leagueId } = await params;
  const id = Number(leagueId);
  return respondFromFeed((feed) => (Number.isInteger(id) ? feed.getCupProgress(id) : Promise.resolve(null)));
};
