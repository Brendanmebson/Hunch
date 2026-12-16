import type { Metadata } from 'next';
import { pageMetadata } from '@/features/share/page-metadata';
import { JoinGroupScreen } from '@/features/groups/join-group-screen';

export const metadata: Metadata = pageMetadata({
  title: 'Join a group',
  description: 'Call every match with your group. No odds, no stakes.',
  badge: 'You’re invited',
  index: false,
});

type JoinGroupPageProps = { readonly params: Promise<{ code: string }> };

/** Invite links land here: /group/CHU-3MD. */
const JoinGroupPage = async ({ params }: JoinGroupPageProps) => {
  const { code } = await params;
  return <JoinGroupScreen code={decodeURIComponent(code).toUpperCase()} />;
};

export default JoinGroupPage;
