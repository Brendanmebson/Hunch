'use client';

import { MAX_GROUP_NAME_LENGTH } from '@hunch/supabase';
import { Users } from 'lucide-react';
import { useId, useState, type FormEvent } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Modal } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { usePeopleMutation } from '@/lib/data/people-queries';
import { useCreateGroupMutation, useGroupsQuery } from '@/lib/data/queries';
import { socialErrorMessage } from './social-copy';

/** Invites a friend to one of your groups, or starts a new group with them. */
export const InviteModal = ({
  username,
  name,
  open,
  onClose,
}: {
  readonly username: string;
  readonly name: string;
  readonly open: boolean;
  readonly onClose: () => void;
}) => {
  const { data: groups } = useGroupsQuery();
  const { mutate, isPending } = usePeopleMutation();
  const create = useCreateGroupMutation();
  const [newName, setNewName] = useState('');
  const id = useId();
  const mine = (groups ?? []).filter((group) => group.kind === 'private');

  const invite = (groupId: string, groupName: string) =>
    mutate((people) => people.inviteToGroup(username, groupId), {
      onSuccess: () => {
        toast.success(`Invited @${username} to ${groupName}`);
        onClose();
      },
      onError: (error) => toast.error(socialErrorMessage(error)),
    });

  const startGroup = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    create.mutate(
      { name: newName, hideUntilPick: true },
      {
        onSuccess: (result) => {
          if (result.status === 'created') {
            setNewName('');
            invite(result.group.id, result.group.name);
          } else
            toast.error(
              result.status === 'limit_reached'
                ? `Free players can start ${result.limit} groups.`
                : 'Give the group a name.',
            );
        },
        onError: (error) => toast.error(socialErrorMessage(error)),
      },
    );
  };

  return (
    <Modal
      open={open}
      onOpenChange={(next) => (next ? null : onClose())}
      title={`Invite @${username}`}
      description="Pick a group, or start a new one together."
    >
      <ul className="grid gap-1.5">
        {mine.map((group) => {
          const isIn = group.memberNames.includes(name);
          return (
            <li key={group.id}>
              <button
                type="button"
                disabled={isIn || isPending}
                onClick={() => invite(group.id, group.name)}
                className="flex min-h-12 w-full items-center gap-3 rounded-xl border border-line px-4 text-left hover:border-pick disabled:opacity-50"
              >
                <Users aria-hidden="true" className="size-4 shrink-0" />
                <span className="min-w-0 flex-1 truncate font-semibold">{group.name}</span>
                {isIn ? <span className="text-caption text-mute">Already in</span> : null}
              </button>
            </li>
          );
        })}
      </ul>
      <form onSubmit={startGroup} className="mt-3 flex gap-2">
        <label htmlFor={id} className="sr-only">
          New group name
        </label>
        <Input
          id={id}
          value={newName}
          onChange={(event) => setNewName(event.target.value)}
          maxLength={MAX_GROUP_NAME_LENGTH}
          placeholder="New group name"
          required
        />
        <Button type="submit" size="lg" disabled={create.isPending || isPending}>
          Start
        </Button>
      </form>
    </Modal>
  );
};
