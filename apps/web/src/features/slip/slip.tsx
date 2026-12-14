'use client';

import {
  BANKER_KEY,
  BANKER_MULTIPLIER,
  marketMapFor,
  MAX_PICKS_PER_MATCH,
  MISS_POINTS,
  optionLabel,
  pickEntries,
  pricesFor,
} from '@hunch/markets';
import type { PickSet } from '@hunch/types';
import { AnimatePresence, motion, useDragControls, type PanInfo } from 'motion/react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Dialog as DialogPrimitive } from 'radix-ui';
import { useState } from 'react';
import { toast } from 'sonner';
import { PickPhoto } from '@/components/pick-photo';
import { HunchMark } from '@/components/hunch-mark';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/cn';
import { useFixturesQuery, useSavePicksMutation, useSendMessageMutation } from '@/lib/data/queries';
import { useDataSource } from '@/lib/data/data-source-context';
import { useActiveGroup } from '@/stores/active-group-store';
import { isPickWindowOpen } from '@hunch/scoring';
import type { Group } from '@hunch/types';
import { formatKickoff, plural } from '@/lib/format';
import { useMediaQuery } from '@/lib/use-media-query';
import { matchesLabel, saveSummary } from './save-summary';
import { shareLines } from './share-lines';
import { useLooks } from '@/features/looks/use-looks';
import { useSlipStore } from './slip-store';
import { useSlip, type SlipEntry } from './use-slip';

/** A drag past this distance or speed dismisses the bottom sheet. */
const DISMISS_DISTANCE = 120;
const DISMISS_VELOCITY = 500;
const OPEN_SPRING = { type: 'spring', stiffness: 420, damping: 40, mass: 0.9 } as const;
/** Closing is quicker than opening, so the page is usable again almost at once. */
const CLOSE_TRANSITION = { duration: 0.2, ease: [0.4, 0, 1, 1] } as const;

type SlipMatchProps = {
  readonly entry: SlipEntry;
  readonly saved: PickSet | undefined;
  readonly onEdit: () => void;
};

