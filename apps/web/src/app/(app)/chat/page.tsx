import type { Metadata } from 'next';
import { StagePlaceholder } from '@/features/app-shell';

export const metadata: Metadata = { title: 'Chat' };

const ChatPage = () => <StagePlaceholder title="Chat" stage={5} />;

export default ChatPage;
