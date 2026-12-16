'use client';

import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Lives, ModeSwitch, useLives } from '../endless';
import { GameOver } from '../game-over';
import { useGameStore } from '../game-store';
import { GameControls, GameShell } from '../game-shell';
import { sounds } from '../sound';
import { useFinishGame } from '../use-finish-game';
import { GameLoading } from './loading';
import {
  answerOf,
  buildScene,
  DECIDE_MS,
  FOLLOW_MS,
  PLAY_MS,
  SCENE_ROUNDS,
  VAR_CALLS,
  type OffsideScene,
  type VarCall,
} from './offside-logic';
import { clock, Pitch, Scoreboard, type Phase } from './pitch';

const CALL_LABELS: Record<VarCall, string> = {
  offside: 'Offside',
  goal: 'Goal',
  corner: 'Corner',
  goalKick: 'Goal kick',
};

const RESULT_CAPTIONS: Record<VarCall, string> = {
  offside: 'OFFSIDE',
  goal: 'GOAL STANDS',
  corner: 'CORNER',
  goalKick: 'GOAL KICK',
};

const EXPLANATIONS: Record<VarCall, string> = {
  offside: 'He was offside when the pass was played, so the play is dead whatever came next.',
  goal: 'He was onside and the ball went in: the goal stands.',
  corner: 'He was onside, the keeper got a hand to it and it went out behind: corner.',
  goalKick: 'He was onside, but the shot went wide: goal kick.',
};

