'use client';

import { useId } from 'react';
import {
  chooseStickerLanguage,
  useChosenStickerLanguage,
  usePhoneLanguage,
} from '@/features/stickers/language';
import { LANGUAGE_NAMES, STICKER_LANGUAGES } from '@/features/stickers/words';

export const StickerLanguagePicker = () => {
  const selectId = useId();
  const chosen = useChosenStickerLanguage();
  const phone = usePhoneLanguage();

  return (
    <>
      <label htmlFor={selectId} className="mb-2 block text-small text-mute">
        Stickers show in your language, whoever sends them. Messages stay as they were typed.
      </label>
      <select
        id={selectId}
        value={chosen ?? ''}
        onChange={(event) =>
          chooseStickerLanguage(STICKER_LANGUAGES.find((code) => code === event.target.value) ?? null)
        }
        className="min-h-11 w-full rounded-lg border border-line bg-surface px-3 text-small"
      >
        <option value="">Automatic ({LANGUAGE_NAMES[phone]})</option>
        {STICKER_LANGUAGES.map((code) => (
          <option key={code} value={code}>
            {LANGUAGE_NAMES[code]}
          </option>
        ))}
      </select>
    </>
  );
};
