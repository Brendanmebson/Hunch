'use client';

import { Globe, Users } from 'lucide-react';
import Link from 'next/link';
import { useGroupActivity } from '@/features/app-shell/group-activity';
import { cn } from '@/lib/cn';
import { useActiveGroupStore } from '@/stores/active-group-store';

/** On a laptop, every chat is one click away. Phones use the group switcher in the header. */
export const ChatGroups = ({ activeId }: { readonly activeId: string }) => {
  const { activity } = useGroupActivity();
  const selectGroup = useActiveGroupStore((state) => state.selectGroup);
  return (
    <aside aria-label="Your chats" className="sticky top-24 hidden lg:block">
      <h2 className="mb-3 font-display text-heading font-bold">Your chats</h2>
      <ul className="grid gap-1.5">
        {activity.map(({ group, unreadCount }) => {
          const Icon = group.kind === 'global' ? Globe : Users;
          return (
            <li key={group.id}>
              <button
                type="button"
                aria-current={group.id === activeId ? 'true' : undefined}
                onClick={() => selectGroup(group.id)}
                className={cn(
                  'flex w-full items-center gap-3 rounded-xl border px-4 py-3 text-left',
                  group.id === activeId
                    ? 'border-pick bg-pick text-pick-ink'
                    : 'border-line bg-surface hover:border-pick',
                )}
              >
                <Icon aria-hidden="true" className="size-4 shrink-0" />
                <span className="min-w-0 flex-1 truncate font-semibold">{group.name}</span>
                {unreadCount && group.id !== activeId ? (
                  <span className="rounded-full bg-danger px-1.5 py-px text-micro font-bold text-white tabular-nums">
                    +{unreadCount}
                  </span>
                ) : null}
              </button>
            </li>
          );
        })}
      </ul>
      <Link
        href="/groups"
        className="mt-3 inline-block text-small font-semibold underline underline-offset-2"
      >
        Manage groups
      </Link>
    </aside>
  );
};