/** A short play, a frozen replay, five seconds to call it. */
export const VarGame = () => {
  const [scenes, setScenes] = useState<OffsideScene[] | null>(null);
  const [calls, setCalls] = useState<readonly boolean[]>([]);
  const [phase, setPhase] = useState<Phase>('ready');
  const [time, setTime] = useState(0);
  const [follow, setFollow] = useState(0);
  const [left, setLeft] = useState(DECIDE_MS);
  const [call, setCall] = useState<VarCall | null>(null);
  const [isEndless, setEndless] = useState(false);
  const lives = useLives();
  const finish = useFinishGame('var');
  useEffect(() => setScenes(Array.from({ length: SCENE_ROUNDS }, () => buildScene(Math.random))), []);

  const index = calls.length;
  const scene = scenes?.[isEndless ? index : Math.min(index, SCENE_ROUNDS - 1)];
  const right = calls.filter(Boolean).length;
  // Endless ends when the last life is gone and the result has been seen.
  const isOver = isEndless ? lives.isOut && phase !== 'result' : index >= SCENE_ROUNDS;

  // The pass takes three seconds and the play then runs on to its end: goal, corner or goal kick.
  // Offside or not, nothing stops until the last frame, and then it stays there.
  useEffect(() => {
    if (phase !== 'play') return;
    const start = performance.now();
    let frame = 0;
    const tick = (now: number) => {
      const elapsed = now - start;
      setTime(Math.min(1, elapsed / PLAY_MS));
      setFollow(Math.min(1, Math.max(0, (elapsed - PLAY_MS) / FOLLOW_MS)));
      if (elapsed < PLAY_MS + FOLLOW_MS) frame = requestAnimationFrame(tick);
      else {
        sounds.whistle();
        setPhase('review');
      }
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [phase, index]);

  // Then there are five seconds to decide. Running out counts as a wrong call.
  useEffect(() => {
    if (phase !== 'review') return;
    const start = performance.now();
    setLeft(DECIDE_MS);
    const timer = window.setInterval(() => {
      const remaining = DECIDE_MS - (performance.now() - start);
      if (remaining > 0) return setLeft(remaining);
      window.clearInterval(timer);
      setLeft(0);
      sounds.groan();
      if (isEndless) {
        lives.lose();
        if (lives.isLast) useGameStore.getState().recordEndlessRun('var', right);
      }
      setPhase('result');
    }, 100);
    return () => window.clearInterval(timer);
    // Mode and lives can't change mid-review, so the clock restarts only with the play.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, index]);

  const decide = (choice: VarCall) => {
    if (phase !== 'review' || !scene) return;
    setCall(choice);
    setPhase('result');
    if (choice === answerOf(scene)) sounds.cheer();
    else {
      sounds.groan();
      if (isEndless) {
        lives.lose();
        if (lives.isLast) useGameStore.getState().recordEndlessRun('var', right);
      }
    }
  };

  const answer = scene ? answerOf(scene) : null;
  const isCorrect = call !== null && call === answer;

  const next = () => {
    const all = [...calls, isCorrect];
    setCalls(all);
    setCall(null);
    setTime(0);
    setFollow(0);
    if (isEndless) {
      if (lives.isOut) return setPhase('ready');
      if (scenes && all.length >= scenes.length - 1)
        setScenes([...scenes, ...Array.from({ length: SCENE_ROUNDS }, () => buildScene(Math.random))]);
      return setPhase('play');
    }
    if (all.length === SCENE_ROUNDS) {
      setPhase('ready');
      finish(all.filter(Boolean).length);
    } else setPhase('play');
  };

  const replay = () => {
    setScenes(Array.from({ length: SCENE_ROUNDS }, () => buildScene(Math.random)));
    setCalls([]);
    setCall(null);
    setTime(0);
    setFollow(0);
    setPhase('ready');
    lives.reset();
  };

  return (
    <GameShell
      game="var"
      title="VAR"
      note="Watch it to the end, then make the call. Ten reviews."
      steps={[
        'A short play ends with a pass to an attacker. The play always runs on to the end, flag or no flag.',
        'It finishes as a goal, a corner or a goal kick. VAR then holds the last frame. Nothing rewinds.',
        'You have five seconds: say offside, or say how the play ended.',
        'He is offside if he was nearer the goal line than the second-last defender when the pass left. The keeper counts. If he was offside, that is the answer, whatever happened after.',
      ]}
    >
      <ModeSwitch
        game="var"
        isEndless={isEndless}
        isLocked={calls.length > 0 || phase !== 'ready'}
        onChange={setEndless}
        endlessNote="Three lives: a wrong or late call costs one."
      />
      {!scene ? (
        <GameLoading />
      ) : isOver ? (
        <GameOver
          headline={isEndless ? `I made ${right} VAR calls in a row` : `I made ${right} of ${SCENE_ROUNDS} VAR calls`}
          game="VAR"
          gameId="var"
          score={right}
          onReplay={replay}
        />
      ) : (
        <div className="grid gap-3">
          <Scoreboard
            scene={scene}
            isGoalShown={scene.outcome === 'goal' && (phase === 'review' || (phase === 'result' && !scene.isOffside))}
            isCaptionLit={phase === 'review'}
            caption={
              phase === 'review'
                ? 'VAR CHECK'
                : phase === 'result'
                  ? RESULT_CAPTIONS[answer ?? 'offside']
                  : clock(scene.minute, time * PLAY_MS)
            }
          />
          <Pitch scene={scene} time={time} phase={phase} follow={phase === 'review' || phase === 'result' ? 1 : follow} />
          {phase === 'review' ? (
            <div aria-label={`${Math.ceil(left / 1000)} seconds left`} className="h-2 overflow-hidden rounded-full bg-line">
              <div className="h-full bg-referee" style={{ width: `${(left / DECIDE_MS) * 100}%` }} />
            </div>
          ) : null}
          {phase === 'result' ? (
            <p role="status" className="font-display text-title font-bold">
              {call === null ? 'Time’s up. ' : isCorrect ? 'Correct. ' : 'Wrong. '}
              {EXPLANATIONS[answer ?? 'offside']}
            </p>
          ) : null}
          <p className="flex items-center justify-between text-small font-semibold">
            {isEndless ? <Lives left={lives.left} /> : <span>Review {index + 1} of {SCENE_ROUNDS}</span>}
            <span className="tabular-nums">Right: {right}</span>
          </p>
          <GameControls>
            {phase === 'ready' ? (
              <Button size="lg" className="w-full" onClick={() => setPhase('play')}>
                Kick off
              </Button>
            ) : phase === 'play' ? (
              <Button size="lg" className="w-full" disabled>
                Watch the play…
              </Button>
            ) : phase === 'review' ? (
              <div className="grid grid-cols-2 gap-2">
                {VAR_CALLS.map((choice) => (
                  <Button
                    key={choice}
                    size="lg"
                    className={choice === 'offside' ? 'bg-danger text-white hover:bg-danger/90' : undefined}
                    onClick={() => decide(choice)}
                  >
                    {CALL_LABELS[choice]}
                  </Button>
                ))}
              </div>
            ) : (
              <Button size="lg" className="w-full" onClick={next}>
                {isEndless ? (lives.isOut ? 'See score' : 'Next review') : index + 1 === SCENE_ROUNDS ? 'See score' : 'Next review'}
              </Button>
            )}
          </GameControls>
        </div>
      )}
    </GameShell>
  );
};
