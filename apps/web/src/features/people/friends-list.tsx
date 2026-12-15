'use client';

import type { DirectThread } from '@hunch/types';
import Link from 'next/link';
import { PlayerAvatar } from '@/features/profile/player-avatar';
import { cn } from '@/lib/cn';
import { useMyFansQuery, useThreadsQuery } from '@/lib/data/people-queries';
import { useChatReadStore } from '@/stores/chat-read-store';
import { directPreview, directReadKey } from './direct-preview';
import { chatPath } from './player-link';
import { PlayerSearch } from './player-search';

const rowClasses = (isOn: boolean) =>
  cn(
    'flex min-h-14 items-center gap-3 rounded-xl border px-3 py-2',
    isOn ? 'border-pick bg-pick/10' : 'border-line bg-surface hover:border-pick',
  );

const ThreadRow = ({ thread, isOn }: { readonly thread: DirectThread; readonly isOn: boolean }) => {
  const { username, name } = thread.player;
  const readUpTo = useChatReadStore((state) => state.readUpTo[directReadKey(username)]);
  const latest = thread.messages.at(-1);
  const unread = thread.messages.filter(
    (message) => !message.fromYou && (!readUpTo || message.sentAt > readUpTo),
  ).length;
  return (
    <li>
      <Link href={chatPath(username)} aria-current={isOn ? 'page' : undefined} className={rowClasses(isOn)}>
        <PlayerAvatar name={name} />
        <span className="min-w-0 flex-1">
          <b className="block truncate font-semibold">@{username}</b>
          <span className="block truncate text-caption text-mute">
            {latest ? directPreview(latest) : 'Say hello'}
          </span>
        </span>
        {unread && !isOn ? (
          <span className="rounded-full bg-danger px-1.5 py-px text-micro font-bold text-white tabular-nums">
            +{unread}
          </span>
        ) : null}
      </Link>
    </li>
  );
};

/** Requests first, then conversations, then friends you haven't messaged yet. */
export const FriendsList = ({ activeUsername }: { readonly activeUsername?: string | undefined }) => {
  const { data: threads } = useThreadsQuery();
  const { data: fans } = useMyFansQuery();
  if (!threads || !fans) return <div className="h-40 animate-pulse rounded-xl bg-surface" aria-busy="true" />;
  const requests = threads.filter((thread) => thread.standing === 'request_received');
  const chats = threads.filter((thread) => thread.standing !== 'request_received');
  const messaged = new Set(threads.map((thread) => thread.player.username));
  const quiet = fans.friends.filter((friend) => !messaged.has(friend.username));
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-4">
      <PlayerSearch />
      {requests.length ? (
        <section aria-label="Message requests">
          <h3 className="mb-1.5 text-caption font-semibold text-mute">Requests</h3>
          <ul className="grid grid-cols-[minmax(0,1fr)] gap-1.5">
            {requests.map((thread) => (
              <ThreadRow
                key={thread.player.username}
                thread={thread}
                isOn={thread.player.username === activeUsername}
              />
            ))}
          </ul>
        </section>
      ) : null}
      <ul aria-label="Conversations" className="grid grid-cols-[minmax(0,1fr)] gap-1.5">
        {chats.map((thread) => (
          <ThreadRow
            key={thread.player.username}
            thread={thread}
            isOn={thread.player.username === activeUsername}
          />
        ))}
        {quiet.map((friend) => (
          <ThreadRow
            key={friend.username}
            thread={{ player: friend, standing: 'friends', messages: [] }}
            isOn={friend.username === activeUsername}
          />
        ))}
      </ul>
    </div>
  );
};
