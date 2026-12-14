'use client';

import { useCountry } from '@/components/country-provider';
import { LocalStickerArt } from '@/features/stickers/local-sticker-art';
import { languageOfCountry, stickerWords } from '@/features/stickers/words';
import { sampleNameFor, STICKERS_SECTION } from './content';
import { Reveal } from './reveal';
import { SectionHeading } from './section-heading';

/** A short group chat with stickers: the banter, drawn the way the app shows it. */
export const Stickers = () => {
  const { country } = useCountry();
  const language = languageOfCountry(country.code);
  return (
    <section aria-labelledby="stickers-title" className="scroll-mt-6 px-4 pt-20 sm:px-6 sm:pt-28">
      <SectionHeading id="stickers-title" title={STICKERS_SECTION.title} body={STICKERS_SECTION.body} />
      <Reveal className="mx-auto mt-10 max-w-[36rem] rounded-xxl bg-surface p-4 shadow-card sm:p-6">
        <ul className="grid gap-3" aria-label="Sample group chat">
          {STICKERS_SECTION.messages.map((message, index) => {
            const name = sampleNameFor(message.who, country.code);
            return (
              <li key={`${message.who}-${index}`} className="flex items-center gap-3">
                <span
                  aria-hidden="true"
                  className="grid size-9 shrink-0 place-items-center rounded-full bg-soft font-display text-small font-bold"
                >
                  {name.charAt(0)}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-caption font-semibold text-mute">{name}</span>
                  <span className="mt-1 flex items-center gap-3 rounded-xl bg-canvas p-2 pr-4">
                    <span className="grid size-14 shrink-0 place-items-center rounded-lg bg-referee">
                      <LocalStickerArt sticker={message.sticker} language={language} className="size-12" />
                    </span>
                    <span lang={language} className="font-display text-body font-bold">
                      {stickerWords(message.sticker, language)}
                    </span>
                  </span>
                </span>
              </li>
            );
          })}
        </ul>
      </Reveal>
    </section>
  );
};
