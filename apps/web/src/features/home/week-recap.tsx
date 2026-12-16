'use client';

import { YOU, type RecapRow } from '@hunch/supabase';
import type { Group } from '@hunch/types';
import { MessageCircle } from 'lucide-react';
import { useEffect, useState, type ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { whatsAppShareUrl } from '@/features/groups/invite';
import { KudosButton } from '@/features/kudos/kudos-button';
import { PlayerName } from '@/features/looks/player-name';
import { inviteLink } from '@/features/share/share-links';
import { cn } from '@/lib/cn';
import {
  useGroupRunsQuery,
  useHeadToHeadQuery,
  useTrackEvent,
  useWeekRecapQuery,
} from '@/lib/data/queries';
import { plural } from '@/lib/format';

const ROWS_SHOWN = 3;
const SLIDE_MS = 7000;

/** The message for the group chat: who won the week, and a way in for anyone who isn't playing yet. */
const recapMessage = (group: Group, rows: readonly RecapRow[], origin: string): string => {
  const lines = rows
    .slice(0, ROWS_SHOWN)
    .map(
      (row, index) => `${index + 1}. ${row.playerName === YOU ? 'Me' : row.playerName}: ${row.points} pts`,
    );
  const link = group.inviteCode ? `\n${inviteLink(origin, group.inviteCode, group.name)}` : '';
  return `${group.name}, the last 7 days on Hunch:\n${lines.join('\n')}${link}`;
};

type Slide = {
  readonly id: string;
  readonly label: string;
  readonly headline: ReactNode;
  readonly detail: ReactNode;
  readonly action?: ReactNode;
};

const Who = ({ name }: { readonly name: string }) =>
  name === YOU ? <>You</> : <PlayerName name={name} picture linked onDark />;

/** Everything worth saying about the group's week, one recap each. Slides with nothing to say are left out. */
const useSlides = (group: Group): readonly Slide[] => {
  const track = useTrackEvent();
  const { data: rows } = useWeekRecapQuery(group.id);
  const { data: runs } = useGroupRunsQuery(group.id);
  const { data: headToHead } = useHeadToHeadQuery(group.id);
  const slides: Slide[] = [];

  const winner = rows?.[0];
  if (rows && winner && winner.points > 0) {
    const yourIndex = rows.findIndex((row) => row.playerName === YOU);
    const you = rows[yourIndex];
    slides.push({
      id: 'winner',
      label: 'The last 7 days',
      headline: (
        <>
          <Who name={winner.playerName} /> won the week
        </>
      ),
      detail: (
        <>
          {plural(winner.right, 'right call')}, {winner.points} points.
          {you && yourIndex > 0 ? ` You’re ${yourIndex + 1} of ${rows.length} with ${you.points}.` : ''}
        </>
      ),
      action: (
        <>
          {winner.playerName !== YOU ? (
            <KudosButton
              groupId={group.id}
              playerName={winner.playerName}
              className="border-chalk/40 bg-transparent text-chalk hover:bg-chalk/10"
            />
          ) : null}
          <Button
            size="sm"
            className="bg-referee text-referee-ink hover:bg-referee/90"
            onClick={() => {
              track('result_shared');
              window.open(
                whatsAppShareUrl(recapMessage(group, rows, window.location.origin)),
                '_blank',
                'noopener',
              );
            }}
          >
            <MessageCircle aria-hidden="true" />
            Share the week
          </Button>
        </>
      ),
    });

    const sharpest = rows.reduce((best, row) => (row.right > best.right ? row : best), winner);
    if (sharpest.playerName !== winner.playerName && sharpest.right > winner.right)
      slides.push({
        id: 'sharpest',
        label: 'Sharpest eye',
        headline: (
          <>
            <Who name={sharpest.playerName} /> read the week best
          </>
        ),
        detail: `${plural(sharpest.right, 'right call')}, more than anyone else, on ${sharpest.points} points.`,
        action:
          sharpest.playerName !== YOU ? (
            <KudosButton
              groupId={group.id}
              playerName={sharpest.playerName}
              className="border-chalk/40 bg-transparent text-chalk hover:bg-chalk/10"
            />
          ) : null,
      });
  }

  const hottest = runs?.[0];
  if (hottest && hottest.run >= 2)
    slides.push({
      id: 'run',
      label: 'On a run',
      headline: (
        <>
          <Who name={hottest.playerName} /> {hottest.playerName === YOU ? 'are' : 'is'} on {hottest.run} right in
          a row
        </>
      ),
      detail:
        hottest.playerName === YOU
          ? 'Keep it going.'
          : 'Somebody has to stop them. Your next pick could be the one that outlasts them.',
      action:
        hottest.playerName !== YOU ? (
          <KudosButton
            groupId={group.id}
            playerName={hottest.playerName}
            className="border-chalk/40 bg-transparent text-chalk hover:bg-chalk/10"
          />
        ) : null,
    });

  const meeting = headToHead?.thisWeek;
  if (meeting?.opponent) {
    const { opponent, yourTotal, theirTotal } = meeting;
    const lead = yourTotal === theirTotal ? null : yourTotal > theirTotal ? 'You lead' : 'You trail';
    slides.push({
      id: 'head-to-head',
      label: 'Your match this week',
      headline: (
        <>
          {lead ?? 'Level with'} <Who name={opponent} />
        </>
      ),
      detail: `${yourTotal} to ${theirTotal}. It settles at the end of the week.`,
    });
  }

  return slides;
};

/**
 * The group's week as a few short recaps that swap by themselves: the winner, the sharpest eye,
 * the hottest run and your own match. Dots jump to one; hovering or focusing pauses the swap.
 */
export const WeekRecap = ({ group }: { readonly group: Group }) => {
  const slides = useSlides(group);
  const [index, setIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const count = slides.length;
  const active = count === 0 ? 0 : index % count;

  useEffect(() => {
    if (count < 2 || isPaused) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const timer = setInterval(() => setIndex((current) => current + 1), SLIDE_MS);
    return () => clearInterval(timer);
  }, [count, isPaused, index]);

  return (
    <section
      aria-label="Group recaps"
      aria-roledescription="carousel"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onFocus={() => setIsPaused(true)}
      onBlur={() => setIsPaused(false)}
      className="flex flex-col justify-between gap-3 rounded-xl bg-pitch p-4 text-chalk"
    >
      <div className="grid">
        {count === 0 ? (
          <div>
            <h2 className="text-micro font-semibold tracking-wide uppercase opacity-80">The last 7 days</h2>
            <p className="mt-1 font-display text-heading font-bold">Nothing settled yet</p>
            <p className="text-small opacity-90">The group’s recaps start after the first full time.</p>
          </div>
        ) : (
          slides.map((slide, position) => (
            <div
              key={slide.id}
              aria-hidden={position !== active}
              inert={position !== active}
              className={cn(
                'col-start-1 row-start-1 flex min-w-0 flex-wrap items-center justify-between gap-3 transition-opacity duration-500',
                position === active ? 'opacity-100' : 'pointer-events-none opacity-0',
              )}
            >
              <div className="min-w-0">
                <h2 className="text-micro font-semibold tracking-wide uppercase opacity-80">{slide.label}</h2>
                <p className="mt-1 font-display text-heading font-bold break-words">{slide.headline}</p>
                <p className="text-small opacity-90">{slide.detail}</p>
              </div>
              {slide.action ? <div className="flex flex-wrap items-center gap-2">{slide.action}</div> : null}
            </div>
          ))
        )}
      </div>
      {count > 1 ? (
        <div className="flex items-center gap-1.5">
          {slides.map((slide, position) => (
            <button
              key={slide.id}
              type="button"
              aria-label={`Show recap ${position + 1} of ${count}: ${slide.label}`}
              aria-current={position === active}
              onClick={() => setIndex(position)}
              className="grid min-h-6 min-w-6 place-items-center"
            >
              <span
                className={cn(
                  'h-1.5 rounded-full bg-chalk transition-[width,opacity] duration-300',
                  position === active ? 'w-5 opacity-100' : 'w-1.5 opacity-40',
                )}
              />
            </button>
          ))}
        </div>
      ) : null}
    </section>
  );
};
