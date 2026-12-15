'use client';

import { shopItemsIn, type ShopItem } from '@hunch/scoring';
import { MAX_MESSAGE_LENGTH, SocialError, YOU } from '@hunch/supabase';
import type { ChatMessage, Group } from '@hunch/types';
import { Check, Pencil, Reply, SendHorizontal, Smile, Sticker, Ticket, X } from 'lucide-react';
import { useEffect, useId, useRef, useState, type FormEvent, type KeyboardEvent } from 'react';
import { toast } from 'sonner';
import { GiftBoxIcon } from '@/components/shop-art';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { StickerPackModal } from '@/features/shop/sticker-pack-modal';
import { cn } from '@/lib/cn';
import { useChangeMessageMutation, useEntitlementsQuery, useSendMessageMutation } from '@/lib/data/queries';
import { PlayerAvatar } from '@/features/profile/player-avatar';
import { socialErrorMessage } from '@/features/people/social-copy';
import { GiftModal } from './gift-modal';
import { completeTag, tagBeingTyped } from './mentions';
import { previewOf } from './message-preview';
import { SlipPickerModal } from './slip-picker-modal';
import { useStickerLanguage } from '@/features/stickers/language';
import { LocalStickerArt } from '@/features/stickers/local-sticker-art';
import { stickerWords } from '@/features/stickers/words';

type StickerPack = Extract<ShopItem, { category: 'chat' }>;

const chipClasses =
  'inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-full border border-line bg-surface px-4 text-small font-medium transition-colors hover:border-pick';

/** How many names are offered while a tag is typed. */
const TAG_SUGGESTIONS = 5;

type ChatComposerProps = {
  readonly group: Group;
  readonly replyingTo: ChatMessage | null;
  readonly editing: ChatMessage | null;
  /** Ends replying or editing. */
  readonly onDone: () => void;
};

