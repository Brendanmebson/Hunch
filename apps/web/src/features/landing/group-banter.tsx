'use client';

import { Lock, Send } from 'lucide-react';
import { useCountry } from '@/components/country-provider';
import { cn } from '@/lib/cn';
import { GROUP_SECTION, sampleGroupFor } from './content';
import { Reveal } from './reveal';
import { SectionHeading } from './section-heading';

const VIEWER = 'You';

type SampleGroup = ReturnType<typeof sampleGroupFor>;

const GroupTable = ({ group }: { readonly group: SampleGroup }) => (
  <div className="rounded-xl bg-surface p-4 shadow-card sm:p-5">
    <div className="mb-3 flex items-center justify-between">
      <p className="font-hero text-title font-extrabold italic">{GROUP_SECTION.groupName} table</p>
      <span className="rounded-full bg-soft px-2.5 py-1 text-micro font-semibold text-mute">
        Matchweek 14
      </span>
    </div>
    <table className="w-full text-small">
      <caption className="sr-only">Sample group table</caption>
      <thead>
        <tr className="text-left text-micro text-mute">
          <th scope="col" className="w-8 py-2 font-medium">
            #
          </th>
          <th scope="col" className="py-2 font-medium">
            Player
          </th>
          <th scope="col" className="py-2 text-right font-medium">
            Right
          </th>
          <th scope="col" className="py-2 text-right font-medium">
            Pts
          </th>
        </tr>
      </thead>
      <tbody>
        {group.table.map((row, index) => {
          const isViewer = row.name === VIEWER;
          return (
            <tr key={row.name} className={cn('border-t border-line', isViewer && 'bg-referee/25')}>
              <td className="py-2.5 pl-1 font-semibold tabular-nums">{index + 1}</td>
              <td className="py-2.5">
                <span className="flex items-center gap-2.5 font-semibold">
                  <span
                    aria-hidden="true"
                    className={cn(
                      'grid size-7 place-items-center rounded-md text-micro font-bold',
                      isViewer ? 'bg-pitch text-chalk' : 'bg-soft text-ink',
                    )}
                  >
                    {row.name[0]}
                  </span>
                  {row.name}
                </span>
              </td>
              <td className="py-2.5 text-right text-mute tabular-nums">{row.right}</td>
              <td className="py-2.5 pr-1 text-right font-hero text-body font-extrabold italic tabular-nums">
                {row.points}
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  </div>
);

const GroupChat = ({ group }: { readonly group: SampleGroup }) => (
  <div className="flex w-full flex-col rounded-xl bg-contrast p-4 text-contrast-ink shadow-card sm:p-5">
    <div className="mb-4 flex items-center justify-between">
      <p className="font-hero text-title font-extrabold italic">{GROUP_SECTION.groupName} chat</p>
      <span className="flex items-center gap-1.5 text-micro opacity-70">
        <Lock aria-hidden="true" className="size-3" />
        Private
      </span>
    </div>
    <ul aria-label="Sample chat" className="flex flex-1 flex-col gap-2.5">
      {group.chat.map((message) => {
        const isViewer = message.from === VIEWER;
        return (
          <li
            key={message.time}
            className={cn('flex max-w-[85%] flex-col', isViewer && 'self-end items-end')}
          >
            {isViewer ? null : (
              <span className="mb-0.5 px-1 text-micro font-semibold opacity-70">{message.from}</span>
            )}
            <p
              className={cn(
                'rounded-2xl px-3.5 py-2 text-small leading-snug',
                isViewer ? 'rounded-br-sm bg-referee text-referee-ink' : 'rounded-bl-sm bg-contrast-ink/12',
              )}
            >
              {message.text}
            </p>
            <time className="mt-0.5 px-1 text-[11px] opacity-50 tabular-nums">{message.time}</time>
          </li>
        );
      })}
      <li className="self-start">
        <span className="sr-only">Sticker: </span>
        <span className="inline-block -rotate-3 rounded-xl bg-pitch px-4 py-2 font-hero text-heading font-extrabold text-chalk italic shadow-float">
          {group.sticker}
        </span>
      </li>
    </ul>
    <div
      aria-hidden="true"
      className="mt-4 flex items-center gap-2 rounded-full bg-contrast-ink/10 py-1.5 pr-1.5 pl-4 text-small opacity-80"
    >
      <span className="mr-auto opacity-60">Say something…</span>
      <span className="grid size-8 place-items-center rounded-full bg-referee text-referee-ink">
        <Send className="size-4" />
      </span>
    </div>
  </div>
);

export const GroupBanter = () => {
  const { country } = useCountry();
  const group = sampleGroupFor(country.code);
  return (
    <section aria-labelledby="group-title" className="px-4 pt-20 sm:px-6 sm:pt-28">
      <SectionHeading id="group-title" title={GROUP_SECTION.title} body={GROUP_SECTION.body} />
      <div className="mx-auto mt-10 grid max-w-[60rem] gap-3 md:grid-cols-2 md:gap-4">
        <Reveal>
          <GroupTable group={group} />
        </Reveal>
        <Reveal delay={0.08} className="flex">
          <GroupChat group={group} />
        </Reveal>
      </div>
    </section>
  );
};
