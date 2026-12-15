'use client';

import { RUN_SHOUT_OUT } from '@hunch/scoring';
import { YOU, type PlayerRun } from '@hunch/supabase';
import type { ChatMessage } from '@hunch/types';
import { Fragment, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { toast } from 'sonner';
import { PageHeader } from '@/components/page-header';
import { StreakIcon } from '@/components/progress-icons';
import { Button } from '@/components/ui/button';
import { Modal } from '@/components/ui/dialog';
import { getAuthService } from '@/features/auth/get-auth-service';
import { PlayerName } from '@/features/looks/player-name';
import { queryKeys, useChangeMessageMutation, useGroupRunsQuery, useMessagesQuery } from '@/lib/data/queries';
import { useActiveGroup } from '@/stores/active-group-store';
import { useChatReadStore } from '@/stores/chat-read-store';
import { ChatComposer } from './chat-composer';
import { ChatGroups } from './chat-groups';
import { ChatSwitch } from './chat-switch';
import { ChatMessageItem, messageElementId, type MessageActions } from './chat-message';
import { previewOf } from './message-preview';
import { useStickerLanguage } from '@/features/stickers/language';
import { useHydratedQuery } from '@/lib/data/use-hydrated-query';

/** How close to the bottom counts as "reading the latest", so new messages scroll into view. */
const NEAR_BOTTOM_PX = 240;

const isNearBottom = () =>
  window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - NEAR_BOTTOM_PX;

const scrollToEnd = (element: HTMLElement | null) => {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  element?.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'end' });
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

/** The line between what you've read and what arrived while you were away. */
const NewMessagesDivider = ({ count }: { readonly count: number }) => (
  <li
    id="new-messages-divider"
    className="scroll-mt-24 flex items-center gap-3 py-1 text-caption font-semibold text-pick"
  >
    <span className="h-px flex-1 bg-pick/40" />
    {count} new {count === 1 ? 'message' : 'messages'}
    <span className="h-px flex-1 bg-pick/40" />
  </li>
);

