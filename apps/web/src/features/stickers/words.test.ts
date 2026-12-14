import { shopItemsIn } from '@hunch/scoring';
import { describe, expect, it } from 'vitest';
import { languageFor } from './language';
import { STICKER_WORDS, stickerWords } from './words';

const stickers = shopItemsIn('chat').flatMap((item) => (item.category === 'chat' ? item.stickers : []));

describe('sticker words', () => {
  it('has words for every sticker that is sold', () => {
    expect(stickers.filter((sticker) => !Object.hasOwn(STICKER_WORDS, sticker))).toEqual([]);
  });

  it('gives each reader their own language', () => {
    expect(stickerWords('GOAL!', 'fr')).toBe('BUT !');
    expect(stickerWords('Na so!', 'en')).toBe('That’s it!');
    expect(stickerWords('Na so!', 'pcm')).toBe('Na so!');
  });

  it('follows the phone’s language', () => {
    expect(languageFor(['de-AT', 'en'], false)).toBe('de');
    expect(languageFor(['fr-FR'], true)).toBe('fr');
    expect(languageFor([], false)).toBe('en');
  });

  it('gives English readers Pidgin in Nigeria and plain English elsewhere', () => {
    expect(languageFor(['en-GB'], true)).toBe('pcm');
    expect(languageFor(['yo'], true)).toBe('pcm');
    expect(languageFor(['en-NG'], false)).toBe('en');
    expect(languageFor(['en-US'], false)).toBe('en');
  });
});
