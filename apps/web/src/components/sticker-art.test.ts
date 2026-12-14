import { shopItemsIn } from '@hunch/scoring';
import { describe, expect, it } from 'vitest';
import { hasStickerArt } from './sticker-art';

describe('sticker art', () => {
  const stickers = shopItemsIn('chat').flatMap((item) => (item.category === 'chat' ? item.stickers : []));

  it('draws every sticker that is sold', () => {
    expect(stickers.filter((sticker) => !hasStickerArt(sticker))).toEqual([]);
  });
});
