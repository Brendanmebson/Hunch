'use client';

import { GAME_RULES } from '@hunch/scoring';
import { useEffect, useRef, useState, useSyncExternalStore, type PointerEvent } from 'react';
import { Button } from '@/components/ui/button';
import { CharacterLine } from './characters';
import { Confetti, PauseButton, PausedOverlay, Ripple } from './effects';
import { Football } from './football-art';
import { GameOver } from './game-over';
import { GameShell } from './game-shell';
import { Stadium } from './scene';
import { buzz, sounds } from './sound';
import { useFinishGame } from './use-finish-game';
import { usePause } from './use-pause';

/** Court and ball sizes in pixels, for a laptop and, a bit smaller, for a phone. */
const FULL = { height: 420, ball: 72 } as const;
const COMPACT = { height: 360, ball: 56 } as const;
/** Speeds in pixels a second on the full court. The phone's are scaled, so the timing is the same. */
const GRAVITY = 900;
const KICK = 520;
const DRIFT = 140;

const PHONE = '(max-width: 639px)';
const onPhoneChange = (notify: () => void) => {
  const media = window.matchMedia(PHONE);
  media.addEventListener('change', notify);
  return () => media.removeEventListener('change', notify);
};

type Ball = { x: number; y: number; vx: number; vy: number; turn: number };
type Phase = 'ready' | 'playing' | 'over';
/** What ended the go: the ball touched one of them. */
type Miss = 'ground' | 'top';

/** Touch counts worth reaching, each a step up. */
const MILESTONES = [5, 10, 25, 50, 100, 200] as const;

/** Called out every five touches, then the last one repeats. */
const PRAISE = ['Nice!', 'Silky!', 'Baller!', 'Magician!', 'Unreal!'] as const;