/** Message box with stickers, slips and gifts behind the smiley. Sits above the tab bar. */
export const ChatComposer = ({ group, replyingTo, editing, onDone }: ChatComposerProps) => {
  const send = useSendMessageMutation(group.id);
  const language = useStickerLanguage();
  const change = useChangeMessageMutation(group.id);
  const [slipOpen, setSlipOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const { data: entitlements } = useEntitlementsQuery();
  const [text, setText] = useState('');
  const [giftOpen, setGiftOpen] = useState(false);
  const [stickersOpen, setStickersOpen] = useState(false);
  const [toolsOpen, setToolsOpen] = useState(false);
  const [shownPack, setShownPack] = useState<StickerPack | null>(null);
  const inputId = useId();
  const panelId = useId();
  const toolsId = useId();
  const packs = shopItemsIn('chat').flatMap((item) => (item.category === 'chat' ? [item] : []));
  const owned = entitlements?.ownedItemIds ?? [];
  const mine = packs.filter((pack) => owned.includes(pack.id));
  const locked = packs.filter((pack) => !owned.includes(pack.id));
  const inputRef = useRef<HTMLInputElement>(null);
  /** Gifts are for friends in a private group, so Global has none. */
  const canGift = group.kind === 'private' && group.memberNames.length > 0;
  const sendFailed = (error: unknown) =>
    toast.error(
      error instanceof SocialError
        ? socialErrorMessage(error)
        : 'Message not sent. Check your connection and try again.',
    );
  const replyTo = replyingTo?.id;

  // Starting an edit puts the old words in the box; leaving it empties the box again.
  if ((editing?.id ?? null) !== editingId) {
    setEditingId(editing?.id ?? null);
    setText(editing?.body.kind === 'text' ? editing.body.text : '');
  }

  useEffect(() => {
    if (replyTo || editingId) inputRef.current?.focus();
  }, [replyTo, editingId]);

  const tag = tagBeingTyped(text);
  const suggestions =
    tag === null
      ? []
      : group.memberNames
          .filter((name) => name.toLowerCase().startsWith(tag.toLowerCase()))
          .slice(0, TAG_SUGGESTIONS);

  const tagSomeone = (name: string) => {
    setText((current) => completeTag(current, name));
    inputRef.current?.focus();
  };

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    const [first] = suggestions;
    if (event.key === 'Tab' && first && !event.shiftKey) {
      event.preventDefault();
      tagSomeone(first);
    }
    if (event.key === 'Escape') onDone();
  };

  const closeTools = () => {
    setToolsOpen(false);
    setStickersOpen(false);
  };

  const sent = () => {
    closeTools();
    setSlipOpen(false);
    onDone();
  };

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = text.trim();
    if (!trimmed || send.isPending || change.isPending) return;
    const finished = () => {
      setText('');
      onDone();
      inputRef.current?.focus();
    };
    if (editing) {
      change.mutate(
        { kind: 'edit', id: editing.id, text: trimmed },
        {
          onSuccess: finished,
          onError: (error) =>
            toast.error(
              error instanceof SocialError
                ? socialErrorMessage(error)
                : 'Couldn’t save that edit. Try again.',
            ),
        },
      );
      return;
    }
    send.mutate(
      { body: { kind: 'text', text: trimmed }, replyTo },
      { onSuccess: finished, onError: sendFailed },
    );
  };

  return (
    <div className="sticky bottom-[calc(3.5rem+var(--bar-inset))] z-20 border-t border-line bg-canvas/95 px-4 pt-3 pb-3 backdrop-blur sm:px-6 lg:bottom-0 lg:pr-28 lg:pb-[max(0.75rem,env(safe-area-inset-bottom))]">
      <div className="mx-auto max-w-[760px] lg:max-w-none">
        {toolsOpen ? (
          <div id={toolsId} className="mb-2 flex gap-1.5 overflow-x-auto">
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
            <button type="button" onClick={() => setSlipOpen(true)} className={chipClasses}>
              <Ticket aria-hidden className="size-4" />
              Slip
            </button>
            {canGift ? (
              <button type="button" onClick={() => setGiftOpen(true)} className={chipClasses}>
                <GiftBoxIcon />
                Gift
              </button>
            ) : null}
          </div>
        ) : null}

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
                      aria-label={`Send sticker: ${stickerWords(sticker, language)}`}
                      disabled={send.isPending}
                      onClick={() =>
                        send.mutate(
                          { body: { kind: 'sticker', sticker }, replyTo },
                          { onSuccess: sent, onError: sendFailed },
                        )
                      }
                      className="grid place-items-center rounded-lg bg-surface p-1.5 active:scale-95"
                    >
                      <LocalStickerArt sticker={sticker} className="size-16" />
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
                      <LocalStickerArt sticker={pack.stickers[0] ?? ''} className="size-12" />
                      {pack.name.replace(' stickers', '')}
                    </button>
                  ))}
                </div>
              </>
            ) : null}
          </div>
        ) : null}

        {suggestions.length ? (
          <ul aria-label="Tag someone" className="mb-2 flex gap-1.5 overflow-x-auto">
            {suggestions.map((name) => (
              <li key={name}>
                <button type="button" onClick={() => tagSomeone(name)} className={chipClasses}>
                  <PlayerAvatar name={name} className="size-6" />
                  {name}
                </button>
              </li>
            ))}
          </ul>
        ) : null}

        {(editing ?? replyingTo) ? (
          <div className="mb-2 flex items-center gap-2 rounded-lg border-l-4 border-pick bg-surface py-1 pr-1 pl-2.5">
            {editing ? (
              <Pencil aria-hidden="true" className="size-4 shrink-0 text-pick" />
            ) : (
              <Reply aria-hidden="true" className="size-4 shrink-0 text-pick" />
            )}
            <p className="min-w-0 flex-1 text-caption">
              <b className="block font-semibold text-pick">
                {editing
                  ? 'Editing your message'
                  : `Replying to ${replyingTo?.author === YOU ? 'yourself' : replyingTo?.author}`}
              </b>
              {replyingTo ? (
                <span className="block truncate text-mute">{previewOf(replyingTo.body, language)}</span>
              ) : null}
            </p>
            <button
              type="button"
              aria-label={editing ? 'Stop editing' : 'Stop replying'}
              onClick={onDone}
              className="grid size-9 shrink-0 place-items-center rounded-full hover:bg-soft"
            >
              <X aria-hidden="true" className="size-4" />
            </button>
          </div>
        ) : null}

        <form onSubmit={submit} className="flex items-center gap-2">
          <button
            type="button"
            aria-label={canGift ? 'Stickers, slip and gifts' : 'Stickers and slip'}
            aria-expanded={toolsOpen}
            aria-controls={toolsId}
            onClick={() => (toolsOpen ? closeTools() : setToolsOpen(true))}
            className={cn(
              'grid size-11 shrink-0 place-items-center rounded-full transition-colors focus-visible:outline-3 focus-visible:outline-focus',
              toolsOpen ? 'bg-pick text-pick-ink' : 'text-mute hover:bg-soft',
            )}
          >
            <Smile aria-hidden="true" className="size-6" />
          </button>
          <label htmlFor={inputId} className="sr-only">
            Message {group.name}
          </label>
          <Input
            ref={inputRef}
            id={inputId}
            value={text}
            onChange={(event) => setText(event.target.value)}
            onKeyDown={onKeyDown}
            maxLength={MAX_MESSAGE_LENGTH}
            placeholder={`Message ${group.name}`}
            autoComplete="off"
            enterKeyHint="send"
            className="min-w-0 flex-1"
          />
          <Button
            type="submit"
            size="lg"
            disabled={!text.trim() || send.isPending || change.isPending}
            aria-label={editing ? 'Save edit' : 'Send'}
          >
            {editing ? <Check aria-hidden="true" /> : <SendHorizontal aria-hidden="true" />}
            <span className="hidden sm:inline">{editing ? 'Save' : 'Send'}</span>
          </Button>
        </form>
      </div>
      {canGift ? <GiftModal group={group} open={giftOpen} onOpenChange={setGiftOpen} /> : null}
      <StickerPackModal pack={shownPack} onClose={() => setShownPack(null)} />
      <SlipPickerModal
        open={slipOpen}
        isSending={send.isPending}
        onClose={() => setSlipOpen(false)}
        onSend={(lines) =>
          send.mutate({ body: { kind: 'slip', lines }, replyTo }, { onSuccess: sent, onError: sendFailed })
        }
      />
    </div>
  );
};
