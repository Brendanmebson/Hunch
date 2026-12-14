'use client';

import { isPickWindowOpen } from '@hunch/scoring';
import Link from 'next/link';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Modal } from '@/components/ui/dialog';
import { shareLines } from '@/features/slip/share-lines';
import { useSlipStore } from '@/features/slip/slip-store';
import { useDataSource } from '@/lib/data/data-source-context';
import { useFixturesQuery, useMyPicksQuery } from '@/lib/data/queries';

type SlipPickerProps = {
  readonly open: boolean;
  readonly isSending: boolean;
  readonly onClose: () => void;
  readonly onSend: (lines: readonly string[]) => void;
};

/** Choose which matches from your Hunch Slip to drop into the chat. */
export const SlipPickerModal = ({ open, isSending, onClose, onSend }: SlipPickerProps) => (
  <Modal
    open={open}
    onOpenChange={(next) => (next ? null : onClose())}
    title="Share your Hunch Slip"
    description="Pick the matches you want the group to see."
  >
    {open ? <SlipLines isSending={isSending} onSend={onSend} onClose={onClose} /> : null}
  </Modal>
);

const SlipLines = ({ isSending, onSend, onClose }: Omit<SlipPickerProps, 'open'>) => {
  const dataSource = useDataSource();
  const { data: fixtures } = useFixturesQuery();
  const { data: saved } = useMyPicksQuery();
  const drafts = useSlipStore((state) => state.drafts);
  /** Everything starts ticked; this holds what's been unticked. */
  const [left, setLeft] = useState<ReadonlySet<string>>(new Set());
  const now = dataSource.now();
  const lines = shareLines(
    (fixtures ?? []).filter((fixture) => isPickWindowOpen(fixture, now)),
    saved ?? {},
    drafts,
  );
  const chosen = lines.filter((line) => !left.has(line));

  if (!lines.length) {
    return (
      <div className="grid gap-3">
        <p className="text-small text-mute">You haven’t picked any open match yet.</p>
        <Button asChild onClick={onClose}>
          <Link href="/today">Make some picks</Link>
        </Button>
      </div>
    );
  }

  const toggle = (line: string) =>
    setLeft((current) => {
      const next = new Set(current);
      if (!next.delete(line)) next.add(line);
      return next;
    });

  return (
    <>
      <ul className="grid gap-1">
        {lines.map((line) => (
          <li key={line}>
            <label className="flex min-h-11 items-center gap-3 rounded-lg bg-soft px-3 py-2 text-small">
              <input
                type="checkbox"
                className="size-5 shrink-0 accent-pitch"
                checked={!left.has(line)}
                onChange={() => toggle(line)}
              />
              <span className="min-w-0 break-words">{line}</span>
            </label>
          </li>
        ))}
      </ul>
      <Button
        size="lg"
        className="mt-4 w-full"
        disabled={!chosen.length || isSending}
        onClick={() => onSend(chosen)}
      >
        Send to chat
      </Button>
    </>
  );
};
