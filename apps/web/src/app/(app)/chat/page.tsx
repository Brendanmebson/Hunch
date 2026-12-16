import type { Metadata } from 'next';
import { pageMetadata } from '@/features/share/page-metadata';
import { ChatScreen } from '@/features/chat/chat-screen';

export const metadata: Metadata = pageMetadata({
  title: 'Chat',
  description: 'Trash talk and match banter with your group.',
  index: false,
});

const ChatPage = () => <ChatScreen />;

export default ChatPage;
