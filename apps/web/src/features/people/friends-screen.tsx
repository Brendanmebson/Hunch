'use client';

import { shopItemsIn } from '@hunch/scoring';
import { MAX_MESSAGE_LENGTH } from '@hunch/supabase';
import type { DirectThread } from '@hunch/types';
import { ArrowLeft, Coins, Gift, SendHorizontal, Smile } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useId, useRef, useState, type FormEvent } from 'react';
import { toast } from 'sonner';
import { PageHeader } from '@/components/page-header';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ChatGroups } from '@/features/chat/chat-groups';
import { ChatSwitch } from '@/features/chat/chat-switch';
import { PlayerAvatar } from '@/features/profile/player-avatar';
import { LocalStickerArt } from '@/features/stickers/local-sticker-art';
import { usePeopleAvailable, usePeopleMutation, useThreadQuery } from '@/lib/data/people-queries';
import { useEntitlementsQuery } from '@/lib/data/queries';
import { useChatReadStore } from '@/stores/chat-read-store';
import { useActiveGroup } from '@/stores/active-group-store';
import { CoinsModal, type CoinMove } from './coins-modal';
import { directReadKey } from './direct-preview';
import { DirectMessageItem } from './direct-message';
import { FriendsList } from './friends-list';
import { profilePath } from './player-link';
import { PresentModal } from './present-modal';
import { SafetyGuide } from './safety-guide';
import { socialErrorMessage } from './social-copy';

const onError = (error: unknown) => toast.error(socialErrorMessage(error));

/** Direct messages, under Chat. A laptop shows the list beside the conversation. */
export const FriendsScreen = ({ username }: { readonly username?: string }) => {
  const isAvailable = usePeopleAvailable();
  const group = useActiveGroup();

  return (
    <div className="lg:mx-auto lg:grid lg:max-w-[1320px] lg:grid-cols-[20rem_minmax(0,1fr)] lg:items-start lg:gap-6 lg:px-6">
      <div className="hidden pt-8 lg:block">
        <ChatGroups activeId={username ? '' : (group?.id ?? '')} showFriends={false} />
        <h2 className="mt-6 mb-3 font-display text-heading font-bold">Friends</h2>
        {isAvailable ? <FriendsList activeUsername={username} /> : null}
      </div>
      <div className="flex min-w-0 flex-col lg:min-h-[calc(100dvh-5rem)]">
        {!isAvailable ? (
          <p className="px-4 pt-8 font-semibold sm:px-6">Direct messages aren’t switched on yet.</p>
        ) : username ? (
          <Conversation key={username} username={username} />
        ) : (
          <section className="px-4 pt-8 pb-24 sm:px-6">
            <ChatSwitch current="friends" />
            <PageHeader title="Friends">
              Message people who follow you back. Search a username to find someone.
            </PageHeader>
            <div className="lg:hidden">
              <FriendsList />
            </div>
            <SafetyGuide />
          </section>
        )}
      </div>
    </div>
  );
};

const Conversation = ({ username }: { readonly username: string }) => {
  const { data: thread } = useThreadQuery(username);
  const markRead = useChatReadStore((state) => state.markRead);
  const { mutate, isPending } = usePeopleMutation();
  const endRef = useRef<HTMLDivElement>(null);
  const latest = thread?.messages.at(-1);

  useEffect(() => {
    if (latest) markRead(directReadKey(username), latest.sentAt);
    endRef.current?.scrollIntoView({ block: 'end' });
  }, [latest, username, markRead]);

  if (thread === null)
    return <p className="px-4 pt-8 font-semibold sm:px-6">No player called @{username}.</p>;
  if (!thread) return <div className="m-4 h-64 animate-pulse rounded-xl bg-surface" aria-busy="true" />;

  return (
    <>
      <header className="flex items-center gap-2 border-b border-line px-2 py-2 sm:px-4">
        <Link
          href="/chat/friends"
          aria-label="Back to friends"
          className="grid size-11 shrink-0 place-items-center rounded-full hover:bg-soft"
        >
          <ArrowLeft aria-hidden="true" className="size-5" />
        </Link>
        <Link href={profilePath(thread.player.name)} className="flex min-w-0 flex-1 items-center gap-3">
          <PlayerAvatar name={thread.player.name} />
          <span className="min-w-0">
            <h1 className="truncate font-display text-title font-bold">@{thread.player.username}</h1>
            <span className="block truncate text-caption text-mute">
              #{thread.player.rank} in {thread.player.division} · view profile
            </span>
          </span>
        </Link>
      </header>
      <section className="flex-1 px-4 py-4 sm:px-6">
        {thread.messages.length ? (
          <ol aria-label={`Messages with ${username}`} className="grid gap-2.5">
            {thread.messages.map((message) => (
              <DirectMessageItem
                key={message.id}
                message={message}
                username={username}
                isBusy={isPending}
                onAnswer={(messageId, accept) =>
                  mutate((people) => people.answer(username, messageId, accept), { onError })
                }
              />
            ))}
          </ol>
        ) : (
          <p className="text-center text-small text-mute">No messages yet.</p>
        )}
        <div ref={endRef} className="scroll-mb-48" />
      </section>
      <Composer thread={thread} />
    </>
  );
};

