'use client';

import { useRouter } from 'next/navigation';
import { PageHeader } from '@/components/page-header';
import { useGroupsQuery } from '@/lib/data/queries';
import { useActiveGroup, useActiveGroupStore } from '@/stores/active-group-store';
import { GroupCard } from './group-card';
import { GroupForms } from './group-forms';

export const GroupsScreen = () => {
  const router = useRouter();
  const { data: groups } = useGroupsQuery();
  const activeGroup = useActiveGroup();
  const selectGroup = useActiveGroupStore((state) => state.selectGroup);

  /** Every way into a group lands on its Home, not Today. */
  const openGroup = (groupId: string) => {
    selectGroup(groupId);
    router.push('/home');
  };

  return (
    <section className="mx-auto max-w-[1180px] px-4 pt-8 pb-24 sm:px-6">
      <PageHeader title="Groups">
        Global is everyone on Hunch. Private groups are just you and the people you share the code with. Your
        picks on a match count in every group you’re in.
      </PageHeader>
      {groups ? (
        <div className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,18.75rem),1fr))] gap-3.5">
          {groups.map((group) => (
            <GroupCard
              key={group.id}
              group={group}
              isActive={group.id === activeGroup?.id}
              onView={openGroup}
            />
          ))}
        </div>
      ) : (
        <div className="h-40 animate-pulse rounded-xl bg-surface" aria-busy="true" />
      )}
      <GroupForms onGroupReady={openGroup} />
    </section>
  );
};