export const ChatScreen = () => {
  const language = useStickerLanguage();
  const group = useActiveGroup();
  const isPrivate = group?.kind === 'private';
  const { data: messages } = useMessagesQuery(group?.id ?? null);
  // Runs are a private group's own leaderboard, so Global doesn't call them out.
  const { data: runs } = useGroupRunsQuery(isPrivate ? group.id : '');
  const runOf = useMemo(() => new Map((runs ?? []).map((entry) => [entry.playerName, entry.run])), [runs]);
  const { data: session } = useHydratedQuery({
    queryKey: queryKeys.session,
    queryFn: () => getAuthService().getSession(),
  });
  /** Who can be tagged here, plus your own name so tags of you stand out too. */
  const names = useMemo(
    () =>
      new Set([...(group?.memberNames ?? []), session?.username ?? YOU].map((name) => name.toLowerCase())),
    [group?.memberNames, session?.username],
  );
  const byId = useMemo(() => new Map((messages ?? []).map((entry) => [entry.id, entry])), [messages]);
  const [replying, setReplying] = useState<ChatMessage | null>(null);
  const [editing, setEditing] = useState<ChatMessage | null>(null);
  const [removing, setRemoving] = useState<ChatMessage | null>(null);
  const { mutate: change, isPending: isChanging } = useChangeMessageMutation(group?.id ?? '');

  const actions = useMemo<MessageActions>(
    () => ({
      reply: (message) => {
        setEditing(null);
        setReplying(message);
      },
      edit: (message) => {
        setReplying(null);
        setEditing(message);
      },
      remove: setRemoving,
      react: (message, emoji) =>
        change(
          { kind: 'react', id: message.id, emoji },
          { onError: () => toast.error('Couldn’t add that reaction. Try again.') },
        ),
      jumpTo: (messageId) => {
        const element = document.getElementById(messageElementId(messageId));
        if (!element) return;
        element.scrollIntoView({ behavior: 'smooth', block: 'center' });
        element.classList.add('bg-pick/10');
        window.setTimeout(() => element.classList.remove('bg-pick/10'), 1400);
      },
    }),
    [change],
  );
  const stopWriting = useCallback(() => {
    setReplying(null);
    setEditing(null);
  }, []);

  const remove = () => {
    if (!removing) return;
    change(
      { kind: 'delete', id: removing.id },
      {
        onSuccess: () => {
          setRemoving(null);
          stopWriting();
        },
        onError: () => toast.error('Couldn’t delete that. Try again.'),
      },
    );
  };
  const endRef = useRef<HTMLDivElement>(null);
  const hasScrolled = useRef(false);
  const count = messages?.length ?? 0;
  const latestId = messages?.at(-1)?.id;
  const latest = messages?.at(-1);
  const latestFromOthers = latest && latest.author !== YOU ? latest : null;
  const markRead = useChatReadStore((state) => state.markRead);

  // Remember where the player stopped last time, before opening the chat marks it all as read.
  const [seen, setSeen] = useState<{ readonly groupId: string; readonly upTo: string | null } | null>(null);
  const [dividerDismissed, setDividerDismissed] = useState(false);
  useEffect(() => {
    if (!group || !messages || seen?.groupId === group.id) return;
    setSeen({ groupId: group.id, upTo: useChatReadStore.getState().readUpTo[group.id] ?? null });
    setDividerDismissed(false);
  }, [group, messages, seen]);
  const firstUnreadId = useMemo(() => {
    if (!seen || seen.groupId !== group?.id || !seen.upTo || dividerDismissed) return null;
    const upTo = seen.upTo;
    return messages?.find((entry) => entry.sentAt > upTo && entry.author !== YOU)?.id ?? null;
  }, [seen, group?.id, messages, dividerDismissed]);
  const unreadCount = useMemo(() => {
    if (!firstUnreadId || !messages) return 0;
    const start = messages.findIndex((entry) => entry.id === firstUnreadId);
    return messages.slice(start).filter((entry) => entry.author !== YOU).length;
  }, [firstUnreadId, messages]);

  // Opening the chat marks everything in it as seen, which clears the group's unread count.
  useEffect(() => {
    if (group && latest) markRead(group.id, latest.sentAt);
  }, [group, latest, markRead]);

  // The new-messages line goes away once the player scrolls past it or reaches the bottom.
  useEffect(() => {
    if (!firstUnreadId) return;
    const check = () => {
      const divider = document.getElementById('new-messages-divider');
      if (!divider) return;
      if (divider.getBoundingClientRect().bottom < 0 || isNearBottom()) setDividerDismissed(true);
    };
    // Wait a beat so the jump to the divider doesn't dismiss it straight away.
    let attached = false;
    const timer = window.setTimeout(() => {
      attached = true;
      window.addEventListener('scroll', check, { passive: true });
    }, 900);
    return () => {
      window.clearTimeout(timer);
      if (attached) window.removeEventListener('scroll', check);
    };
  }, [firstUnreadId]);

  useEffect(() => {
    if (!count || seen?.groupId !== group?.id) return;
    if (!hasScrolled.current && firstUnreadId) {
      // Opening with unread messages: land on the line, not the very end.
      hasScrolled.current = true;
      document.getElementById('new-messages-divider')?.scrollIntoView({ block: 'start' });
      return;
    }
    // Jump to the newest message on first load; after that, only follow along if the player is already at the bottom.
    if (!hasScrolled.current || isNearBottom() || messages?.at(-1)?.author === YOU)
      scrollToEnd(endRef.current);
    hasScrolled.current = true;
    // Only a new message moves the page: a reaction or an edit leaves you where you are.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [count, latestId, firstUnreadId, seen]);

  if (!group)
    return (
      <div className="mx-auto mt-8 h-64 max-w-[760px] animate-pulse rounded-xl bg-surface" aria-busy="true" />
    );

  return (
    <div className="lg:mx-auto lg:grid lg:max-w-[1320px] lg:grid-cols-[18rem_minmax(0,1fr)] lg:items-start lg:gap-2 lg:px-6">
      <div className="hidden self-stretch pt-8 lg:block">
        <ChatGroups activeId={group.id} />
      </div>
      {/* The column is at least as tall as the screen, so the message box sits at the bottom. */}
      <div className="flex min-w-0 flex-col lg:min-h-[calc(100dvh-5rem)]">
        <section className="w-full flex-1 px-4 pt-8 pb-4 sm:px-6">
          <ChatSwitch current="groups" />
          <PageHeader title={isPrivate ? `${group.name} chat` : 'Global chat'}>
            {isPrivate
              ? `${group.memberNames.length + 1} members · banter only, no money talk`
              : 'Everyone on Hunch · banter only, no money talk'}
          </PageHeader>
          <div className="mx-auto max-w-[760px] lg:max-w-none">
            <p className="mb-2 text-center text-caption text-mute">Today</p>
            {runs ? <RunCallouts runs={runs} /> : null}
            {messages ? (
              <ol aria-label={`${isPrivate ? group.name : 'Global'} messages`} className="grid gap-2.5">
                {messages.map((message) => (
                  <Fragment key={message.id}>
                    {message.id === firstUnreadId ? <NewMessagesDivider count={unreadCount} /> : null}
                    <ChatMessageItem
                      message={message}
                      run={runOf.get(message.author) ?? 0}
                      original={message.replyTo ? (byId.get(message.replyTo) ?? null) : undefined}
                      names={names}
                      actions={actions}
                    />
                  </Fragment>
                ))}
              </ol>
            ) : (
              <div className="h-64 animate-pulse rounded-xl bg-surface" aria-busy="true" />
            )}
            {messages && !messages.length ? (
              <p className="text-center text-caption text-mute">No messages yet. Say something.</p>
            ) : null}
            {/* Clears the sticky composer and tab bar when scrolling to the newest message. */}
            <div
              ref={endRef}
              className="scroll-mb-[calc(12rem+env(safe-area-inset-bottom))] md:scroll-mb-40"
            />
            <p role="status" className="sr-only">
              {latestFromOthers
                ? `${latestFromOthers.author}: ${previewOf(latestFromOthers.body, language)}`
                : ''}
            </p>
          </div>
        </section>
        <ChatComposer
          key={group.id}
          group={group}
          replyingTo={replying?.groupId === group.id ? replying : null}
          editing={editing?.groupId === group.id ? editing : null}
          onDone={stopWriting}
        />
        <Modal
          open={removing !== null}
          onOpenChange={(open) => (open ? null : setRemoving(null))}
          title="Delete this message?"
          description="Everyone will see that it was deleted."
        >
          <div className="grid grid-cols-2 gap-2">
            <Button variant="ghost" onClick={() => setRemoving(null)}>
              Keep it
            </Button>
            <Button disabled={isChanging} onClick={remove}>
              Delete
            </Button>
          </div>
        </Modal>
      </div>
    </div>
  );
};
