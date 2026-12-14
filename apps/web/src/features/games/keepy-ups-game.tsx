'use client';

import { GAME_RULES } from '@hunch/scoring';
import { useEffect, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { CharacterLine } from './characters';
import { Confetti, Ripple } from './effects';
import { Football } from './football-art';
import { GameOver } from './game-over';
import { GameShell } from './game-shell';
import { Stadium } from './scene';
import { buzz, sounds } from './sound';
import { useFinishGame } from './use-finish-game';

/** Court and ball sizes in pixels; speeds in pixels a second. */
const HEIGHT = 420;
const BALL = 72;
const GRAVITY = 900;
const KICK = 520;
const DRIFT = 140;

type Ball = { x: number; y: number; vx: number; vy: number; turn: number };
type Phase = 'ready' | 'playing' | 'over';
/** What ended the go: the ball touched one of them. */
type Miss = 'ground' | 'top';

/** Called out every five touches, then the last one repeats. */
const PRAISE = ['Nice!', 'Silky!', 'Baller!', 'Magician!', 'Unreal!'] as const;

/** Tap the ball to keep it up. It drifts off each kick, so you have to follow it. */
export const KeepyUpsGame = () => {
  const [phase, setPhase] = useState<Phase>('ready');
  const [count, setCount] = useState(0);
  const [miss, setMiss] = useState<Miss>('ground');
  /** Where the last touch landed, for the ring it leaves. */
  const [touch, setTouch] = useState<{ readonly x: number; readonly y: number } | null>(null);
  const court = useRef<HTMLDivElement>(null);
  const element = useRef<HTMLButtonElement>(null);
  const ball = useRef<Ball>({ x: 0, y: 0, vx: 0, vy: 0, turn: 0 });
  const kicks = useRef(0);
  const panels = useRef<SVGGElement>(null);
  const shadow = useRef<HTMLSpanElement>(null);
  const finish = useFinishGame('keepy-ups');

  useEffect(() => {
    if (phase !== 'playing') return;
    let frame = 0;
    let previous = performance.now();
    const step = (time: number) => {
      // Capped, so a tab left in the background doesn't drop the ball in one jump.
      const seconds = Math.min((time - previous) / 1000, 0.032);
      previous = time;
      const width = (court.current?.clientWidth ?? BALL) - BALL;
      const at = ball.current;
      at.vy += GRAVITY * seconds;
      at.x += at.vx * seconds;
      at.y += at.vy * seconds;
      at.turn += at.vx * seconds * 1.5;
      if (at.x <= 0 || at.x >= width) at.vx = -at.vx;
      at.x = Math.min(width, Math.max(0, at.x));
      if (element.current) element.current.style.transform = `translate(${at.x}px, ${Math.max(0, at.y)}px)`;
      if (panels.current) panels.current.style.transform = `rotate(${at.turn}deg)`;
      // The nearer the ground, the bigger and darker the shadow.
      const near = Math.min(1, Math.max(0, at.y / (HEIGHT - BALL)));
      if (shadow.current) {
        shadow.current.style.transform = `translateX(${at.x}px) scale(${0.45 + near * 0.55})`;
        shadow.current.style.opacity = `${0.15 + near * 0.45}`;
      }
      if (at.y <= 0 || at.y >= HEIGHT - BALL) {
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
  }, [phase, finish]);

  const start = () => {
    ball.current = { x: ((court.current?.clientWidth ?? BALL) - BALL) / 2, y: 100, vx: 0, vy: 0, turn: 0 };
    kicks.current = 0;
    setCount(0);
    setTouch(null);
    sounds.whistle();
    setPhase('playing');
    // The whole pitch has to be on screen, or the ground is out of sight on a phone.
    court.current?.scrollIntoView({ block: 'center' });
  };

  const kick = () => {
    if (phase !== 'playing') return;
    ball.current.vy = -KICK;
    ball.current.vx = (Math.random() * 2 - 1) * DRIFT;
    kicks.current += 1;
    setCount(kicks.current);
    setTouch({ x: ball.current.x + BALL / 2, y: ball.current.y + BALL / 2 });
    sounds.tap(kicks.current);
    if (kicks.current % 5 === 0) sounds.cheer();
    buzz(15);
  };

  return (
    <GameShell
      game="keepy-ups"
      title="Keepy-ups"
      note="Keep it up, but not too high."
      steps={[
        'Press Kick off. The ball starts to fall.',
        'Tap the ball to kick it up. It drifts sideways, so follow it.',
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
      <Stadium ref={court} horizon={72} className="lg:[zoom:1.2]" style={{ height: HEIGHT }}>
        <div aria-hidden="true" className="absolute inset-x-0 top-0 h-1.5 bg-danger" />
        <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-1.5 bg-chalk/60" />
        <p
          aria-live="polite"
          className="absolute inset-x-0 top-5 text-center font-display text-[6rem] leading-none font-bold text-white tabular-nums opacity-80 [text-shadow:0_4px_0_rgb(0_0_0/0.35)]"
        >
          {count}
        </p>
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
            style={{ width: BALL }}
          />
        ) : null}
        {phase === 'playing' ? (
          <button
            ref={element}
            type="button"
            aria-label="Kick the ball"
            autoFocus
            onPointerDown={kick}
            // Keyboard presses arrive as clicks with no pointer detail.
            onClick={(event) => event.detail === 0 && kick()}
            className="absolute top-0 left-0 touch-none rounded-full select-none"
            style={{ width: BALL, height: BALL }}
          >
            <Football className="pointer-events-none size-full" patternRef={panels} />
          </button>
        ) : (
          <div className="absolute inset-0 grid place-items-center">
            {phase === 'ready' ? (
              <div className="grid justify-items-center gap-4">
                <Football className="size-20 drop-shadow-lg" />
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
        <GameOver headline={`I did ${count} keepy-ups`} game="keepy-ups" onReplay={start} />
      ) : null}
    </GameShell>
  );
};
