'use client';

import { GIFTS, RUN_SHOUT_OUT } from '@hunch/scoring';
import { CHAT_REACTIONS, YOU } from '@hunch/supabase';
import type { ChatMessage } from '@hunch/types';
import { Ban, ChevronDown, Copy, Pencil, Reply, Trash2 } from 'lucide-react';
import { memo, useState, type MouseEvent } from 'react';
import { toast } from 'sonner';
import { StreakIcon } from '@/components/progress-icons';
import { ItemArt } from '@/components/shop-art';
import { StickerArt, hasStickerArt } from '@/components/sticker-art';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { PlayerName } from '@/features/looks/player-name';
import { PlayerAvatar } from '@/features/profile/player-avatar';
import { cn } from '@/lib/cn';
import { splitMentions } from './mentions';
import { previewOf } from './message-preview';

/** Gift messages carry the gift's name; the picture is looked up from it. */
const giftIdFor = (name: string): string => GIFTS.find((gift) => gift.name === name)?.id ?? '';

const timeFormat = new Intl.DateTimeFormat('en-GB', {
  hour: '2-digit',
  minute: '2-digit',
  timeZone: 'Africa/Lagos',
});

export const messageElementId = (id: string): string => `message-${id}`;

/** What a message can have done to it. The functions must stay the same between renders. */
export type MessageActions = {
  readonly reply: (message: ChatMessage) => void;
  readonly edit: (message: ChatMessage) => void;
  readonly remove: (message: ChatMessage) => void;
  readonly react: (message: ChatMessage, emoji: string | null) => void;
  readonly jumpTo: (messageId: string) => void;
};

const MessageText = ({
  text,
  isMine,
  names,
}: {
  readonly text: string;
  readonly isMine: boolean;
  readonly names: ReadonlySet<string>;
}) =>
  splitMentions(text, names).map((part, index) =>
    part.name ? (
      <b
        key={`${part.text}-${index}`}
        className={cn('font-bold', isMine ? 'underline underline-offset-2' : 'text-pick')}
      >
        {part.text}
      </b>
    ) : (
      part.text
    ),
  );

const MessageBody = ({
  message,
  isMine,
  names,
}: {
  readonly message: ChatMessage;
  readonly isMine: boolean;
  readonly names: ReadonlySet<string>;
}) => {
  const { body } = message;
  switch (body.kind) {
    case 'text':
      return (
        <p
          className={cn(
            'px-3.5 py-2 break-words whitespace-pre-wrap',
            isMine
              ? 'rounded-[14px_14px_4px_14px] bg-pick text-pick-ink'
              : 'rounded-[14px_14px_14px_4px] bg-soft text-ink',
          )}
        >
          <MessageText text={body.text} isMine={isMine} names={names} />
        </p>
      );
    case 'sticker':
      return hasStickerArt(body.sticker) ? (
        <div role="img" aria-label={`Sticker: ${body.sticker}`} className="py-1">
          <StickerArt sticker={body.sticker} className="size-32" />
        </div>
      ) : (
        <p className="py-1 font-display text-score font-bold text-pick">{body.sticker}</p>
      );
    case 'gift':
      return (
        <div className="flex items-center gap-3 rounded-lg border-2 border-dashed border-referee bg-surface px-3 py-2.5 text-small">
          <ItemArt id={giftIdFor(body.gift)} className="size-11" />
          <span>
            <b className="block font-display text-title">{body.gift}</b>
            {isMine ? `Sent to ${body.recipient}` : `For ${body.recipient === YOU ? 'you' : body.recipient}`}
          </span>
        </div>
      );
    case 'slip':
      return (
        <div className="rounded-lg border-2 border-referee bg-surface px-3.5 py-2.5 text-small text-ink">
          <b className="mb-1 block font-display text-title">{isMine ? 'My' : 'A'} Hunch Slip</b>
          <ul>
            {body.lines.map((line) => (
              <li key={line} className="break-words">
                {line}
              </li>
            ))}
          </ul>
        </div>
      );
    case 'deleted':
      return (
        <p className="flex items-center gap-1.5 rounded-[14px] border border-line px-3.5 py-2 text-small text-mute italic">
          <Ban aria-hidden="true" className="size-3.5" />
          {previewOf(body)}
        </p>
      );
    default:
      return assertNever(body);
  }
};