/** Tap the ball to keep it up. It drifts off each kick, so you have to follow it. */
export const KeepyUpsGame = () => {
  const isPhone = useSyncExternalStore(
    onPhoneChange,
    () => window.matchMedia(PHONE).matches,
    () => false,
  );
  const { height, ball: size } = isPhone ? COMPACT : FULL;
  const scale = height / FULL.height;
  const [phase, setPhase] = useState<Phase>('ready');
  const [count, setCount] = useState(0);
  const [miss, setMiss] = useState<Miss>('ground');
  /** Where the last touch landed, for the ring it leaves. */
  const [touch, setTouch] = useState<{ readonly x: number; readonly y: number } | null>(null);
  const court = useRef<HTMLDivElement>(null);
  const element = useRef<HTMLButtonElement>(null);
  const ball = useRef<Ball>({ x: 0, y: 0, vx: 0, vy: 0, turn: 0 });
  const kicks = useRef(0);
  const nextMilestone = MILESTONES.find((mark) => mark > count);
  const lastMilestone = [...MILESTONES].reverse().find((mark) => mark <= count) ?? 0;
  const panels = useRef<SVGGElement>(null);
  const shadow = useRef<HTMLSpanElement>(null);
  const finish = useFinishGame('keepy-ups');
  const { isPaused, toggle, setPaused } = usePause(phase === 'playing');

  useEffect(() => {
    if (phase !== 'playing' || isPaused) return;
    let frame = 0;
    let previous = performance.now();
    const step = (time: number) => {
      // Capped, so a tab left in the background doesn't drop the ball in one jump.
      // A frame can be stamped before the loop started, so a step is never negative.
      const seconds = Math.max(0, Math.min((time - previous) / 1000, 0.032));
      previous = time;
      const width = (court.current?.clientWidth ?? size) - size;
      const at = ball.current;
      at.vy += GRAVITY * scale * seconds;
      at.x += at.vx * seconds;
      at.y += at.vy * seconds;
      at.turn += at.vx * seconds * 1.5;
      if (at.x <= 0 || at.x >= width) at.vx = -at.vx;
      at.x = Math.min(width, Math.max(0, at.x));
      if (element.current) element.current.style.transform = `translate(${at.x}px, ${Math.max(0, at.y)}px)`;
      if (panels.current) panels.current.style.transform = `rotate(${at.turn}deg)`;
      // The nearer the ground, the bigger and darker the shadow.
      const near = Math.min(1, Math.max(0, at.y / (height - size)));
      if (shadow.current) {
        shadow.current.style.transform = `translateX(${at.x}px) scale(${0.45 + near * 0.55})`;
        shadow.current.style.opacity = `${0.15 + near * 0.45}`;
      }
      if (at.y <= 0 || at.y >= height - size) {
        setMiss(at.y <= 0 ? 'top' : 'ground');
        sounds.groan();
        buzz(120);
        setPhase('over');
        finish(Math.min(kicks.current, GAME_RULES['keepy-ups'].max));
        return;
      }
      frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [phase, isPaused, finish, height, size, scale]);

  // Space works wherever focus is, so it never needs the ball focused first.
  useEffect(() => {
    if (phase !== 'playing' || isPaused) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.code !== 'Space' || event.repeat) return;
      event.preventDefault();
      kickRef.current();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [phase, isPaused]);

  /** A touch near the ball counts: a thumb is bigger than the ball and it keeps moving. */
  const tapCourt = (event: PointerEvent<HTMLDivElement>) => {
    if (phase !== 'playing' || isPaused || !court.current) return;
    const box = court.current.getBoundingClientRect();
    const zoom = box.width / court.current.clientWidth || 1;
    const x = (event.clientX - box.left) / zoom;
    const y = (event.clientY - box.top) / zoom;
    const centre = { x: ball.current.x + size / 2, y: ball.current.y + size / 2 };
    if (Math.hypot(x - centre.x, y - centre.y) <= size * 1.1) kickRef.current();
  };

  const start = () => {
    ball.current = { x: ((court.current?.clientWidth ?? size) - size) / 2, y: 90, vx: 0, vy: 0, turn: 0 };
    kicks.current = 0;
    setCount(0);
    setTouch(null);
    setPaused(false);
    sounds.whistle();
    setPhase('playing');
    // The whole pitch has to be on screen, or the ground is out of sight on a phone.
    court.current?.scrollIntoView({ block: 'center' });
  };

  const kick = () => {
    if (phase !== 'playing' || isPaused) return;
    ball.current.vy = -KICK * scale;
    ball.current.vx = (Math.random() * 2 - 1) * DRIFT * scale;
    kicks.current += 1;
    setCount(kicks.current);
    setTouch({ x: ball.current.x + size / 2, y: ball.current.y + size / 2 });
    sounds.tap(kicks.current);
    if (kicks.current % 5 === 0) sounds.cheer();
    buzz(15);
  };

  const kickRef = useRef(kick);
  useEffect(() => {
    kickRef.current = kick;
  });

  return (
    <GameShell
      game="keepy-ups"
      title="Keepy-ups"
      note="Keep it up, but not too high."
      steps={[
        'Press Kick off. The ball starts to fall.',
        'Tap the ball (or near it) to kick it up, or press Space. It drifts sideways, so follow it.',
        'Don’t let it touch the ground or the red line at the top. Wait for it to drop before you tap again.',
        'Each tap is one keepy-up. Do 5 to light your streak.',
      ]}
    >
      <CharacterLine
        who="kaka"
        line={
          phase === 'over'
            ? count >= 10
              ? 'Clean touches! Respect.'
              : 'My grandma does more than that.'
            : 'Soft touches. Let it drop first.'
        }
      />
      <Stadium
        ref={court}
        horizon={72}
        className="touch-none lg:[zoom:1.2]"
        style={{ height }}
        onPointerDown={tapCourt}
      >
        {phase === 'playing' ? <PauseButton onClick={toggle} /> : null}
        {isPaused ? <PausedOverlay onResume={toggle} /> : null}
        <div aria-hidden="true" className="absolute inset-x-0 top-0 h-1.5 bg-danger" />
        <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-1.5 bg-chalk/60" />
        <p
          aria-live="polite"
          className="absolute inset-x-0 top-5 text-center font-display text-[4.5rem] leading-none sm:text-[6rem] font-bold text-white tabular-nums opacity-80 [text-shadow:0_4px_0_rgb(0_0_0/0.35)]"
        >
          {count}
        </p>
        {phase === 'playing' ? (
          <div aria-hidden="true" className="absolute top-3 left-3 z-10 w-24 text-white">
            <p className="text-caption font-semibold tabular-nums">
              {nextMilestone ? `Next: ${nextMilestone}` : 'All milestones!'}
            </p>
            <span className="mt-1 block h-1.5 overflow-hidden rounded-full bg-white/25">
              <span
                className="block h-full rounded-full bg-referee transition-[width]"
                style={{
                  width: `${nextMilestone ? Math.min(100, ((count - lastMilestone) / (nextMilestone - lastMilestone)) * 100) : 100}%`,
                }}
              />
            </span>
          </div>
        ) : null}
        {count > 0 && count % 5 === 0 ? <Confetti key={`cheer-${count}`} /> : null}
        {touch && phase === 'playing' ? <Ripple key={`touch-${count}`} x={touch.x} y={touch.y} /> : null}
        {count >= 5 ? (
          <p
            key={Math.floor(count / 5)}
            className="absolute inset-x-0 top-32 text-center font-display text-[2rem] leading-none font-bold text-referee uppercase italic [text-shadow:0_3px_0_rgb(0_0_0/0.45)]"
          >
            {PRAISE[Math.min(Math.floor(count / 5), PRAISE.length) - 1]}
          </p>
        ) : null}
        {phase === 'playing' ? (
          <span
            ref={shadow}
            aria-hidden="true"
            className="absolute bottom-1.5 left-0 h-3 rounded-[50%] bg-black blur-[3px]"
            style={{ width: size }}
          />
        ) : null}
        {phase === 'playing' ? (
          <button
            ref={element}
            type="button"
            aria-label="Kick the ball"
            tabIndex={-1}
            className="absolute top-0 left-0 touch-none rounded-full select-none after:absolute after:-inset-2 after:content-['']"
            style={{ width: size, height: size }}
          >
            <Football className="pointer-events-none size-full" patternRef={panels} />
          </button>
        ) : (
          <div className="absolute inset-0 grid place-items-center">
            {phase === 'ready' ? (
              <div className="grid justify-items-center gap-4">
                <Football className="size-14 drop-shadow-lg sm:size-20" />
                <Button size="lg" className="bg-referee text-referee-ink hover:bg-referee/90" onClick={start}>
                  Kick off
                </Button>
              </div>
            ) : (
              <p className="font-display text-heading font-bold text-chalk">
                {miss === 'top' ? 'Too high!' : 'Dropped it!'}
              </p>
            )}
          </div>
        )}
      </Stadium>

      {phase === 'over' ? (
        <GameOver
          headline={`I did ${count} keepy-ups`}
          game="keepy-ups"
          gameId="keepy-ups"
          score={count}
          onReplay={start}
        />
      ) : null}
    </GameShell>
  );
};
