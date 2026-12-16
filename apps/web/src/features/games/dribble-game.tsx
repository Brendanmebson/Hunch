'use client';

import { GAME_RULES } from '@hunch/scoring';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { CharacterLine, type CharacterId } from './characters';
import { Confetti, PauseButton, PausedOverlay } from './effects';
import { Player, Runner } from './figures';
import { Football } from './football-art';
import { GameOver } from './game-over';
import { GameShell } from './game-shell';
import { CROWD_DOTS } from './scene';
import { buzz, sounds } from './sound';
import { useFinishGame } from './use-finish-game';
import { usePause } from './use-pause';

const HEIGHT = 380;
/** Where your ball sits, from the top, and how near a defender has to be to take it. */
const BALL_Y = 320;
const TACKLE = 40;
const LANES = ['17%', '50%', '83%'] as const;
const DEFENDERS: readonly CharacterId[] = ['bobo', 'musa', 'tunde', 'amara', 'kaka'];
const START_SPEED = 220;
const FASTER_PER_DEFENDER = 8;
const TOP_SPEED = 520;
/** The least room between one row of defenders and the next. */
const GAP = 135;
/** How long a row of defenders is on you, at least: keeps the gaps passable at speed. */
const REACTION_SECONDS = 0.45;
/** How often a row has two defenders, leaving one way through. */
const PAIR_SHARE = 0.35;
/** A finger has to travel this far across the pitch to count as a swipe. */
const SWIPE = 24;

/** The lanes the next row of defenders comes down. Never all three. */
const nextRow = (): number[] => {
  const first = Math.floor(Math.random() * LANES.length);
  if (Math.random() >= PAIR_SHARE) return [first];
  return [first, (first + 1 + Math.floor(Math.random() * (LANES.length - 1))) % LANES.length];
};
/** The height of one stretch of pitch: the grass and its markings repeat after this, without a seam. */
const STRETCH = 480;
/** Mown stripes, under a halfway line and centre circle once a stretch. */
const PITCH = `url("data:image/svg+xml,${encodeURIComponent(
  `<svg xmlns='http://www.w3.org/2000/svg' width='400' height='${STRETCH}' viewBox='0 0 400 ${STRETCH}' fill='none' stroke='#fff' stroke-opacity='.45' stroke-width='3'><path d='M0 240H400'/><circle cx='200' cy='240' r='62'/><circle cx='200' cy='240' r='4' fill='#fff'/></svg>`,
)}") center top / 400px ${STRETCH}px, repeating-linear-gradient(#1b713f 0 60px, #238a4d 60px 120px)`;

/** A strip of crowd down each side, going past with the pitch. */
const Stand = ({ side }: { readonly side: 'left' | 'right' }) => (
  <span
    aria-hidden="true"
    className={`absolute inset-y-0 w-4 ${side === 'left' ? 'left-0 border-r-2' : 'right-0 border-l-2'} border-referee`}
    style={{ background: CROWD_DOTS, backgroundPositionY: 'var(--run)' }}
  />
);

type Defender = { readonly id: number; readonly lane: number; y: number; passed: boolean };

