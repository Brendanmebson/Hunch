'use client';

import { shopItemsIn, type ShopItem } from '@hunch/scoring';
import { MAX_MESSAGE_LENGTH } from '@hunch/supabase';
import type { Group } from '@hunch/types';
import { SendHorizontal, Sticker } from 'lucide-react';
import { useId, useRef, useState, type FormEvent } from 'react';
import { toast } from 'sonner';
import { GiftBoxIcon } from '@/components/shop-art';
import { StickerArt } from '@/components/sticker-art';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { StickerPackModal } from '@/features/shop/sticker-pack-modal';
import { cn } from '@/lib/cn';
import { useEntitlementsQuery, useSendMessageMutation } from '@/lib/data/queries';
import { GiftModal } from './gift-modal';

type StickerPack = Extract<ShopItem, { category: 'chat' }>;

const chipClasses =
  'inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-full border border-line bg-surface px-4 text-small font-medium transition-colors hover:border-pick';

/** Message box, sticker shortcuts and the gift panel. Sits above the tab bar and clear of the slip button. */
export const ChatComposer = ({ group }: { readonly group: Group }) => {
  const send = useSendMessageMutation(group.id);
  const { data: entitlements } = useEntitlementsQuery();
  const [text, setText] = useState('');
  const [giftOpen, setGiftOpen] = useState(false);
  const [stickersOpen, setStickersOpen] = useState(false);
  const [shownPack, setShownPack] = useState<StickerPack | null>(null);
  const inputId = useId();
  const panelId = useId();
  const packs = shopItemsIn('chat').flatMap((item) => (item.category === 'chat' ? [item] : []));
  const owned = entitlements?.ownedItemIds ?? [];
  const mine = packs.filter((pack) => owned.includes(pack.id));
  const locked = packs.filter((pack) => !owned.includes(pack.id));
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

  return (
    <div className="sticky bottom-[calc(3.5rem+env(safe-area-inset-bottom))] z-20 border-t border-line bg-canvas/95 px-4 pt-3 pb-3 pr-24 backdrop-blur lg:bottom-0 lg:pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:px-6 sm:pr-28">
      <div className="mx-auto max-w-[760px]">
        <div className="mb-2 flex gap-1.5">
          <button
            type="button"
            aria-expanded={stickersOpen}
            aria-controls={panelId}
            onClick={() => setStickersOpen((open) => !open)}
            className={cn(chipClasses, stickersOpen && 'border-pick bg-pick text-pick-ink')}
          >
            <Sticker aria-hidden className="size-4" />
            Stickers
          </button>
          {canGift ? (
            <button type="button" onClick={() => setGiftOpen(true)} className={chipClasses}>
              <GiftBoxIcon />
              Gift
            </button>
          ) : null}
        </div>

        {stickersOpen ? (
          <div id={panelId} className="mb-2 max-h-[38dvh] overflow-y-auto rounded-xl bg-soft p-3">
            {mine.map((pack) => (
              <section key={pack.id} aria-label={pack.name} className="mb-3">
                <h2 className="mb-1.5 text-caption font-semibold text-mute">{pack.name}</h2>
                <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
                  {pack.stickers.map((sticker) => (
                    <button
                      key={sticker}
                      type="button"
                      aria-label={`Send sticker: ${sticker}`}
                      disabled={send.isPending}
                      onClick={() =>
                        send.mutate(
                          { kind: 'sticker', sticker },
                          { onSuccess: () => setStickersOpen(false), onError: sendFailed },
                        )
                      }
                      className="grid place-items-center rounded-lg bg-surface p-1.5 active:scale-95"
                    >
                      <StickerArt sticker={sticker} className="size-16" />
                    </button>
                  ))}
                </div>
              </section>
            ))}
            {locked.length ? (
              <>
                <h2 className="mb-1.5 text-caption font-semibold text-mute">
                  {mine.length ? 'More packs' : 'Get a pack to start sending stickers'}
                </h2>
                <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
                  {locked.map((pack) => (
                    <button
                      key={pack.id}
                      type="button"
                      onClick={() => setShownPack(pack)}
                      className="grid place-items-center gap-1 rounded-lg border border-line bg-surface p-2 text-center text-micro font-semibold"
                    >
                      <StickerArt sticker={pack.stickers[0] ?? ''} className="size-12" />
                      {pack.name.replace(' stickers', '')}
                    </button>
                  ))}
                </div>
              </>
            ) : null}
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
      {canGift ? <GiftModal group={group} open={giftOpen} onOpenChange={setGiftOpen} /> : null}
      <StickerPackModal pack={shownPack} onClose={() => setShownPack(null)} />
    </div>
  );
};
