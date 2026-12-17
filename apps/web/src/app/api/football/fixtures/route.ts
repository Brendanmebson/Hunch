import { respondFromFeed } from '@/lib/football/server-feed';

/** The matchweek's chosen fixtures, or every fixture of the week with ?scope=all. */
export const GET = (request: Request) => {
  const all = new URL(request.url).searchParams.get('scope') === 'all';
  return respondFromFeed((feed) => (all ? feed.listAllFixtures() : feed.listFixtures()));
};
