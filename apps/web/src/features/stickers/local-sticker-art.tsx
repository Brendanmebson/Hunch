'use client';

import { StickerArt } from '@/components/sticker-art';
import { StickerCaption } from '@/components/sticker-caption';
import { useStickerLanguage } from './language';
import { stickerWords, type StickerLanguage } from './words';

/** A sticker as this viewer reads it, whatever language its sender uses. */
export const LocalStickerArt = ({
  sticker,
  className,
  language,
}: {
  readonly sticker: string;
  readonly className?: string;
  /** Overrides the viewer's own language. */
  readonly language?: StickerLanguage;
}) => {
  const own = useStickerLanguage();
  const words = stickerWords(sticker, language ?? own);
  return (
    <StickerCaption value={words === sticker ? null : words}>
      <StickerArt sticker={sticker} className={className} />
    </StickerCaption>
  );
};
