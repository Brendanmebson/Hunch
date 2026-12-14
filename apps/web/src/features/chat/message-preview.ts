import { YOU } from '@hunch/supabase';
import type { ChatMessageBody } from '@hunch/types';
import { stickerWords, type StickerLanguage } from '@/features/stickers/words';

const assertNever = (value: never): never => {
  throw new Error(`Unhandled message: ${JSON.stringify(value)}`);
};

/** A message in one line: for quotes, the home card and screen readers. */
export const previewOf = (body: ChatMessageBody, language: StickerLanguage): string => {
  switch (body.kind) {
    case 'text':
      return body.text;
    case 'sticker':
      return `Sticker: ${stickerWords(body.sticker, language)}`;
    case 'gift':
      return `Sent ${body.gift} to ${body.recipient === YOU ? 'you' : body.recipient}`;
    case 'slip':
      return `Hunch Slip: ${body.lines.join('; ')}`;
    case 'deleted':
      return 'This message was deleted';
    default:
      return assertNever(body);
  }
};
