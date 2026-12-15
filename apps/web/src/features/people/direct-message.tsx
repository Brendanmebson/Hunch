'use client';

import { presentById } from '@hunch/scoring';
import type { DirectMessage } from '@hunch/types';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { CoinIcon } from '@/components/coin-icon';
import { Button } from '@/components/ui/button';
import { LocalStickerArt } from '@/features/stickers/local-sticker-art';
import { cn } from '@/lib/cn';

const timeFormat = new Intl.DateTimeFormat('en-GB', {
  hour: '2-digit',
  minute: '2-digit',
  timeZone: 'Africa/Lagos',
});
const dayFormat = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' });

const STATUS = { pending: 'Waiting', accepted: 'Accepted', declined: 'Declined', paid: 'Paid' } as const;

type Props = {
  readonly message: DirectMessage;
  readonly username: string;
  readonly isBusy: boolean;
  readonly onAnswer: (messageId: string, accept: boolean) => void;
};

/** A boxed message: coins, presents and invites, with yes and no when it's asking you. */
const Card = ({
  title,
  children,
  status,
  ask,
}: {
  readonly title: ReactNode;
  readonly children?: ReactNode;
  readonly status?: keyof typeof STATUS;
  /** Set when this is theirs and still waiting on you. */
  readonly ask?: {
    readonly yes: string;
    readonly isBusy: boolean;
    readonly answer: (accept: boolean) => void;
  };
}) => (
  <div className="min-w-52 rounded-xl border-2 border-referee bg-surface px-3 py-2 text-small text-ink">
    <b className="flex items-center gap-1.5 font-display text-title">{title}</b>
    {children}
    {ask ? (
      <div className="mt-2 grid grid-cols-2 gap-2">
        <Button size="sm" variant="ghost" disabled={ask.isBusy} onClick={() => ask.answer(false)}>
          No
        </Button>
        <Button size="sm" disabled={ask.isBusy} onClick={() => ask.answer(true)}>
          {ask.yes}
        </Button>
      </div>
    ) : status ? (
      <span className="mt-1 block text-caption font-semibold text-mute">{STATUS[status]}</span>
    ) : null}
  </div>
);

const Body = ({ message, username, isBusy, onAnswer }: Props) => {
  const { body, fromYou } = message;
  const askFor = (status: string, yes: string) =>
    !fromYou && status === 'pending'
      ? { ask: { yes, isBusy, answer: (accept: boolean) => onAnswer(message.id, accept) } }
      : {};
  switch (body.kind) {
    case 'text':
      return (
        <p
          className={cn(
            'px-3 py-1.5 text-small break-words whitespace-pre-wrap',
            fromYou
              ? 'rounded-[14px_14px_4px_14px] bg-pick text-pick-ink'
              : 'rounded-[14px_14px_14px_4px] bg-soft text-ink',
          )}
        >
          {body.text}
        </p>
      );
    case 'sticker':
      return <LocalStickerArt sticker={body.sticker} className="size-28" />;
    case 'coins':
      return (
        <Card
          title={
            <>
              <CoinIcon /> {body.amount} coins
            </>
          }
        >
          {fromYou ? `Sent to @${username}` : 'For you'}
        </Card>
      );
    case 'coin_request':
      return (
        <Card title={`${body.amount} coins, please`} status={body.status} {...askFor(body.status, 'Pay')} />
      );
    case 'present':
      return (
        <Card title={presentById(body.present)?.name ?? 'A present'}>
          {fromYou ? `Sent to @${username}` : 'For you'}
        </Card>
      );
    case 'group_invite':
      return (
        <Card title={body.groupName} status={body.status} {...askFor(body.status, 'Join')}>
          Group invite
          {body.status === 'accepted' ? (
            <Link href="/chat" className="ml-1 font-semibold underline underline-offset-2">
              Open group chats
            </Link>
          ) : null}
        </Card>
      );
    case 'head_to_head':
      return (
        <Card title="Head-to-head" status={body.status} {...askFor(body.status, 'Play')}>
          Week of {dayFormat.format(new Date(`${body.weekStart}T00:00:00Z`))}
          {body.score ? (
            <span className="block font-display text-heading font-bold tabular-nums">
              {body.score.yours} – {body.score.theirs}
            </span>
          ) : null}
        </Card>
      );
  }
};

export const DirectMessageItem = (props: Props) => (
  <li
    className={cn(
      'max-w-[85%] sm:max-w-[70%]',
      props.message.fromYou ? 'justify-self-end' : 'justify-self-start',
    )}
  >
    <Body {...props} />
    <time
      dateTime={props.message.sentAt}
      className={cn('mx-1 block text-[0.6875rem] text-mute', props.message.fromYou && 'text-right')}
    >
      {timeFormat.format(new Date(props.message.sentAt))}
    </time>
  </li>
);
