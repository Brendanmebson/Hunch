import { useLocalSearchParams } from 'expo-router';
import { PlaceholderScreen } from '@/components/placeholder-screen';

/** An invite link (web: /group/[code]). https://hunch.app/group/CHU-3MD opens here when the app is installed. */
const JoinGroupScreen = () => {
  const { code } = useLocalSearchParams<{ code: string }>();
  return <PlaceholderScreen title="Join a group" description={`Invite code ${code ?? ''}. Joining comes in mobile stage 3.`} />;
};

export default JoinGroupScreen;
