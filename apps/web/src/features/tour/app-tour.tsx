'use client';

import { useQueryClient } from '@tanstack/react-query';
import { usePathname, useRouter } from 'next/navigation';
import { Dialog } from 'radix-ui';
import { useEffect, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { APP_TABS } from '@/features/app-shell/tabs';
import { getAuthService } from '@/features/auth/get-auth-service';
import { queryKeys } from '@/lib/data/queries';
import { layoutFor, unionOf, type Layout } from './place-card';
import { TOUR_STEPS, type TourStep } from './tour-steps';
import { useTourStore } from './tour-store';
import { useHydratedQuery } from '@/lib/data/use-hydrated-query';

/** Room left between the sticky header and a highlighted section. */
const SCROLL_GAP = 16;
/** Smaller moves are ignored, so the bobbing slip button doesn't drag the card about. */
const JITTER = 4;

const boxesFor = (selector: string) =>
  Array.from(document.querySelectorAll(selector), (element) => element.getBoundingClientRect()).filter(
    (rect) => rect.width > 0 && rect.height > 0,
  );

const numbersIn = ({ card, spotlight }: Layout): number[] => [
  card.top,
  card.left,
  ...(spotlight ? [spotlight.top, spotlight.left, spotlight.width, spotlight.height] : []),
];

const hasMoved = (previous: Layout | null, next: Layout): boolean => {
  if (!previous) return true;
  const before = numbersIn(previous);
  const after = numbersIn(next);
  return (
    before.length !== after.length ||
    after.some((value, index) => Math.abs(value - (before[index] ?? 0)) > JITTER)
  );
};

/**
 * Follows the step's target every frame: sections arrive as their data loads and push each
 * other down, and the page scrolls and resizes under the card.
 */
const useTourLayout = (step: TourStep, card: HTMLElement | null): Layout | null => {
  const [layout, setLayout] = useState<Layout | null>(null);

  useEffect(() => {
    if (!card) return;
    let frame = 0;
    let scrolledTo: number | null = null;
    const isStill = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const scrollTo = (top: number) => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const wanted = Math.round(Math.max(0, Math.min(max, top)));
      if (scrolledTo !== null && Math.abs(wanted - scrolledTo) <= JITTER) return;
      scrolledTo = wanted;
      window.scrollTo({ top: wanted, behavior: isStill ? 'auto' : 'smooth' });
    };

    const measure = () => {
      const onPage = window.location.pathname === step.path;
      const target = onPage && step.target ? unionOf(boxesFor(step.target)) : null;
      if (target && !step.isPinned) {
        const header = document.querySelector('header')?.offsetHeight ?? 0;
        scrollTo(target.top + window.scrollY - header - SCROLL_GAP);
      }
      const next = layoutFor(
        target,
        { width: card.offsetWidth, height: card.offsetHeight },
        { width: document.documentElement.clientWidth, height: window.innerHeight },
      );
      setLayout((previous) => (hasMoved(previous, next) ? next : previous));
      frame = window.requestAnimationFrame(measure);
    };

    measure();
    return () => window.cancelAnimationFrame(frame);
  }, [step, card]);

  return layout;
};

