import type { Metadata } from 'next';
import { StagePlaceholder } from '@/features/app-shell';

export const metadata: Metadata = { title: 'Join a group' };

/** Invite links land here: /group/CHU-3MD. */
const JoinGroupPage = () => <StagePlaceholder title="Join a group" stage={5} />;

export default JoinGroupPage;
