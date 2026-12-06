'use client';

import { InsufficientCoinsError, MAX_MESSAGE_LENGTH } from '@hunch/supabase';
import { GIFTS, stickersFrom } from '@hunch/scoring';
import type { Group } from '@hunch/types';
import { SendHorizontal } from 'lucide-react';
import Link from 'next/link';
import { useId, useRef, useState, type FormEvent } from 'react';
import { toast } from 'sonner';
import { CoinIcon } from '@/components/coin-icon';
import { GiftBoxIcon, ItemArt } from '@/components/shop-art';
import { StickerArt } from '@/components/sticker-art';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/cn';
import {
  useCoinBalanceQuery,
  useEntitlementsQuery,
  useSendGiftMutation,
  useSendMessageMutation,
} from '@/lib/data/queries';

const chipClasses =
  'inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-full border border-line bg-surface px-4 text-small font-medium transition-colors hover:border-pick';

/** Message box, sticker shortcuts and the gift panel. Sits above the tab bar and clear of the slip button. */
export const ChatComposer = ({ group }: { readonly group: Group }) => {
  const send = useSendMessageMutation(group.id);
  const sendGift = useSendGiftMutation(group.id);
  const { data: entitlements } = useEntitlementsQuery();
  const { data: balance } = useCoinBalanceQuery();
  const [text, setText] = useState('');
  const [giftOpen, setGiftOpen] = useState(false);
  const [recipient, setRecipient] = useState(group.memberNames[0] ?? '');
  const inputId = useId();
  const recipientId = useId();
  const stickers = stickersFrom(entitlements?.ownedItemIds ?? []);
  const inputRef = useRef<HTMLInputElement>(null);
  /** Gifts are for friends in a private group, so Global has none. */
  const canGift = group.kind === 'private' && group.memberNames.length > 0;
  const sendFailed = () => toast.error('Message not sent. Check your connection and try again.');

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = text.trim();
    if (!trimmed || send.isPending) return;
    send.mutate(
      { kind: 'text', text: trimmed },
      {
        onSuccess: () => {
          setText('');
          inputRef.current?.focus();
        },
        onError: sendFailed,
      },
    );
  };

  const giveGift = (giftId: string, giftName: string) =>
    sendGift.mutate(
      { recipient, giftId },
      {
        onSuccess: () => {
          setGiftOpen(false);
          toast.success(`Sent ${giftName} to ${recipient}`);
        },
        onError: (error) =>
          toast.error(
            error instanceof InsufficientCoinsError
              ? 'Not enough coins for that gift.'
              : 'Gift not sent. Try again.',
          ),
      },
    );

  return (
    <div className="sticky bottom-[calc(3.5rem+env(safe-area-inset-bottom))] z-20 border-t border-line bg-canvas/95 px-4 pt-3 pb-3 pr-24 backdrop-blur lg:bottom-0 lg:pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:px-6 sm:pr-28">
      <div className="mx-auto max-w-[760px]">
        <div className="-mx-1 mb-2 flex gap-1.5 overflow-x-auto px-1 pb-1">
          {stickers.map((sticker) => (
            <button
              key={sticker}
              type="button"
              className={chipClasses}
              onClick={() => send.mutate({ kind: 'sticker', sticker }, { onError: sendFailed })}
              disabled={send.isPending}
            >
              <StickerArt sticker={sticker} className="size-6" />
              {sticker}
            </button>
          ))}
          {canGift ? (
            <button
              type="button"
              aria-expanded={giftOpen}
              onClick={() => setGiftOpen((open) => !open)}
              className={cn(chipClasses, giftOpen && 'border-pick bg-pick text-pick-ink')}
            >
              <GiftBoxIcon />
              Gift
            </button>
          ) : null}
          {stickers.length ? null : (
            <Link href="/shop" className={chipClasses}>
              Get stickers
            </Link>
          )}
        </div>

        {giftOpen && canGift ? (
          <div className="mb-2 flex flex-wrap items-center gap-2 rounded-lg bg-soft p-2.5">
            <label htmlFor={recipientId} className="text-small font-semibold">
              To
            </label>
            <select
              id={recipientId}
              value={recipient}
              onChange={(event) => setRecipient(event.target.value)}
              className="min-h-11 rounded-lg border border-line bg-surface px-2.5"
            >
              {group.memberNames.map((name) => (
                <option key={name}>{name}</option>
              ))}
            </select>
            {GIFTS.map((gift) => (
              <Button
                key={gift.id}
                variant="ghost"
                size="sm"
                disabled={sendGift.isPending || (balance ?? 0) < gift.price}
                onClick={() => giveGift(gift.id, gift.name)}
              >
                <ItemArt id={gift.id} className="size-6" />
                {gift.name} · <CoinIcon className="size-4" />
                {gift.price}
              </Button>
            ))}
          </div>
        ) : null}

        <form onSubmit={submit} className="flex gap-2">
          <label htmlFor={inputId} className="sr-only">
            Message {group.name}
          </label>
          <Input
            ref={inputRef}
            id={inputId}
            value={text}
            onChange={(event) => setText(event.target.value)}
            maxLength={MAX_MESSAGE_LENGTH}
            placeholder={`Message ${group.name}`}
            autoComplete="off"
            enterKeyHint="send"
          />
          <Button type="submit" size="lg" disabled={!text.trim() || send.isPending} aria-label="Send">
            <SendHorizontal aria-hidden="true" />
            <span className="hidden sm:inline">Send</span>
          </Button>
        </form>
      </div>
    </div>
  );
};
