import type { Metadata } from 'next';
import { JoinGroupScreen } from '@/features/groups/join-group-screen';

export const metadata: Metadata = { title: 'Join a group' };

type JoinGroupPageProps = { readonly params: Promise<{ code: string }> };

/** Invite links land here: /group/CHU-3MD. */
const JoinGroupPage = async ({ params }: JoinGroupPageProps) => {
  const { code } = await params;
  return <JoinGroupScreen code={decodeURIComponent(code).toUpperCase()} />;
};

export default JoinGroupPage;