const assertNever = (value: never): never => {
  throw new Error(`Unhandled message: ${JSON.stringify(value)}`);
};

/** The words being answered, above the answer. Tapping it goes to them. */
const Quote = ({
  original,
  onJump,
}: {
  readonly original: ChatMessage | null;
  readonly onJump: (id: string) => void;
}) =>
  original ? (
    <button
      type="button"
      onClick={() => onJump(original.id)}
      className="mb-1 block w-full min-w-0 rounded-lg border-l-4 border-pick bg-surface px-2.5 py-1 text-left text-caption shadow-[0_0_0_1px_var(--hunch-line)]"
    >
      <b className="block font-semibold text-pick">{original.author}</b>
      <span className="line-clamp-2 break-words text-mute">{previewOf(original.body)}</span>
    </button>
  ) : (
    <p className="mb-1 rounded-lg bg-surface px-2.5 py-1 text-caption text-mute">
      The message this answers is no longer here.
    </p>
  );

const Reactions = ({
  message,
  onReact,
}: {
  readonly message: ChatMessage;
  readonly onReact: MessageActions['react'];
}) => {
  const entries = Object.entries(message.reactions ?? {});
  if (!entries.length) return null;
  const byEmoji = CHAT_REACTIONS.flatMap((emoji) => {
    const players = entries.filter(([, chosen]) => chosen === emoji).map(([player]) => player);
    return players.length ? [{ emoji, players }] : [];
  });
  return (
    <ul aria-label="Reactions" className="mt-1 flex flex-wrap gap-1">
      {byEmoji.map(({ emoji, players }) => {
        const isMine = players.includes(YOU);
        return (
          <li key={emoji}>
            <button
              type="button"
              aria-pressed={isMine}
              aria-label={`${emoji} from ${players.join(', ')}`}
              title={players.join(', ')}
              onClick={() => onReact(message, isMine ? null : emoji)}
              className={cn(
                'inline-flex min-h-7 items-center gap-1 rounded-full border bg-surface px-2 text-caption',
                isMine ? 'border-pick' : 'border-line',
              )}
            >
              <span aria-hidden="true">{emoji}</span>
              <span className="tabular-nums">{players.length}</span>
            </button>
          </li>
        );
      })}
    </ul>
  );
};

const copy = (text: string) =>
  void navigator.clipboard
    .writeText(text)
    .then(() => toast.success('Copied.'))
    .catch(() => toast.error('Couldn’t copy that.'));

