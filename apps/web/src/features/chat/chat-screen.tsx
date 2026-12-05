'use client';

import Link from 'next/link';
import { RUN_SHOUT_OUT } from '@hunch/scoring';
import { YOU, type PlayerRun } from '@hunch/supabase';
import type { ChatMessageBody } from '@hunch/types';
import { useEffect, useMemo, useRef } from 'react';
import { PageHeader } from '@/components/page-header';
import { Button } from '@/components/ui/button';
import { StreakIcon } from '@/components/progress-icons';
import { PlayerName } from '@/features/looks/player-name';
import { useGroupRunsQuery, useGroupsQuery, useMessagesQuery } from '@/lib/data/queries';
import { useActiveGroup, useActiveGroupStore } from '@/stores/active-group-store';
import { useChatReadStore } from '@/stores/chat-read-store';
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

/** How many runs the chat calls out at the top of the day. */
const RUNS_CALLED_OUT = 3;

/** "tayo is 6 right in a row": the group's hottest callers, worked out live rather than posted. */
const RunCallouts = ({ runs }: { readonly runs: readonly PlayerRun[] }) => {
  const hot = runs.filter((entry) => entry.run >= RUN_SHOUT_OUT).slice(0, RUNS_CALLED_OUT);
  if (!hot.length) return null;
  return (
    <ul aria-label="On a run" className="mb-3 grid gap-1.5">
      {hot.map((entry) => (
        <li
          key={entry.playerName}
          className="mx-auto flex items-center gap-1.5 rounded-full bg-surface px-3 py-1 text-caption text-mute shadow-[0_0_0_1px_var(--hunch-line)]"
        >
          <StreakIcon className="size-4" />
          <span>
            <b className="font-semibold text-ink">
              {entry.playerName === YOU ? 'You’re' : <PlayerName name={entry.playerName} />}
            </b>
            {entry.playerName === YOU ? '' : ' is'} {entry.run} right in a row
          </span>
        </li>
      ))}
    </ul>
  );
};

/** On Global there's no chat to open, so the Chat tab lists your private groups to jump straight into. */
const PickGroupToChat = () => {
  const { data: groups } = useGroupsQuery();
  const selectGroup = useActiveGroupStore((state) => state.selectGroup);
  const privateGroups = groups?.filter((group) => group.kind === 'private') ?? [];
  return (
    <section className="mx-auto max-w-[760px] px-4 pt-8 pb-24 sm:px-6">
      <PageHeader title="Chat">Chat lives in private groups, so the banter stays between friends.</PageHeader>
      {privateGroups.length ? (
        <ul className="grid gap-2.5">
          {privateGroups.map((group) => (
            <li key={group.id}>
              <Button asChild variant="ghost" className="w-full justify-between">
                <Link href="/chat" onClick={() => selectGroup(group.id)}>
                  {group.name}
                  <span className="text-caption text-mute">{group.memberNames.length + 1} members</span>
                </Link>
              </Button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-mute">You’re not in a private group yet.</p>
      )}
      <p className="mt-4">
        <Link href="/groups" className="font-semibold underline underline-offset-2">
          Create or join a group
        </Link>
      </p>
    </section>
  );
};

export const ChatScreen = () => {
  const group = useActiveGroup();
  const isPrivate = group?.kind === 'private';
  const { data: messages } = useMessagesQuery(isPrivate ? group.id : null);
  const { data: runs } = useGroupRunsQuery(isPrivate ? group.id : '');
  const runOf = useMemo(() => new Map((runs ?? []).map((entry) => [entry.playerName, entry.run])), [runs]);
  const endRef = useRef<HTMLDivElement>(null);
  const hasScrolled = useRef(false);
  const count = messages?.length ?? 0;
  const latest = messages?.at(-1);
  const latestFromOthers = latest && latest.author !== YOU ? latest : null;
  const markRead = useChatReadStore((state) => state.markRead);

  // Opening the chat marks everything in it as seen, which clears the group's unread count.
  useEffect(() => {
    if (group && isPrivate && latest) markRead(group.id, latest.sentAt);
  }, [group, isPrivate, latest, markRead]);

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

  if (!isPrivate) return <PickGroupToChat />;

  return (
    <>
      <section className="mx-auto max-w-[1180px] px-4 pt-8 pb-4 sm:px-6">
        <PageHeader title={`${group.name} chat`}>
          {group.memberNames.length + 1} members · banter only, no money talk
        </PageHeader>
        <div className="mx-auto max-w-[760px]">
          <p className="mb-2 text-center text-caption text-mute">Today</p>
          {runs ? <RunCallouts runs={runs} /> : null}
          {messages ? (
            <ol aria-label={`${group.name} messages`} className="grid gap-2.5">
              {messages.map((message) => (
                <ChatMessageItem key={message.id} message={message} run={runOf.get(message.author) ?? 0} />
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