/** What can be said depends on where the two of you stand. */
const Composer = ({ thread }: { readonly thread: DirectThread }) => {
  const { username } = thread.player;
  const { standing } = thread;
  const { mutate, isPending } = usePeopleMutation();
  const { data: entitlements } = useEntitlementsQuery();
  const [text, setText] = useState('');
  const [isPickingSticker, setIsPickingSticker] = useState(false);
  const [coinMove, setCoinMove] = useState<CoinMove | null>(null);
  const [isGifting, setIsGifting] = useState(false);
  const id = useId();
  const canTalk = standing === 'friends' || standing === 'open';
  const stickers = shopItemsIn('chat').flatMap((item) =>
    item.category === 'chat' && entitlements?.ownedItemIds.includes(item.id) ? item.stickers : [],
  );

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!text.trim() || isPending) return;
    mutate((people) => people.send(username, { kind: 'text', text }), {
      onSuccess: () => setText(''),
      onError,
    });
  };

  return (
    <div className="sticky bottom-[calc(3.5rem+var(--bar-inset))] z-20 border-t border-line bg-canvas/95 px-4 py-3 backdrop-blur sm:px-6 lg:bottom-0 lg:pr-28">
      {standing === 'blocked' ? (
        <p className="text-small text-mute">You’ve blocked @{username}. Unblock them from their profile.</p>
      ) : standing === 'request_received' ? (
        <div className="grid gap-2">
          <p className="text-small">@{username} isn’t a friend yet. Accept their request to reply.</p>
          <div className="grid grid-cols-2 gap-2">
            <Button
              variant="ghost"
              disabled={isPending}
              onClick={() => mutate((people) => people.answerRequest(username, false), { onError })}
            >
              Delete
            </Button>
            <Button
              disabled={isPending}
              onClick={() => mutate((people) => people.answerRequest(username, true), { onError })}
            >
              Accept
            </Button>
          </div>
        </div>
      ) : standing === 'request_sent' ? (
        <p className="text-small text-mute">Request sent. You can write again once @{username} answers.</p>
      ) : (
        <>
          {standing === 'can_request' ? (
            <p className="mb-2 text-caption text-mute">
              You aren’t friends yet, so you get one message until they answer.
            </p>
          ) : null}
          {isPickingSticker ? (
            <div className="mb-2 max-h-[30dvh] overflow-y-auto rounded-xl bg-soft p-2">
              {stickers.length ? (
                <div className="grid grid-cols-4 gap-2 sm:grid-cols-6">
                  {stickers.map((sticker) => (
                    <button
                      key={sticker}
                      type="button"
                      aria-label={`Send sticker: ${sticker}`}
                      disabled={isPending}
                      onClick={() =>
                        mutate((people) => people.send(username, { kind: 'sticker', sticker }), {
                          onSuccess: () => setIsPickingSticker(false),
                          onError,
                        })
                      }
                      className="grid place-items-center rounded-lg bg-surface p-1"
                    >
                      <LocalStickerArt sticker={sticker} className="size-14" />
                    </button>
                  ))}
                </div>
              ) : (
                <p className="text-small text-mute">
                  Get a sticker pack in the{' '}
                  <Link href="/shop" className="font-semibold text-ink underline underline-offset-2">
                    shop
                  </Link>
                  .
                </p>
              )}
            </div>
          ) : null}
          <form onSubmit={submit} className="flex items-center gap-1.5">
            {canTalk ? (
              <button
                type="button"
                aria-label="Stickers"
                aria-expanded={isPickingSticker}
                onClick={() => setIsPickingSticker((open) => !open)}
                className="grid size-11 shrink-0 place-items-center rounded-full text-mute hover:bg-soft"
              >
                <Smile aria-hidden="true" className="size-6" />
              </button>
            ) : null}
            <button
              type="button"
              aria-label="Send a gift"
              onClick={() => setIsGifting(true)}
              className="grid size-11 shrink-0 place-items-center rounded-full text-mute hover:bg-soft"
            >
              <Gift aria-hidden="true" className="size-5" />
            </button>
            <button
              type="button"
              aria-label="Send coins"
              onClick={() => setCoinMove('send')}
              className="grid size-11 shrink-0 place-items-center rounded-full text-mute hover:bg-soft"
            >
              <Coins aria-hidden="true" className="size-5" />
            </button>
            <label htmlFor={id} className="sr-only">
              Message {username}
            </label>
            <Input
              id={id}
              value={text}
              onChange={(event) => setText(event.target.value)}
              maxLength={MAX_MESSAGE_LENGTH}
              placeholder="Message"
              autoComplete="off"
              enterKeyHint="send"
              className="min-w-0 flex-1"
            />
            <Button type="submit" size="lg" disabled={!text.trim() || isPending} aria-label="Send">
              <SendHorizontal aria-hidden="true" />
            </Button>
          </form>
        </>
      )}
      <CoinsModal username={username} move={coinMove} onClose={() => setCoinMove(null)} />
      <PresentModal username={username} open={isGifting} onClose={() => setIsGifting(false)} />
    </div>
  );
};
