'use client';

import { GIFTS, type Gift } from '@hunch/scoring';
import { InsufficientCoinsError } from '@hunch/supabase';
import type { Group } from '@hunch/types';
import Link from 'next/link';
import { useState } from 'react';
import { toast } from 'sonner';
import { CoinIcon } from '@/components/coin-icon';
import { ItemArt } from '@/components/shop-art';
import { Button } from '@/components/ui/button';
import { Modal } from '@/components/ui/dialog';
import { PlayerAvatar } from '@/features/profile/player-avatar';
import { cn } from '@/lib/cn';
import { useCoinBalanceQuery, useSendGiftMutation } from '@/lib/data/queries';

const tileClasses = (isOn: boolean) =>
  cn(
    'flex min-w-0 flex-col items-center gap-1.5 rounded-xl border-2 p-2.5 text-center text-caption font-semibold',
    isOn ? 'border-pick bg-pick/10' : 'border-line hover:border-pick',
  );

/** Who, then what, then send. */
export const GiftModal = ({
  group,
  open,
  onOpenChange,
}: {
  readonly group: Group;
  readonly open: boolean;
  readonly onOpenChange: (open: boolean) => void;
}) => {
  const sendGift = useSendGiftMutation(group.id);
  const { data: balance = 0 } = useCoinBalanceQuery();
  const [recipient, setRecipient] = useState<string | null>(null);
  const [gift, setGift] = useState<Gift | null>(null);

  const change = (next: boolean) => {
    if (!next) {
      setRecipient(null);
      setGift(null);
    }
    onOpenChange(next);
  };

  const send = () => {
    if (!recipient || !gift) return;
    sendGift.mutate(
      { recipient, giftId: gift.id },
      {
        onSuccess: () => {
          toast.success(`Sent ${gift.name} to ${recipient}`);
          change(false);
        },
        onError: (error) =>
          toast.error(
            error instanceof InsufficientCoinsError
              ? 'Not enough coins for that gift.'
              : 'Gift not sent. Try again.',
          ),
      },
    );
  };

  return (
    <Modal
      open={open}
      onOpenChange={change}
      title={recipient ? `A gift for ${recipient}` : 'Send a gift'}
      description={recipient ? `You have ${balance} coins.` : 'Who’s it for?'}
    >
      {recipient ? (
        <>
          <div className="mb-3 flex items-center gap-3">
            <PlayerAvatar name={recipient} className="size-14" />
            <b className="min-w-0 flex-1 truncate">{recipient}</b>
            <Button variant="ghost" size="sm" onClick={() => setRecipient(null)}>
              Change
            </Button>
          </div>
          <div className="grid grid-cols-3 gap-2">
            {GIFTS.map((option) => (
              <button
                key={option.id}
                type="button"
                aria-pressed={gift?.id === option.id}
                disabled={balance < option.price}
                onClick={() => setGift(option)}
                className={cn(tileClasses(gift?.id === option.id), 'disabled:opacity-40')}
              >
                <ItemArt id={option.id} className="size-12" />
                <span>{option.name}</span>
                <span className="flex items-center gap-1 text-mute">
                  <CoinIcon className="size-3.5" />
                  {option.price}
                </span>
              </button>
            ))}
          </div>
          <Button size="lg" className="mt-4 w-full" disabled={!gift || sendGift.isPending} onClick={send}>
            {gift ? `Send ${gift.name}` : 'Choose a gift'}
          </Button>
          {GIFTS.every((option) => balance < option.price) ? (
            <p className="mt-2 text-small text-mute">
              Not enough coins yet.{' '}
              <Link href="/missions" className="font-semibold text-ink underline underline-offset-2">
                Earn some
              </Link>
            </p>
          ) : null}
        </>
      ) : (
        <ul className="grid grid-cols-3 gap-2 sm:grid-cols-4">
          {[...new Set(group.memberNames)].map((name) => (
            <li key={name} className="grid">
              <button type="button" onClick={() => setRecipient(name)} className={tileClasses(false)}>
                <PlayerAvatar name={name} className="size-14" />
                <span className="w-full truncate">{name}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </Modal>
  );
};
