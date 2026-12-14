'use client';

import { ChevronDown, Globe, Users } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { cn } from '@/lib/cn';
import { plural } from '@/lib/format';
import { useActiveGroup, useActiveGroupStore } from '@/stores/active-group-store';
import { useChatReadStore } from '@/stores/chat-read-store';
import { useGroupActivity, type GroupActivity } from './group-activity';

/** How many of the most recently active private groups the menu lists. */
const MOST_ACTIVE_COUNT = 3;

const GroupIcon = ({ kind }: { readonly kind: GroupActivity['group']['kind'] }) =>
  kind === 'global' ? (
    <Globe aria-hidden="true" className="size-4 shrink-0 text-pick" />
  ) : (
    <Users aria-hidden="true" className="size-4 shrink-0 text-pick" />
  );

/** A red "+N" for unread messages. Renders nothing when there are none. */
const UnreadBadge = ({ count }: { readonly count: number }) =>
  count > 0 ? (
    <span className="ml-auto shrink-0 rounded-full bg-danger px-1.5 py-px text-micro font-bold text-white tabular-nums">
      +{count}
    </span>
  ) : null;

/** Picks which group's calls, chat and table the app shows. */
export const GroupSwitcher = ({ className }: { readonly className?: string }) => {
  const activeGroup = useActiveGroup();
  const selectGroup = useActiveGroupStore((state) => state.selectGroup);
  const router = useRouter();
  const { activity } = useGroupActivity();
  const markRead = useChatReadStore((state) => state.markRead);
  const activeId = activeGroup?.id ?? null;
  const activeLastSentAt = activity.find((entry) => entry.group.id === activeId)?.lastSentAt ?? null;

  // The group you're in counts as seen, wherever you switched to it from.
  useEffect(() => {
    if (activeId && activeLastSentAt) markRead(activeId, activeLastSentAt);
  }, [activeId, activeLastSentAt, markRead]);

  if (!activeGroup) {
    return (
      <span aria-hidden="true" className={cn('h-11 w-40 animate-pulse rounded-full bg-soft', className)} />
    );
  }

  const switchGroup = (groupId: string) => {
    selectGroup(groupId);
    router.push('/home');
  };

  const globals = activity.filter((entry) => entry.group.kind === 'global');
  const privateGroups = activity.filter((entry) => entry.group.kind === 'private');
  const mostActive = [...privateGroups]
    .sort((a, b) => (b.lastSentAt ?? '').localeCompare(a.lastSentAt ?? ''))
    .slice(0, MOST_ACTIVE_COUNT);

  const row = ({ group, unreadCount }: GroupActivity) => (
    <DropdownMenuItem
      key={group.id}
      onSelect={() => switchGroup(group.id)}
      aria-current={group.id === activeGroup.id ? 'true' : undefined}
      className={cn(group.id === activeGroup.id && 'font-semibold')}
    >
      <GroupIcon kind={group.kind} />
      <span className="min-w-0 flex-1">
        <span className="block truncate">{group.name}</span>
        <span className="block text-caption text-mute">
          {group.kind === 'global'
            ? 'Everyone on Hunch'
            : `Private · ${group.memberNames.length + 1} members`}
        </span>
      </span>
      <UnreadBadge count={unreadCount} />
    </DropdownMenuItem>
  );

  const otherUnread = activity.filter(
    (entry) => entry.group.id !== activeGroup.id && entry.unreadCount > 0,
  ).length;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        data-tour="group-switcher"
        aria-label={`Group: ${activeGroup.name}${otherUnread ? `, ${plural(otherUnread, 'group')} with new messages` : ''}. Change group`}
        className={cn(
          'inline-flex h-11 max-w-56 min-w-0 items-center gap-1.5 rounded-full border border-line bg-surface px-3 sm:gap-2 sm:px-3.5 text-small font-semibold transition-colors hover:border-pick',
          className,
        )}
      >
        <span className="hidden shrink-0 sm:inline-flex">
          <GroupIcon kind={activeGroup.kind} />
        </span>
        <span className="truncate">{activeGroup.name}</span>
        <UnreadBadge count={otherUnread} />
        <ChevronDown aria-hidden="true" className="size-4 shrink-0 text-mute" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-72">
        {globals.map(row)}
        {mostActive.length ? (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuLabel className="text-micro tracking-wide text-mute uppercase">
              Most active
            </DropdownMenuLabel>
            {mostActive.map(row)}
          </>
        ) : null}
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild>
          <Link href="/groups">View all groups</Link>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};