const SlipMatch = ({ entry, saved, onEdit }: SlipMatchProps) => {
  const remove = useSlipStore((state) => state.remove);
  const setBanker = useSlipStore((state) => state.setBanker);
  const { fixture } = entry;
  const markets = marketMapFor(fixture);
  const prices = pricesFor(fixture);
  const picks = pickEntries(entry.picks);
  return (
    <section
      aria-label={`${fixture.home.name} v ${fixture.away.name}`}
      className={cn('rounded-lg border bg-surface p-3', entry.contradicts ? 'border-danger' : 'border-line')}
    >
      <div className="mb-1 flex items-center justify-between gap-2 font-bold">
        <span className="min-w-0 break-words">
          {fixture.home.name} v {fixture.away.name}{' '}
          <span className="font-medium text-mute">· {formatKickoff(fixture.kickoffAt)}</span>
        </span>
        <Link
          href={`/match/${fixture.id}`}
          onClick={onEdit}
          className="inline-flex min-h-11 shrink-0 items-center px-1 font-semibold text-pick"
        >
          Edit
        </Link>
      </div>
      {entry.contradicts ? (
        <p className="mb-1.5 text-small font-semibold text-danger">These picks contradict each other</p>
      ) : null}
      {entry.isOverLimit ? (
        <p className="mb-1.5 text-small font-semibold text-danger">
          {`Keep ${MAX_PICKS_PER_MATCH} picks or fewer on this match`}
        </p>
      ) : null}
      {picks.length ? (
        <ul>
          {picks.map(([marketKey, optionKey]) => {
            const market = markets.get(marketKey);
            if (!market) return null;
            const label = optionLabel(market, optionKey);
            const photo = market.options.find((option) => option.key === optionKey)?.photoUrl;
            const price = prices(marketKey, optionKey);
            const isBanker = entry.picks[BANKER_KEY] === marketKey;
            const stake = isBanker ? BANKER_MULTIPLIER : 1;
            return (
              <li
                key={marketKey}
                className="flex items-center justify-between gap-2 border-t border-line py-1 text-small"
              >
                {photo ? <PickPhoto src={photo} className="size-8" /> : null}
                <span className="min-w-0 flex-1 break-words">
                  {market.name}: <b>{label}</b>
                  <span className="block text-caption text-mute tabular-nums">
                    {`${price.tag} · +${price.points * stake} / −${MISS_POINTS * stake}`}
                  </span>
                </span>
                <button
                  type="button"
                  aria-pressed={isBanker}
                  aria-label={`Banker on ${market.name}: double the win and the loss`}
                  onClick={() => setBanker(fixture.id, marketKey, saved)}
                  className={cn(
                    'min-h-11 shrink-0 rounded-full border px-3 text-caption font-bold',
                    isBanker ? 'border-referee bg-referee text-referee-ink' : 'border-line text-mute',
                  )}
                >
                  Banker
                </button>
                <button
                  type="button"
                  onClick={() => remove(fixture.id, marketKey, saved)}
                  aria-label={`Remove ${market.name}: ${label}`}
                  className="grid size-11 shrink-0 place-items-center rounded-lg text-mute hover:bg-soft hover:text-ink"
                >
                  <span aria-hidden="true" className="text-heading leading-none">
                    ×
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="text-small text-mute">All picks removed. Saving clears your picks on this match.</p>
      )}
    </section>
  );
};

const SlipBody = () => {
  const { entries, pickCount, hasContradiction, isOverLimit, savedMatchCount, savedPicks } = useSlip();
  const forget = useSlipStore((state) => state.forget);
  const clear = useSlipStore((state) => state.clear);
  const setOpen = useSlipStore((state) => state.setOpen);
  const save = useSavePicksMutation();
  const [notice, setNotice] = useState<string | null>(null);

  const saveAll = () => {
    const slip = Object.fromEntries(entries.map((entry) => [entry.fixture.id, entry.picks]));
    save.mutate(slip, {
      onSuccess: (results) => {
        forget(
          results
            .filter((result) => result.status !== 'contradicts' && result.status !== 'too_many')
            .map((result) => result.fixtureId),
        );
        setNotice(saveSummary(results));
        const saved = results.filter((result) => result.status === 'saved').length;
        if (saved) toast.success(`Saved ${matchesLabel(saved)}`);
      },
      onError: () => setNotice('Couldn’t save your slip. Check your connection and try again.'),
    });
  };

  return (
    <>
      <div className="flex-1 space-y-3 overflow-y-auto overscroll-contain p-4">
        {notice ? (
          <p role="status" className="font-semibold text-pick">
            {notice}
          </p>
        ) : null}
        {entries.length ? (
          entries.map((entry) => (
            <SlipMatch
              key={entry.fixture.id}
              entry={entry}
              saved={savedPicks[entry.fixture.id]}
              onEdit={() => setOpen(false)}
            />
          ))
        ) : (
          <p>Your slip is empty. Open any match and tap options to add picks.</p>
        )}
        <p className="text-caption text-mute">
          {matchesLabel(savedMatchCount)} already saved. Picks lock at kick-off and count in every group
          you’re in.
        </p>
      </div>
      <div className="grid gap-2 border-t border-line px-4 pt-3.5 pb-[max(0.875rem,env(safe-area-inset-bottom))]">
        <Button
          size="lg"
          onClick={saveAll}
          disabled={!entries.length || hasContradiction || isOverLimit || save.isPending}
        >
          {save.isPending
            ? 'Saving…'
            : entries.length
              ? `Save ${plural(pickCount, 'pick')} on ${matchesLabel(entries.length)}`
              : 'Nothing to save yet'}
        </Button>
        {hasContradiction ? (
          <p className="text-center text-caption text-danger">
            Fix the picks that contradict each other to save.
          </p>
        ) : null}
        <div className="flex flex-wrap gap-2 [&>*]:flex-1">
          {entries.length ? (
            <Button variant="ghost" onClick={clear}>
              Clear slip
            </Button>
          ) : null}
          <ShareToChat />
        </div>
      </div>
    </>
  );
};

/** Posts the slip (saved picks and drafts on open matches) into the active private group's chat. */
const ShareToChat = () => {
  const group = useActiveGroup();
  return group?.kind === 'private' ? <ShareToGroupChat group={group} /> : null;
};

const ShareToGroupChat = ({ group }: { readonly group: Group }) => {
  const router = useRouter();
  const dataSource = useDataSource();
  const { savedPicks } = useSlip();
  const drafts = useSlipStore((state) => state.drafts);
  const setOpen = useSlipStore((state) => state.setOpen);
  const { data: fixtures } = useFixturesQuery();
  const send = useSendMessageMutation(group.id);
  const now = dataSource.now();
  const lines = shareLines(
    (fixtures ?? []).filter((fixture) => isPickWindowOpen(fixture, now)),
    savedPicks,
    drafts,
  );
  if (!lines.length) return null;

  const share = () =>
    send.mutate(
      { body: { kind: 'slip', lines } },
      {
        onSuccess: () => {
          setOpen(false);
          router.push('/chat');
        },
        onError: () => toast.error('Couldn’t share your slip. Try again.'),
      },
    );

  return (
    <Button variant="ghost" onClick={share} disabled={send.isPending}>
      Share slip to {group.name} chat
    </Button>
  );
};

/** The floating Hunch logo. It opens the slip and gets focus back when the slip closes. */
const SlipTrigger = () => {
  const { pickCount } = useSlip();
  const pathname = usePathname();
  // On a mini game it would sit on top of the controls.
  if (pathname.startsWith('/games/')) return null;
  return (
    <DialogPrimitive.Trigger
      data-tour="slip"
      aria-label={
        pickCount ? `Open your Hunch Slip, ${plural(pickCount, 'unsaved pick')}` : 'Open your Hunch Slip'
      }
      className={cn(
        'animate-slip-bob fixed right-[max(1.125rem,env(safe-area-inset-right))] bottom-[calc(3.5rem+var(--bar-inset)+1rem)] z-40 grid size-16.5 place-items-center rounded-full border-3 border-referee bg-pitch-deep shadow-float transition-transform duration-150 ease-out active:scale-95 lg:bottom-[max(1.5rem,env(safe-area-inset-bottom))]',
        // On a phone it would crowd the chat's message bar.
        pathname === '/chat' && 'max-lg:hidden',
      )}
    >
      <HunchMark className="size-9.5" />
      {pickCount ? (
        <span className="absolute -top-1.5 -right-1.5 grid h-6.5 min-w-6.5 place-items-center rounded-full bg-referee px-1.5 text-small font-bold text-referee-ink tabular-nums">
          {pickCount > 99 ? '99+' : pickCount}
        </span>
      ) : null}
    </DialogPrimitive.Trigger>
  );
};

/**
 * The Hunch Slip: unsaved picks from every match, saved together. A side panel
 * on wide screens; on phones a bottom sheet you drag down by its header to close.
 */
export const HunchSlip = () => {
  const isOpen = useSlipStore((state) => state.isOpen);
  const setOpen = useSlipStore((state) => state.setOpen);
  const isWide = useMediaQuery('(min-width: 768px)');
  const dragControls = useDragControls();
  const { slipColour } = useLooks();

  const onDragEnd = (_event: PointerEvent | MouseEvent | TouchEvent, info: PanInfo) => {
    if (info.offset.y > DISMISS_DISTANCE || info.velocity.y > DISMISS_VELOCITY) setOpen(false);
  };

  return (
    <DialogPrimitive.Root open={isOpen} onOpenChange={setOpen}>
      <SlipTrigger />
      <AnimatePresence>
        {isOpen ? (
          <DialogPrimitive.Portal forceMount>
            <DialogPrimitive.Overlay asChild forceMount>
              <motion.div
                className="fixed inset-0 z-50 bg-pitch-night/55"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0, transition: CLOSE_TRANSITION }}
                transition={{ duration: 0.2 }}
              />
            </DialogPrimitive.Overlay>
            <DialogPrimitive.Content asChild forceMount aria-describedby={undefined}>
              <motion.div
                className={cn(
                  'fixed z-50 flex flex-col bg-canvas text-ink shadow-float outline-none',
                  isWide
                    ? 'inset-y-0 right-0 w-full max-w-[440px] border-l border-line'
                    : 'inset-x-0 bottom-0 max-h-[88dvh] rounded-t-xxl',
                )}
                initial={isWide ? { x: '100%' } : { y: '100%' }}
                animate={isWide ? { x: 0 } : { y: 0 }}
                exit={
                  isWide
                    ? { x: '100%', transition: CLOSE_TRANSITION }
                    : { y: '100%', transition: CLOSE_TRANSITION }
                }
                transition={OPEN_SPRING}
                {...(isWide
                  ? {}
                  : {
                      drag: 'y' as const,
                      dragListener: false,
                      dragControls,
                      dragConstraints: { top: 0, bottom: 0 },
                      dragElastic: { top: 0, bottom: 0.6 },
                      onDragEnd,
                    })}
              >
                <div
                  onPointerDown={isWide ? undefined : (event) => dragControls.start(event)}
                  style={slipColour ? { backgroundColor: slipColour } : undefined}
                  className={cn(
                    'flex items-center gap-2.5 bg-pitch-deep px-4 text-chalk',
                    isWide ? 'py-4' : 'touch-none rounded-t-xxl pt-5 pb-3.5',
                  )}
                >
                  {isWide ? null : (
                    <span
                      aria-hidden="true"
                      className="absolute top-2 left-1/2 h-1 w-10 -translate-x-1/2 rounded-full bg-white/50"
                    />
                  )}
                  <HunchMark className="size-7.5" />
                  <DialogPrimitive.Title className="mr-auto font-display text-heading font-bold">
                    Hunch Slip
                  </DialogPrimitive.Title>
                  <DialogPrimitive.Close className="inline-flex min-h-11 items-center rounded-full border border-white/50 px-4 text-small font-medium hover:bg-white/10">
                    Close
                  </DialogPrimitive.Close>
                </div>
                <SlipBody />
              </motion.div>
            </DialogPrimitive.Content>
          </DialogPrimitive.Portal>
        ) : null}
      </AnimatePresence>
    </DialogPrimitive.Root>
  );
};
