import { respondFromFeed } from '@/lib/football/server-feed';

/** Today's fixtures from API-Football. */
export const GET = () => respondFromFeed((feed) => feed.listFixtures());
