'use client';

import {
  MAX_GROUP_NAME_LENGTH,
  MAX_INVITE_CODE_LENGTH,
  type CreateGroupResult,
  type JoinGroupResult,
} from '@hunch/supabase';
import { useId, useState, type FormEvent } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/cn';
import { useCreateGroupMutation, useJoinGroupMutation } from '@/lib/data/queries';

type Feedback = { readonly tone: 'good' | 'bad'; readonly text: string };

const createFeedback = (result: CreateGroupResult): Feedback => {
  switch (result.status) {
    case 'created':
      return {
        tone: 'good',
        text: `${result.group.name} is ready. Share code ${result.group.inviteCode ?? ''} with your friends.`,
      };
    case 'limit_reached':
      return {
        tone: 'bad',
        text: `Free accounts can create ${result.limit} private groups. Hunch Pro removes the limit.`,
      };
    case 'invalid_name':
      return { tone: 'bad', text: `Give the group a name of up to ${MAX_GROUP_NAME_LENGTH} characters.` };
    default:
      return assertNever(result);
  }
};

const joinFeedback = (result: JoinGroupResult): Feedback => {
  switch (result.status) {
    case 'joined':
      return { tone: 'good', text: `Joined ${result.group.name}.` };
    case 'already_member':
      return { tone: 'good', text: `You’re already in ${result.group.name}.` };
    case 'not_found':
      return { tone: 'bad', text: 'No group uses that code. Check it with whoever sent it.' };
    default:
      return assertNever(result);
  }
};

const assertNever = (value: never): never => {
  throw new Error(`Unhandled result: ${JSON.stringify(value)}`);
};

const FeedbackLine = ({ feedback }: { readonly feedback: Feedback | null }) => (
  <p
    role="status"
    className={cn('min-h-5 text-small font-semibold', feedback?.tone === 'bad' ? 'text-danger' : 'text-pick')}
  >
    {feedback?.text}
  </p>
);

const formClasses = 'grid content-start gap-2.5 rounded-xl border border-line bg-soft p-4';

type GroupFormsProps = { readonly onGroupReady: (groupId: string) => void };

export const GroupForms = ({ onGroupReady }: GroupFormsProps) => {
  const createGroup = useCreateGroupMutation();
  const joinGroup = useJoinGroupMutation();
  const [createResult, setCreateResult] = useState<Feedback | null>(null);
  const [joinResult, setJoinResult] = useState<Feedback | null>(null);
  const nameId = useId();
  const hideId = useId();
  const codeId = useId();

  const submitCreate = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    createGroup.mutate(
      { name: String(data.get('name') ?? ''), hideUntilPick: data.get('hide') === 'on' },
      {
        onSuccess: (result) => {
          setCreateResult(createFeedback(result));
          if (result.status === 'created') {
            form.reset();
            onGroupReady(result.group.id);
          }
        },
        onError: () => setCreateResult({ tone: 'bad', text: 'Couldn’t create the group. Try again.' }),
      },
    );
  };

  const submitJoin = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    joinGroup.mutate(String(new FormData(form).get('code') ?? ''), {
      onSuccess: (result) => {
        setJoinResult(joinFeedback(result));
        if (result.status === 'joined') {
          form.reset();
          onGroupReady(result.group.id);
        }
      },
      onError: () => setJoinResult({ tone: 'bad', text: 'Couldn’t join right now. Try again.' }),
    });
  };

  return (
    <div className="mt-4 grid gap-3.5 md:grid-cols-2">
      <form onSubmit={submitCreate} className={formClasses}>
        <h2 className="font-display text-title font-bold">Create a private group</h2>
        <label htmlFor={nameId} className="text-small font-semibold">
          Group name
        </label>
        <Input
          id={nameId}
          name="name"
          maxLength={MAX_GROUP_NAME_LENGTH}
          placeholder="Estate Ballers"
          required
        />
        <label htmlFor={hideId} className="flex min-h-11 items-center gap-2.5 text-small">
          <input id={hideId} name="hide" type="checkbox" defaultChecked className="size-5 accent-pitch" />
          Hide the group’s call until each person picks
        </label>
        <Button type="submit" disabled={createGroup.isPending}>
          {createGroup.isPending ? 'Creating…' : 'Create group'}
        </Button>
        <FeedbackLine feedback={createResult} />
      </form>
      <form onSubmit={submitJoin} className={formClasses}>
        <h2 className="font-display text-title font-bold">Join with a code</h2>
        <label htmlFor={codeId} className="text-small font-semibold">
          Invite code
        </label>
        <Input
          id={codeId}
          name="code"
          maxLength={MAX_INVITE_CODE_LENGTH}
          placeholder="CHU-3MD"
          autoCapitalize="characters"
          autoComplete="off"
          spellCheck={false}
          required
        />
        <Button type="submit" disabled={joinGroup.isPending}>
          {joinGroup.isPending ? 'Joining…' : 'Join group'}
        </Button>
        <FeedbackLine feedback={joinResult} />
      </form>
    </div>
  );
};
