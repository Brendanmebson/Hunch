import { YOU } from '@hunch/supabase';
import type { ChatMessage } from '@hunch/types';
import { memo } from 'react';
import { PlayerName } from '@/features/looks/player-name';
import { cn } from '@/lib/cn';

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
      return <p className="py-1 font-display text-score font-bold text-pick">{body.sticker}</p>;
    case 'gift':
      return (
        <div className="rounded-lg border-2 border-dashed border-referee bg-surface px-3.5 py-2.5 text-small">
          <b className="block font-display text-title">{body.gift}</b>
          {isMine ? `Sent to ${body.recipient}` : `For ${body.recipient === YOU ? 'you' : body.recipient}`}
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

export const ChatMessageItem = memo(({ message }: { readonly message: ChatMessage }) => {
  const isMine = message.author === YOU;
  return (
    <li className={cn('max-w-[90%] sm:max-w-[78%]', isMine ? 'justify-self-end' : 'justify-self-start')}>
      <p className={cn('mx-1.5 mb-0.5 text-caption text-mute', isMine && 'text-right')}>
        <PlayerName name={message.author} /> ·{' '}
        <time dateTime={message.sentAt}>{timeFormat.format(new Date(message.sentAt))}</time>
      </p>
      <MessageBody message={message} isMine={isMine} />
    </li>
  );
});
ChatMessageItem.displayName = 'ChatMessageItem';
