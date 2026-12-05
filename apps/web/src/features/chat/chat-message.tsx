import { GIFTS, RUN_SHOUT_OUT } from '@hunch/scoring';
import { YOU } from '@hunch/supabase';
import type { ChatMessage } from '@hunch/types';
import { memo } from 'react';
import { PlayerName } from '@/features/looks/player-name';
import { cn } from '@/lib/cn';
import { StreakIcon } from '@/components/progress-icons';
import { ItemArt } from '@/components/shop-art';
import { StickerArt, hasStickerArt } from '@/components/sticker-art';
import { PlayerFigure } from '@/features/profile/player-figure';

/** Gift messages carry the gift's name; the picture is looked up from it. */
const giftIdFor = (name: string): string => GIFTS.find((gift) => gift.name === name)?.id ?? '';

const timeFormat = new Intl.DateTimeFormat('en-GB', {
  hour: '2-digit',
  minute: '2-digit',
  timeZone: 'Africa/Lagos',
});

const MessageBody = ({ message, isMine }: { readonly message: ChatMessage; readonly isMine: boolean }) => {
  const { body } = message;
  switch (body.kind) {
    case 'text':
      return (
        <p
          className={cn(
            'px-3.5 py-2 break-words',
            isMine
              ? 'rounded-[14px_14px_4px_14px] bg-pick text-pick-ink'
              : 'rounded-[14px_14px_14px_4px] bg-soft text-ink',
          )}
        >
          {body.text}
        </p>
      );
    case 'sticker':
      return hasStickerArt(body.sticker) ? (
        <div className="flex flex-col items-start gap-0.5 py-1">
          <StickerArt sticker={body.sticker} className="size-20" />
          <p className="font-display text-small font-bold text-mute">{body.sticker}</p>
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
          <b className="mb-1 block font-display text-title">My Hunch Slip</b>
          <ul>
            {body.lines.map((line) => (
              <li key={line} className="break-words">
                {line}
              </li>
            ))}
          </ul>
        </div>
      );
    default:
      return assertNever(body);
  }
};

const assertNever = (value: never): never => {
  throw new Error(`Unhandled message: ${JSON.stringify(value)}`);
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
};

/** Your own icon is your photo or character. Other players' pictures aren't loaded here, so theirs is an initial. */
const MessageAvatar = ({ author, isMine }: { readonly author: string; readonly isMine: boolean }) =>
  isMine ? (
    <PlayerFigure size="small" />
  ) : (
    <span
      aria-hidden="true"
      className="grid size-9 shrink-0 place-items-center rounded-full bg-soft font-display text-caption font-bold text-ink"
    >
      {author.charAt(0).toUpperCase()}
    </span>
  );

export const ChatMessageItem = memo(({ message, run = 0 }: ChatMessageItemProps) => {
  const isMine = message.author === YOU;
  return (
    <li className={cn('max-w-[90%] sm:max-w-[78%]', isMine ? 'justify-self-end' : 'justify-self-start')}>
      <div className={cn('flex items-end gap-2', isMine && 'flex-row-reverse')}>
        <MessageAvatar author={message.author} isMine={isMine} />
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
          </p>
          <MessageBody message={message} isMine={isMine} />
        </div>
      </div>
    </li>
  );
});
ChatMessageItem.displayName = 'ChatMessageItem';
