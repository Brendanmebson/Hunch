import { presentById } from '@hunch/scoring';
import type { DirectMessage } from '@hunch/types';

/** A conversation's newest message, in a few words. */
export const directPreview = ({ body, fromYou }: DirectMessage): string => {
  switch (body.kind) {
    case 'text':
      return fromYou ? `You: ${body.text}` : body.text;
    case 'sticker':
      return 'Sticker';
    case 'coins':
      return `${body.amount} coins`;
    case 'coin_request':
      return `Coin request: ${body.amount}`;
    case 'present':
      return `Present: ${presentById(body.present)?.name ?? 'something nice'}`;
    case 'group_invite':
      return `Invite to ${body.groupName}`;
    case 'head_to_head':
      return 'Head-to-head challenge';
  }
};

/** Read markers for direct messages share the chat's store, under their own keys. */
export const directReadKey = (username: string): string => `dm:${username}`;