/** One card of the tour over the dimmed page, with its target left lit. */
const TourCard = ({ step, index }: { readonly step: TourStep; readonly index: number }) => {
  const router = useRouter();
  const queryClient = useQueryClient();
  const goTo = useTourStore((state) => state.goTo);
  const close = useTourStore((state) => state.close);
  const [card, setCard] = useState<HTMLDivElement | null>(null);
  const nextButton = useRef<HTMLButtonElement>(null);
  const layout = useTourLayout(step, card);
  const isFirst = index === 0;
  const isLast = index === TOUR_STEPS.length - 1;

  useEffect(() => {
    if (window.location.pathname !== step.path) router.replace(step.path);
    else if (!step.target) window.scrollTo({ top: 0 });
  }, [step, router]);

  const end = () => {
    close();
    queryClient.setQueriesData({ queryKey: ['tour-seen'] }, true);
    // If this can't be saved, the tour is offered again next time. Nothing else is lost.
    void getAuthService()
      .markTourSeen()
      .catch(() => undefined);
  };

  const finish = () => {
    end();
    router.replace('/today');
  };

  return (
    <Dialog.Root open onOpenChange={(open) => (open ? undefined : end())}>
      <Dialog.Portal>
        {/* Blocks the page behind, and dims it whole when nothing is highlighted. */}
        <Dialog.Overlay
          className={layout?.spotlight ? 'fixed inset-0 z-60' : 'fixed inset-0 z-60 bg-pitch-night/65'}
        >
          {layout?.spotlight ? (
            <span
              aria-hidden="true"
              style={layout.spotlight}
              className="absolute rounded-xl shadow-[0_0_0_200vmax_color-mix(in_oklab,var(--color-pitch-night)_65%,transparent)] ring-3 ring-referee transition-[top,left,width,height] duration-300 ease-out motion-reduce:transition-none"
            />
          ) : null}
        </Dialog.Overlay>
        <Dialog.Content
          ref={setCard}
          onInteractOutside={(event) => event.preventDefault()}
          onOpenAutoFocus={(event) => {
            event.preventDefault();
            nextButton.current?.focus({ preventScroll: true });
          }}
          style={layout?.card}
          className={`fixed z-60 max-h-[calc(100dvh-1.5rem)] w-[min(22rem,calc(100vw-1.5rem))] overflow-y-auto rounded-xl bg-surface p-4 text-ink shadow-float transition-[top,left] duration-300 ease-out motion-reduce:transition-none ${layout ? '' : 'invisible'}`}
        >
          <div className="flex items-center justify-between gap-3">
            <p className="text-caption font-semibold text-mute tabular-nums">
              Step {index + 1} of {TOUR_STEPS.length}
            </p>
            <button
              type="button"
              onClick={end}
              className="-my-2 -mr-1 inline-flex min-h-11 items-center px-1 text-small font-semibold text-mute underline-offset-4 hover:underline"
            >
              Skip tour
            </button>
          </div>
          <span className="mt-1 block h-1 overflow-hidden rounded-full bg-soft" aria-hidden="true">
            <span
              className="block h-full origin-left rounded-full bg-pick transition-transform duration-300 motion-reduce:transition-none"
              style={{ transform: `scaleX(${(index + 1) / TOUR_STEPS.length})` }}
            />
          </span>
          <div aria-live="polite">
            <Dialog.Title className="mt-3 font-display text-heading font-bold">{step.title}</Dialog.Title>
            <Dialog.Description asChild>
              <div className="mt-1 grid gap-2 text-small">
                {step.body.map((line) => (
                  <p key={line}>{line}</p>
                ))}
              </div>
            </Dialog.Description>
          </div>
          <div className="mt-4 flex justify-end gap-2">
            {isFirst ? null : (
              <Button variant="ghost" onClick={() => goTo(index - 1)}>
                Back
              </Button>
            )}
            <Button ref={nextButton} onClick={isLast ? finish : () => goTo(index + 1)}>
              {isLast ? 'Make your first pick' : 'Next'}
            </Button>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
};

/**
 * Starts the tour the first time a player with a username reaches one of the main pages,
 * so a link into an invite or a match isn't taken over. Settings can start it again.
 */
export const AppTour = () => {
  const pathname = usePathname();
  const { isOpen, index, start } = useTourStore();
  const { data: session } = useHydratedQuery({
    queryKey: queryKeys.session,
    queryFn: () => getAuthService().getSession(),
  });
  const userId = session?.username ? session.userId : null;
  const { data: hasSeen } = useHydratedQuery({
    queryKey: ['tour-seen', userId],
    queryFn: () => getAuthService().hasSeenTour(),
    enabled: userId !== null,
    staleTime: Infinity,
  });
  const isDue = hasSeen === false && APP_TABS.some((tab) => tab.href === pathname);

  useEffect(() => {
    if (isDue) start();
  }, [isDue, start]);

  const step = TOUR_STEPS[index];
  return isOpen && step ? <TourCard step={step} index={index} /> : null;
};
