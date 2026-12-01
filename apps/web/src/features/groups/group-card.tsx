'use client';

import type { Group } from '@hunch/types';
import { Check, Copy, MessageCircle } from 'lucide-react';
import { useState } from 'react';
import { shopItemById } from '@hunch/scoring';
import { activePerks } from '@hunch/supabase';
import { Button } from '@/components/ui/button';
import { useEntitlementsQuery } from '@/lib/data/queries';
import { cn } from '@/lib/cn';
import { inviteMessage, whatsAppShareUrl } from './invite';

type GroupCardProps = {
  readonly group: Group;
  readonly isActive: boolean;
  readonly onView: (groupId: string) => void;
};

/** How long the copy result stays on screen. */
const COPY_STATUS_MS = 2500;

const memberLine = (group: Group): string => {
  if (group.kind === 'global') return 'All players worldwide';
  const count = group.memberNames.length + 1;
  return `${count} ${count === 1 ? 'member' : 'members'}${group.hideUntilPick ? ' · calls hidden until you pick' : ''}`;
};

/** The perks a private group has: bought with coins, or all of them with Group Pro. */
const GroupPerksLine = ({ groupId }: { readonly groupId: string }) => {
  const { data: entitlements } = useEntitlementsQuery();
  if (!entitlements) return null;
  const perks = activePerks(entitlements, groupId);
  if (!perks.length) return null;
  return (
    <p className="text-small">
      <span className="mr-1.5 rounded-sm bg-referee px-1.5 py-0.5 text-micro font-bold text-referee-ink">
        {entitlements.groupProGroupId === groupId ? 'Group Pro' : 'Perks'}
      </span>
      {perks
        .map((perkId) => shopItemById(perkId)?.name)
        .filter(Boolean)
        .join(' · ')}
    </p>
  );
};

export const GroupCard = ({ group, isActive, onView }: GroupCardProps) => {
  const [copyStatus, setCopyStatus] = useState<'idle' | 'copied' | 'failed'>('idle');
  const inviteCode = group.inviteCode;
  /** Built when used, so the link carries the address the player is actually on. */
  const invite = () => (inviteCode ? inviteMessage(group.name, inviteCode, window.location.origin) : '');

  const copyInvite = async () => {
    try {
      await navigator.clipboard.writeText(invite());
      setCopyStatus('copied');
    } catch {
      setCopyStatus('failed');
    }
    window.setTimeout(() => setCopyStatus('idle'), COPY_STATUS_MS);
  };

  return (
    <article
      className={cn(
        'flex flex-col gap-3 rounded-xl border bg-surface p-4',
        isActive ? 'border-pick shadow-[inset_0_0_0_1px_var(--hunch-pick)]' : 'border-line',
      )}
    >
      <div className="flex items-start gap-2">
        <h2 className="mr-auto min-w-0 font-display text-heading leading-tight font-bold break-words">
          {group.name}
        </h2>
        <span
          className={cn(
            'shrink-0 rounded-sm px-2 py-0.5 text-micro font-bold',
            group.kind === 'global' ? 'bg-referee text-referee-ink' : 'bg-soft text-mute',
          )}
        >
          {group.kind === 'global' ? 'Global' : 'Private'}
        </span>
      </div>
      <p className="text-small text-mute">{memberLine(group)}</p>
      <GroupPerksLine groupId={group.id} />

      {group.inviteCode ? (
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-display text-title font-bold tracking-wider">{group.inviteCode}</span>
          <Button variant="ghost" size="sm" onClick={() => void copyInvite()}>
            {copyStatus === 'copied' ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}
            {copyStatus === 'copied' ? 'Copied' : 'Copy invite'}
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => window.open(whatsAppShareUrl(invite()), '_blank', 'noopener')}
          >
            <MessageCircle aria-hidden="true" />
            Share on WhatsApp
          </Button>
          <p role="status" className="w-full text-caption text-mute">
            {copyStatus === 'copied' ? 'Invite copied. Paste it into WhatsApp or anywhere else.' : ''}
            {copyStatus === 'failed'
              ? `Couldn’t copy. Share the code ${group.inviteCode ?? ''} instead.`
              : ''}
          </p>
        </div>
      ) : null}

      {group.kind === 'private' && !group.memberNames.length ? (
        <p className="text-small">
          Share the code so friends can join. Until they do, the call is just yours, and a call needs two
          picks.
        </p>
      ) : null}

      <div className="mt-auto pt-1">
        {isActive ? (
          <p className="font-semibold text-pick">Viewing this group</p>
        ) : (
          <Button onClick={() => onView(group.id)}>View group</Button>
        )}
      </div>
    </article>
  );
};
