import { KeyRound, MessageCircle } from 'lucide-react';
import { CoinIcon } from '@/components/coin-icon';
import { SHARE_SECTION, STEPS_SECTION } from './content';
import { Reveal } from './reveal';
import { PersonAvatar, PersonName } from './sample-person';
import { SectionHeading } from './section-heading';

/** The same design as the picture a shared link unfurls into. */
const ShareCard = () => (
  <div className="flex aspect-[1200/630] flex-col justify-between rounded-xl bg-pitch p-5 text-chalk shadow-float sm:p-7">
    <p className="font-hero text-body font-extrabold tracking-widest text-referee">HUNCH</p>
    <div>
      <span className="rounded-full bg-referee px-3 py-1 text-caption font-bold text-referee-ink">
        {SHARE_SECTION.card.badge}
      </span>
      <p className="mt-3 font-hero text-[2rem] leading-none font-extrabold italic sm:text-[2.75rem]">
        {SHARE_SECTION.card.headline}
      </p>
      <p className="mt-1 text-body text-chalk/80">{SHARE_SECTION.card.sub}</p>
    </div>
    <p className="flex items-center justify-between gap-3 text-caption text-chalk/70">
      Call every match with your group
      <span className="inline-flex items-center gap-1.5 rounded-full bg-chalk px-3 py-1 font-semibold text-pitch-night">
        <MessageCircle aria-hidden="true" className="size-3.5" />
        WhatsApp
      </span>
    </p>
  </div>
);

export const ShareInvite = () => (
  <section aria-labelledby="share-title" className="px-4 pt-20 sm:px-6 sm:pt-28">
    <SectionHeading id="share-title" title={SHARE_SECTION.title} body={SHARE_SECTION.body} />
    <div className="mx-auto mt-10 grid max-w-[64rem] gap-3 md:grid-cols-2 md:gap-4">
      <Reveal>
        <ShareCard />
        <p className="mt-3 flex items-center justify-center gap-2 text-small text-mute">
          <KeyRound aria-hidden="true" className="size-4" />
          Or send your group’s code: <b className="font-display text-ink">{STEPS_SECTION.steps[0].detail}</b>
        </p>
      </Reveal>
      <Reveal delay={0.08} className="grid gap-3">
        <ul className="grid gap-2 rounded-xl bg-surface p-5 shadow-card">
          {SHARE_SECTION.rewards.map((reward) => (
            <li key={reward.label} className="flex items-center gap-3 text-small">
              <span className="flex w-20 items-center gap-1.5 font-display text-heading font-bold tabular-nums">
                <CoinIcon className="size-5" />
                {reward.coins}
              </span>
              {reward.label}
            </li>
          ))}
        </ul>
        <article className="rounded-xl bg-surface p-5 shadow-card">
          <h3 className="font-hero text-title font-extrabold italic">{SHARE_SECTION.recap.title}</h3>
          <p className="mt-1 text-small text-mute">{SHARE_SECTION.recap.body}</p>
          <ol className="mt-3 divide-y divide-line">
            {SHARE_SECTION.recap.rows.map((row, index) => (
              <li key={row.who} className="flex items-center gap-3 py-2 text-small">
                <span className="w-4 text-mute tabular-nums">{index + 1}</span>
                <PersonAvatar who={row.who} className="size-6" />
                <span className="flex-1 font-semibold">
                  <PersonName who={row.who} />
                </span>
                <span className="text-mute tabular-nums">{row.right} right</span>
                <span className="w-14 text-right font-display font-bold tabular-nums">{row.points} pts</span>
              </li>
            ))}
          </ol>
        </article>
      </Reveal>
    </div>
  </section>
);
