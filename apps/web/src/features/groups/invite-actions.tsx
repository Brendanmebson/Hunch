'use client';

import type { Group } from '@hunch/types';
import { Check, Copy, MessageCircle } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { useTrackEvent } from '@/lib/data/queries';
import { inviteMessage, whatsAppShareUrl } from './invite';

/** How long the copy result stays on screen. */
const COPY_STATUS_MS = 2500;

/** Copy the invite, or share it on WhatsApp. Shown on the group's Home. */
export const InviteActions = ({ group }: { readonly group: Group }) => {
  const [copyStatus, setCopyStatus] = useState<'idle' | 'copied' | 'failed'>('idle');
  const track = useTrackEvent();
  const inviteCode = group.inviteCode;
  if (!inviteCode) return null;
  /** Built when used, so the link carries the address the player is actually on. */
  const invite = () => inviteMessage(group.name, inviteCode, window.location.origin);

  const copyInvite = async () => {
    track('invite_shared');
    try {
      await navigator.clipboard.writeText(invite());
      setCopyStatus('copied');
    } catch {
      setCopyStatus('failed');
    }
    window.setTimeout(() => setCopyStatus('idle'), COPY_STATUS_MS);
  };

  return (
    <div className="mt-3 flex flex-wrap items-center gap-2">
      <span className="font-display text-title font-bold tracking-wider">{inviteCode}</span>
      <Button variant="ghost" size="sm" onClick={() => void copyInvite()}>
        {copyStatus === 'copied' ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}
        {copyStatus === 'copied' ? 'Copied' : 'Copy invite'}
      </Button>
      <Button
        variant="ghost"
        size="sm"
        onClick={() => {
          track('invite_shared');
          window.open(whatsAppShareUrl(invite()), '_blank', 'noopener');
        }}
      >
        <MessageCircle aria-hidden="true" />
        Share on WhatsApp
      </Button>
      <p role="status" className="w-full text-caption text-mute">
        {copyStatus === 'copied' ? 'Invite copied. Paste it into WhatsApp or anywhere else.' : ''}
        {copyStatus === 'failed' ? `Couldn’t copy. Share the code ${inviteCode} instead.` : ''}
      </p>
    </div>
  );
};
