'use client';

import Link from 'next/link';
import { YOU } from '@hunch/supabase';
import type { ChatMessageBody } from '@hunch/types';
import { useEffect, useRef } from 'react';
import { PageHeader } from '@/components/page-header';
import { Button } from '@/components/ui/button';
import { useMessagesQuery } from '@/lib/data/queries';
import { useActiveGroup } from '@/stores/active-group-store';
import { ChatComposer } from './chat-composer';
import { ChatMessageItem } from './chat-message';

/** How close to the bottom counts as "reading the latest", so new messages scroll into view. */
const NEAR_BOTTOM_PX = 240;

const isNearBottom = () =>
  window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - NEAR_BOTTOM_PX;

const scrollToEnd = (element: HTMLElement | null) => {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  element?.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'end' });
};

/** A one-line version of a message for screen readers. */
const describeBody = (body: ChatMessageBody): string => {
  switch (body.kind) {
    case 'text':
      return body.text;
    case 'sticker':
      return `sticker, ${body.sticker}`;
    case 'gift':
      return `sent ${body.gift} to ${body.recipient === YOU ? 'you' : body.recipient}`;
    case 'slip':
      return `shared their Hunch Slip, ${body.lines.join('; ')}`;
    default:
      return assertNever(body);
  }
};

const assertNever = (value: never): never => {
  throw new Error(`Unhandled message: ${JSON.stringify(value)}`);
};

export const ChatScreen = () => {
  const group = useActiveGroup();
  const isPrivate = group?.kind === 'private';
  const { data: messages } = useMessagesQuery(isPrivate ? group.id : null);
  const endRef = useRef<HTMLDivElement>(null);
  const hasScrolled = useRef(false);
  const count = messages?.length ?? 0;
  const latest = messages?.at(-1);
  const latestFromOthers = latest && latest.author !== YOU ? latest : null;

  useEffect(() => {
    if (!count) return;
    // Jump to the newest message on first load; after that, only follow along if the player is already at the bottom.
    if (!hasScrolled.current || isNearBottom() || messages?.at(-1)?.author === YOU)
      scrollToEnd(endRef.current);
    hasScrolled.current = true;
  }, [count, messages]);

  if (!group)
    return (
      <div className="mx-auto mt-8 h-64 max-w-[760px] animate-pulse rounded-xl bg-surface" aria-busy="true" />
    );

  if (!isPrivate) {
    return (
      <section className="mx-auto max-w-[1180px] px-4 pt-8 pb-24 sm:px-6">
        <PageHeader title="Chat">
          Chat lives in private groups, so the banter stays between friends. Switch to one of your private
          groups at the top, or create one in Groups.
        </PageHeader>
        <Button asChild>
          <Link href="/groups">Go to groups</Link>
        </Button>
      </section>
    );
  }

  return (
    <>
      <section className="mx-auto max-w-[1180px] px-4 pt-8 pb-4 sm:px-6">
        <PageHeader title={`${group.name} chat`}>
          {group.memberNames.length + 1} members · banter only, no money talk
        </PageHeader>
        <div className="mx-auto max-w-[760px]">
          <p className="mb-2 text-center text-caption text-mute">Today</p>
          {messages ? (
            <ol aria-label={`${group.name} messages`} className="grid gap-2.5">
              {messages.map((message) => (
                <ChatMessageItem key={message.id} message={message} />
              ))}
            </ol>
          ) : (
            <div className="h-64 animate-pulse rounded-xl bg-surface" aria-busy="true" />
          )}
          {messages && !messages.length ? (
            <p className="text-center text-caption text-mute">No messages yet. Say something.</p>
          ) : null}
          {/* Clears the sticky composer and tab bar when scrolling to the newest message. */}
          <div ref={endRef} className="scroll-mb-[calc(12rem+env(safe-area-inset-bottom))] md:scroll-mb-40" />
          <p role="status" className="sr-only">
            {latestFromOthers ? `${latestFromOthers.author}: ${describeBody(latestFromOthers.body)}` : ''}
          </p>
        </div>
      </section>
      <ChatComposer key={group.id} group={group} />
    </>
  );
};
