'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { useGroupByCodeQuery, useGroupsQuery, useJoinGroupMutation } from '@/lib/data/queries';
import { useActiveGroupStore } from '@/stores/active-group-store';

/** Where shared invite links land: /group/CHU-3MD. */
export const JoinGroupScreen = ({ code }: { readonly code: string }) => {
  const router = useRouter();
  const { data: group, isLoading } = useGroupByCodeQuery(code);
  const { data: myGroups } = useGroupsQuery();
  const join = useJoinGroupMutation();
  const selectGroup = useActiveGroupStore((state) => state.selectGroup);
  const isMember = Boolean(group && myGroups?.some((mine) => mine.id === group.id));

  const openGroup = (groupId: string) => {
    selectGroup(groupId);
    router.push('/today');
  };

  if (isLoading)
    return (
      <div className="mx-auto mt-10 h-48 max-w-md animate-pulse rounded-xl bg-surface" aria-busy="true" />
    );

  return (
    <section className="mx-auto max-w-md px-4 pt-10 pb-24">
      {group ? (
        <div className="rounded-xl border border-line bg-surface p-6">
          <p className="text-caption font-semibold text-mute">You’re invited to</p>
          <h1 className="mt-1 font-hero text-section leading-none font-extrabold break-words italic">
            {group.name}
          </h1>
          <p className="mt-3 text-small text-mute">
            {group.memberCount} {group.memberCount === 1 ? 'member' : 'members'}
            {group.hideUntilPick ? ' · calls hidden until you pick' : ''}. Your picks count in every group
            you’re in.
          </p>
          {isMember ? (
            <Button size="lg" className="mt-5 w-full" onClick={() => openGroup(group.id)}>
              You’re in. View the group
            </Button>
          ) : (
            <Button
              size="lg"
              className="mt-5 w-full"
              disabled={join.isPending}
              onClick={() =>
                join.mutate(code, {
                  onSuccess: (result) => {
                    if (result.status !== 'not_found') openGroup(result.group.id);
                  },
                })
              }
            >
              {join.isPending ? 'Joining…' : `Join ${group.name}`}
            </Button>
          )}
          {join.isError ? (
            <p role="alert" className="mt-3 text-small text-danger">
              Couldn’t join right now. Try again.
            </p>
          ) : null}
        </div>
      ) : (
        <div className="rounded-xl border border-line bg-surface p-6">
          <h1 className="font-hero text-section leading-none font-extrabold italic">
            No group with that code
          </h1>
          <p className="mt-3 text-small text-mute">
            The code <span className="font-semibold text-ink">{code}</span> doesn’t match a group. Check it
            with whoever sent it.
          </p>
          <Button asChild variant="ghost" className="mt-5">
            <Link href="/groups">Go to groups</Link>
          </Button>
        </div>
      )}
    </section>
  );
};
