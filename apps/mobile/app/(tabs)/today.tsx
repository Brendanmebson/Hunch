import { seedFixtures } from '@hunch/supabase';
import { useMemo } from 'react';
import { FixtureList } from '@/components/fixture-list';
import { PlaceholderScreen } from '@/components/placeholder-screen';
import { SlipButton } from '@/components/slip-button';

/**
 * Today (web: /today). A placeholder until mobile build stage 2, but already
 * wired to the shared packages: these are the seed fixtures the web app uses.
 */
const TodayScreen = () => {
  const fixtures = useMemo(() => seedFixtures(new Date()), []);
  return (
    <PlaceholderScreen title="Today’s calls" description="The full Today screen comes in mobile stage 2. Tap a match to open its page.">
      <FixtureList fixtures={fixtures} />
      <SlipButton count={0} />
    </PlaceholderScreen>
  );
};

export default TodayScreen;