const ActionsMenu = ({
  message,
  isMine,
  isOpen,
  onOpenChange,
  actions,
}: {
  readonly message: ChatMessage;
  readonly isMine: boolean;
  readonly isOpen: boolean;
  readonly onOpenChange: (open: boolean) => void;
  readonly actions: MessageActions;
}) => {
  const { body } = message;
  const mine = message.reactions?.[YOU];
  return (
    <DropdownMenu open={isOpen} onOpenChange={onOpenChange}>
      <DropdownMenuTrigger
        aria-label={`Options for ${isMine ? 'your' : `${message.author}’s`} message`}
        className="grid size-8 shrink-0 place-items-center self-center rounded-full text-mute hover:bg-soft focus-visible:outline-3 focus-visible:outline-focus data-[state=open]:opacity-100 md:opacity-0 md:group-hover:opacity-100 md:focus-visible:opacity-100"
      >
        <ChevronDown aria-hidden="true" className="size-4" />
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align={isMine ? 'end' : 'start'}
        className="min-w-48"
        // Reply and edit move to the message box, so focus mustn't jump back here.
        onCloseAutoFocus={(event) => event.preventDefault()}
      >
        <div className="flex justify-between gap-0.5 px-1">
          {CHAT_REACTIONS.map((emoji) => (
            <DropdownMenuItem
              key={emoji}
              aria-label={`React ${emoji}`}
              className={cn('min-h-10 justify-center px-2 text-title', mine === emoji && 'bg-soft')}
              onSelect={() => actions.react(message, mine === emoji ? null : emoji)}
            >
              {emoji}
            </DropdownMenuItem>
          ))}
        </div>
        <DropdownMenuSeparator />
        <DropdownMenuItem onSelect={() => actions.reply(message)}>
          <Reply aria-hidden="true" />
          Reply
        </DropdownMenuItem>
        {body.kind === 'text' || body.kind === 'slip' ? (
          <DropdownMenuItem onSelect={() => copy(body.kind === 'text' ? body.text : body.lines.join('\n'))}>
            <Copy aria-hidden="true" />
            Copy
          </DropdownMenuItem>
        ) : null}
        {isMine && body.kind === 'text' ? (
          <DropdownMenuItem onSelect={() => actions.edit(message)}>
            <Pencil aria-hidden="true" />
            Edit
          </DropdownMenuItem>
        ) : null}
        {isMine && body.kind !== 'gift' ? (
          <DropdownMenuItem className="text-danger" onSelect={() => actions.remove(message)}>
            <Trash2 aria-hidden="true" />
            Delete
          </DropdownMenuItem>
        ) : null}
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

/** The ball and a number beside someone on a run of right picks. */
export const RunBadge = ({ run }: { readonly run: number }) => (
  <span className="inline-flex items-center gap-0.5 rounded-full bg-pick/10 py-px pr-1.5 pl-1 align-middle font-display text-caption font-bold text-ink">
    <StreakIcon className="size-3.5" />
    {run}
    <span className="sr-only"> right in a row</span>
  </span>
);

type ChatMessageItemProps = {
  readonly message: ChatMessage;
  /** The author's current run of right picks; the badge shows from RUN_SHOUT_OUT up. */
  readonly run?: number;
  /** The message this one answers: null if it can't be found, undefined if it isn't a reply. */
  readonly original: ChatMessage | null | undefined;
  /** Lower-cased names that can be tagged in this group. */
  readonly names: ReadonlySet<string>;
  readonly actions: MessageActions;
};

export const ChatMessageItem = memo(
  ({ message, run = 0, original, names, actions }: ChatMessageItemProps) => {
    const isMine = message.author === YOU;
    const isGone = message.body.kind === 'deleted';
    const [isMenuOpen, setIsMenuOpen] = useState(false);

    /** A right click, or a long press on Android, opens the same menu as the arrow. */
    const openMenu = (event: MouseEvent) => {
      if (isGone) return;
      event.preventDefault();
      setIsMenuOpen(true);
    };

    return (
      <li
        id={messageElementId(message.id)}
        className={cn(
          'group max-w-[95%] scroll-mt-24 rounded-xl transition-colors duration-700 sm:max-w-[80%]',
          isMine ? 'justify-self-end' : 'justify-self-start',
        )}
      >
        <div className={cn('flex items-end gap-2', isMine && 'flex-row-reverse')}>
          <PlayerAvatar name={message.author} />
          <div className="min-w-0">
            <p className={cn('mx-1.5 mb-0.5 text-caption text-mute', isMine && 'text-right')}>
              <PlayerName name={message.author} />
              {run >= RUN_SHOUT_OUT ? (
                <>
                  {' '}
                  <RunBadge run={run} />
                </>
              ) : null}{' '}
              · <time dateTime={message.sentAt}>{timeFormat.format(new Date(message.sentAt))}</time>
              {message.editedAt && !isGone ? ' · edited' : ''}
            </p>
            <div onContextMenu={openMenu}>
              {original !== undefined && !isGone ? (
                <Quote original={original} onJump={actions.jumpTo} />
              ) : null}
              <MessageBody message={message} isMine={isMine} names={names} />
            </div>
            <div className={cn('flex', isMine && 'justify-end')}>
              {isGone ? null : <Reactions message={message} onReact={actions.react} />}
            </div>
          </div>
          {isGone ? null : (
            <ActionsMenu
              message={message}
              isMine={isMine}
              isOpen={isMenuOpen}
              onOpenChange={setIsMenuOpen}
              actions={actions}
            />
          )}
        </div>
      </li>
    );
  },
);
ChatMessageItem.displayName = 'ChatMessageItem';