/** Weave past defenders. The longer you keep the ball, the faster they come. */
export const DribbleGame = () => {
  const [phase, setPhase] = useState<'ready' | 'playing' | 'over'>('ready');
  const [lane, setLane] = useState(1);
  const [defenders, setDefenders] = useState<readonly Defender[]>([]);
  const [score, setScore] = useState(0);
  const laneRef = useRef(1);
  const court = useRef<HTMLDivElement>(null);
  /** Where the finger went down, or was when it last changed lane. */
  const swipe = useRef<{ x: number; moved: boolean } | null>(null);
  const finish = useFinishGame('dribble');
  const { isPaused, toggle, setPaused } = usePause(phase === 'playing');
  const isPausedRef = useRef(false);
  isPausedRef.current = isPaused;
  /** The run in progress, kept out of the effect so a pause doesn't lose it. */
  const run = useRef<{ nextId: number; beaten: number; ground: number; list: Defender[] }>({
    nextId: 0,
    beaten: 0,
    ground: 0,
    list: [],
  });

  const move = useCallback((by: number) => {
    if (isPausedRef.current) return;
    laneRef.current = Math.min(LANES.length - 1, Math.max(0, laneRef.current + by));
    setLane(laneRef.current);
  }, []);

  useEffect(() => {
    if (phase !== 'playing' || isPaused) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'ArrowLeft') move(-1);
      if (event.key === 'ArrowRight') move(1);
    };
    window.addEventListener('keydown', onKey);
    let frame = 0;
    let previous = performance.now();
    const state = run.current;
    const step = (time: number) => {
      // A frame can be stamped before the loop started, so a step is never negative.
      const seconds = Math.max(0, Math.min((time - previous) / 1000, 0.032));
      previous = time;
      const speed = Math.min(TOP_SPEED, START_SPEED + state.beaten * FASTER_PER_DEFENDER);
      state.ground = (state.ground + speed * seconds) % STRETCH;
      if (court.current) {
        court.current.style.backgroundPositionY = `${state.ground}px`;
        court.current.style.setProperty('--run', `${state.ground}px`);
      }
      for (const defender of state.list) {
        defender.y += speed * seconds;
        if (!defender.passed && defender.y > BALL_Y + TACKLE) {
          defender.passed = true;
          state.beaten += 1;
          setScore(state.beaten);
          sounds.tap(state.beaten);
          if (state.beaten % 10 === 0) sounds.cheer();
        }
      }
      state.list = state.list.filter((defender) => defender.y < HEIGHT + 40);
      const newest = state.list.at(-1);
      if (!newest || newest.y > Math.max(GAP, speed * REACTION_SECONDS) - 40)
        for (const lane of nextRow())
          state.list.push({ id: (state.nextId += 1), lane, y: -40, passed: false });
      setDefenders(state.list.map((defender) => ({ ...defender })));
      const caught = state.list.some(
        (defender) => defender.lane === laneRef.current && Math.abs(defender.y - BALL_Y) < TACKLE,
      );
      if (caught) {
        sounds.block();
        sounds.groan(0.1);
        buzz(160);
        setPhase('over');
        finish(Math.min(state.beaten, GAME_RULES.dribble.max));
        return;
      }
      frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('keydown', onKey);
    };
  }, [phase, isPaused, move, finish]);

  const start = () => {
    run.current = { nextId: 0, beaten: 0, ground: 0, list: [] };
    setPaused(false);
    laneRef.current = 1;
    setLane(1);
    setDefenders([]);
    setScore(0);
    sounds.whistle();
    setPhase('playing');
    court.current?.scrollIntoView({ block: 'center' });
  };

  return (
    <GameShell
      game="dribble"
      title="Dribble run"
      note="How many can you get past?"
      steps={[
        'Press Start. Defenders run at you.',
        'Swipe across the pitch, or tap Left or Right, to change lane. Arrow keys work too.',
        'Each defender you pass is a point. Run into one and it’s over.',
      ]}
    >
      <CharacterLine
        who="bobo"
        line={phase === 'over' ? 'Thank you for the ball.' : 'Nobody passes me. Nobody.'}
      />
      <div
        ref={court}
        // Swiping moves that way, and so does tapping a side of the pitch.
        onPointerDown={(event) => {
          if (phase !== 'playing' || isPaused) return;
          swipe.current = { x: event.clientX, moved: false };
          event.currentTarget.setPointerCapture(event.pointerId);
        }}
        onPointerMove={(event) => {
          const from = swipe.current;
          if (!from || phase !== 'playing' || isPaused) return;
          const travelled = event.clientX - from.x;
          if (Math.abs(travelled) < SWIPE) return;
          move(Math.sign(travelled));
          swipe.current = { x: event.clientX, moved: true };
        }}
        onPointerUp={(event) => {
          if (phase === 'playing' && !isPaused && swipe.current && !swipe.current.moved) {
            const { left, width } = event.currentTarget.getBoundingClientRect();
            move(event.clientX < left + width / 2 ? -1 : 1);
          }
          swipe.current = null;
        }}
        onPointerCancel={() => (swipe.current = null)}
        className="relative touch-none overflow-hidden rounded-xl shadow-[0_10px_30px_rgb(6_20_30/0.25)] select-none lg:[zoom:1.25]"
        style={{ height: HEIGHT, background: PITCH }}
      >
        {phase === 'playing' ? <PauseButton onClick={toggle} /> : null}
        {isPaused ? <PausedOverlay onResume={toggle} /> : null}
        <Stand side="left" />
        <Stand side="right" />
        <span aria-hidden="true" className="absolute inset-y-0 left-6 w-1 bg-white/70" />
        <span aria-hidden="true" className="absolute inset-y-0 right-6 w-1 bg-white/70" />
        {defenders.map((defender) => (
          <div
            key={defender.id}
            className="absolute -mt-8 -ml-6 sm:-mt-10 sm:-ml-8"
            style={{ left: LANES[defender.lane], top: defender.y }}
          >
            <Player
              who={DEFENDERS[defender.id % DEFENDERS.length] ?? 'bobo'}
              className="w-12 sm:w-16"
              isRunning={phase === 'playing'}
            />
          </div>
        ))}
        <div
          className="absolute -ml-5 transition-[left] duration-150 sm:-ml-6"
          style={{ left: LANES[lane], top: BALL_Y - 8 }}
        >
          <Runner isRunning={phase === 'playing'} className="w-10 sm:w-12" />
        </div>
        <div
          className="absolute -mt-1 ml-1 size-7 transition-[left] duration-150 sm:size-9"
          style={{ left: LANES[lane], top: BALL_Y }}
        >
          <Football className="size-full drop-shadow-lg" spin={score * 360} />
        </div>
        {score > 0 && score % 10 === 0 ? <Confetti key={`cheer-${score}`} /> : null}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(120%_80%_at_50%_70%,transparent_55%,rgb(0_0_0/0.4))]"
        />
        <p className="absolute top-3 right-9 min-w-14 rounded-xl bg-ink/70 px-3 py-1 text-center font-display text-heading font-bold text-chalk tabular-nums">
          {score}
        </p>
      </div>
      {phase === 'playing' ? (
        <div className="mt-3 grid grid-cols-2 gap-2">
          <Button
            size="lg"
            onPointerDown={() => move(-1)}
            onClick={(event) => event.detail === 0 && move(-1)}
          >
            Left
          </Button>
          <Button size="lg" onPointerDown={() => move(1)} onClick={(event) => event.detail === 0 && move(1)}>
            Right
          </Button>
        </div>
      ) : phase === 'ready' ? (
        <Button size="lg" className="mt-3 w-full" onClick={start}>
          Start
        </Button>
      ) : (
        <GameOver
          headline={`I dribbled past ${score}`}
          game="dribble run"
          gameId="dribble"
          score={score}
          onReplay={start}
        />
      )}
    </GameShell>
  );
};
