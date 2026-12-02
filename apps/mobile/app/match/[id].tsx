import { seedFixtures } from '@hunch/supabase';
import { useLocalSearchParams } from 'expo-router';
import { PlaceholderScreen } from '@/components/placeholder-screen';

/** A match (web: /match/[id]). Shared links like https://hunch.app/match/liv-mci open here when the app is installed. */
const MatchScreen = () => {
  const { id } = useLocalSearchParams<{ id: string }>();
  const fixture = seedFixtures(new Date()).find((candidate) => candidate.id === id);
  return (
    <PlaceholderScreen
      title={fixture ? `${fixture.home.name} v ${fixture.away.name}` : 'Match'}
      description="Every market, the group's call and stats come in mobile stage 2."
    />
  );
};

export default MatchScreen;
