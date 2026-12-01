import type { Metadata } from 'next';
import { ChatScreen } from '@/features/chat/chat-screen';

export const metadata: Metadata = { title: 'Chat' };

const ChatPage = () => <ChatScreen />;

export default ChatPage;
