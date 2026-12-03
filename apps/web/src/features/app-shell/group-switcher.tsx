'use client';

import { Users } from 'lucide-react';
import { useRouter } from 'next/navigation';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectItemText,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useActiveGroup, useActiveGroupStore } from '@/stores/active-group-store';
import { useGroupsQuery } from '@/lib/data/queries';
import { cn } from '@/lib/cn';

/** Picks which group's calls, chat and table the app shows. */
export const GroupSwitcher = ({ className }: { readonly className?: string }) => {
  const { data: groups } = useGroupsQuery();
  const activeGroup = useActiveGroup();
  const selectGroup = useActiveGroupStore((state) => state.selectGroup);
  const router = useRouter();

  const switchGroup = (groupId: string) => {
    selectGroup(groupId);
    router.push('/today');
  };

  if (!groups || !activeGroup) {
    return (
      <span aria-hidden="true" className={cn('h-11 w-40 animate-pulse rounded-full bg-soft', className)} />
    );
  }

  return (
    <Select value={activeGroup.id} onValueChange={switchGroup}>
      <SelectTrigger
        aria-label={`Group: ${activeGroup.name}. Change group`}
        className={cn('max-w-56', className)}
      >
        <Users className="size-4 shrink-0 text-pick" aria-hidden="true" />
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {groups.map((group) => (
          <SelectItem key={group.id} value={group.id}>
            <span className="flex min-w-0 flex-col">
              <SelectItemText>{group.name}</SelectItemText>
              <span className="text-caption text-mute">
                {group.kind === 'global'
                  ? 'Everyone on Hunch'
                  : `Private · ${group.memberNames.length + 1} members`}
              </span>
            </span>
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
};
