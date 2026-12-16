'use client';

import { GAME_REWARD_COINS, GAME_RULES, type GameId } from '@hunch/scoring';
import { Maximize2, Minimize2, Trophy, Volume2, VolumeX } from 'lucide-react';
import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/cn';
import { GameLayout } from './game-layout';
import { useGameStore } from './game-store';
import { HowToPlay } from './how-to-play';

/** Your best so far, and the sound switch. */
const GameBar = ({
  game,
  isFull,
  onToggleFull,
}: {
  readonly game: GameId;
  readonly isFull: boolean;
  readonly onToggleFull: () => void;
}) => {
  const best = useGameStore((state) => state.best[game]);
  const isMuted = useGameStore((state) => state.isMuted);
  const toggleMuted = useGameStore((state) => state.toggleMuted);
  const Speaker = isMuted ? VolumeX : Volume2;

  useEffect(() => {
    void useGameStore.persist.rehydrate();
  }, []);

  return (
    <div className="mb-3 flex items-center justify-between gap-3">
      <p className="inline-flex min-h-11 items-center gap-2 rounded-full border border-line bg-surface px-4 text-small font-semibold">
        <Trophy aria-hidden="true" className="size-4 text-referee-deep" />
        Your best: <span className="tabular-nums">{best ?? '–'}</span>
      </p>
      <button
        type="button"
        aria-label={isFull ? 'Exit full screen' : 'Full screen'}
        onClick={onToggleFull}
        className="ml-auto grid size-11 place-items-center rounded-full border border-line bg-surface hover:border-pick"
      >
        {isFull ? (
          <Minimize2 aria-hidden="true" className="size-5" />
        ) : (
          <Maximize2 aria-hidden="true" className="size-5" />
        )}
      </button>
      <button
        type="button"
        aria-pressed={!isMuted}
        aria-label="Sound"
        onClick={toggleMuted}
        className="grid size-11 place-items-center rounded-full border border-line bg-surface hover:border-pick"
      >
        <Speaker aria-hidden="true" className="size-5" />
      </button>
    </div>
  );
};

/** The rules in a card over the game, the first time it's opened on this device. */
const FirstPlayCard = ({ game, steps }: { readonly game: GameId; readonly steps: readonly string[] }) => {
  const seen = useGameStore((state) => state.seenIntro[game]);
  const markSeen = useGameStore((state) => state.markIntroSeen);
  const [isHydrated, setHydrated] = useState(false);
  useEffect(() => {
    void useGameStore.persist.rehydrate();
    setHydrated(true);
  }, []);
  if (!isHydrated || seen) return null;
  return (
    <div
      role="dialog"
      aria-label="How to play"
      className="absolute inset-x-0 top-14 z-30 mx-2 rounded-2xl lg:hidden border border-line bg-surface p-4 shadow-xl"
    >
      <p className="font-display text-heading font-bold">How to play</p>
      <ol className="mt-2 grid list-decimal gap-1.5 pl-5 text-small text-mute">
        {steps.map((step) => (
          <li key={step}>{step}</li>
        ))}
      </ol>
      <Button size="lg" className="mt-3 w-full" onClick={() => markSeen(game)}>
        Got it
      </Button>
    </div>
  );
};

/**
 * Buttons under the pitch. On a phone they stay pinned above the tab bar, so the pitch and the
 * controls are on screen together without scrolling.
 */
export const GameControls = ({
  className,
  children,
}: {
  readonly className?: string;
  readonly children: ReactNode;
}) => (
  <div
    className={cn(
      'sticky bottom-[var(--controls-bottom,calc(3.5rem+var(--bar-inset)))] z-20 -mx-4 mt-3 bg-canvas/95 px-4 py-2 backdrop-blur sm:static sm:mx-0 sm:bg-transparent sm:px-0 sm:py-0 sm:backdrop-blur-none',
      className,
    )}
  >
    {children}
  </div>
);

/**
 * Full screen for a game. It asks the browser for real full screen, and where that isn't allowed
 * (iPhones) it fills the window instead. Either way it works upright or on its side.
 */
const useFullScreen = () => {
  const frame = useRef<HTMLDivElement>(null);
  const [isFull, setFull] = useState(false);

  useEffect(() => {
    const onChange = () => {
      if (!document.fullscreenElement) setFull(false);
    };
    document.addEventListener('fullscreenchange', onChange);
    return () => document.removeEventListener('fullscreenchange', onChange);
  }, []);

  const toggle = useCallback(() => {
    if (isFull) {
      if (document.fullscreenElement) void document.exitFullscreen().catch(() => undefined);
      setFull(false);
      return;
    }
    setFull(true);
    void frame.current?.requestFullscreen?.().catch(() => undefined);
  }, [isFull]);

  return { frame, isFull, toggle };
};

/** The layout every mini game shares, with its instructions. */
export const GameShell = ({
  game,
  title,
  note,
  steps,
  children,
}: {
  readonly game: GameId;
  readonly title: string;
  readonly note: string;
  readonly steps: readonly string[];
  readonly children: ReactNode;
}) => {
  const { frame, isFull, toggle } = useFullScreen();
  return (
    <GameLayout
      game={game}
      title={title}
      note={note}
      intro={
        <HowToPlay
          steps={[
            ...steps,
            `Score ${GAME_RULES[game].coinTarget} or more for ${GAME_REWARD_COINS} coins, once a day.`,
          ]}
        />
      }
    >
      {/* A pitch wider than this stops looking like one on a big screen. */}
      <div
        ref={frame}
        className={cn(
          isFull && 'fixed inset-0 z-[60] overflow-y-auto bg-canvas px-4 pt-3 pb-6 [--controls-bottom:0px]',
        )}
      >
        <div className="relative mx-auto w-full max-w-[46rem]">
          <GameBar game={game} isFull={isFull} onToggleFull={toggle} />
          <FirstPlayCard game={game} steps={steps} />
          {children}
        </div>
      </div>
    </GameLayout>
  );
};
