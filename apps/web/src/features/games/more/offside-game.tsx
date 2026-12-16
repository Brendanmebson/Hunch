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
import { buildScene, SCENE_ROUNDS, type OffsideScene } from './offside-logic';
import { clock, Pitch, Scoreboard } from './pitch';

/** Look at the moment the pass is played and make the call. The pitch is shown from either end. */
export const OffsideGame = () => {
  const [scenes, setScenes] = useState<OffsideScene[] | null>(null);
  const [calls, setCalls] = useState<readonly boolean[]>([]);
  const [said, setSaid] = useState<boolean | null>(null);
  /** Seconds the match clock has run since this pass came up. */
  const [seconds, setSeconds] = useState(0);
  const [isEndless, setEndless] = useState(false);
  const lives = useLives();
  const finish = useFinishGame('offside');
  useEffect(() => setScenes(Array.from({ length: SCENE_ROUNDS }, () => buildScene(Math.random))), []);

  const index = calls.length;
  const scene = scenes?.[isEndless ? index : Math.min(index, SCENE_ROUNDS - 1)];
  // Endless ends when the last life is gone and the answer has been seen.
  const isOver = isEndless ? lives.isOut && said === null : index >= SCENE_ROUNDS;
  const right = calls.filter(Boolean).length;
  const isAnswered = said !== null;

  // The match clock keeps running while you think, until you call it.
  useEffect(() => {
    if (isAnswered || isOver) return;
    const timer = window.setInterval(() => setSeconds((count) => count + 1), 1000);
    return () => window.clearInterval(timer);
  }, [isAnswered, isOver, index]);

  const call = (saidOffside: boolean) => {
    if (!scene || isAnswered) return;
    setSaid(saidOffside);
    if (saidOffside === scene.isOffside) sounds.cheer();
    else {
      sounds.groan();
      if (isEndless) {
        lives.lose();
        if (lives.isLast) useGameStore.getState().recordEndlessRun('offside', right);
      }
    }
  };

  const next = () => {
    if (!scene || said === null) return;
    const all = [...calls, said === scene.isOffside];
    setCalls(all);
    setSaid(null);
    setSeconds(0);
    if (isEndless) {
      if (scenes && all.length >= scenes.length - 1)
        setScenes([...scenes, ...Array.from({ length: SCENE_ROUNDS }, () => buildScene(Math.random))]);
      return;
    }
    if (all.length === SCENE_ROUNDS) finish(all.filter(Boolean).length);
  };

  const replay = () => {
    setScenes(Array.from({ length: SCENE_ROUNDS }, () => buildScene(Math.random)));
    setCalls([]);
    setSaid(null);
    setSeconds(0);
    lives.reset();
  };

  return (
    <GameShell
      game="offside"
      title="Offside"
      note={isEndless ? 'Endless: three lives.' : 'Ten passes. Offside or onside?'}
      steps={[
        'Check which way the team in possession is attacking. It changes every time.',
        'The ball is played to the ringed attacker.',
        'He is offside if he is nearer the goal line than the second-last defender. The keeper counts as a defender.',
      ]}
    >
      <ModeSwitch
        game="offside"
        isEndless={isEndless}
        isLocked={calls.length > 0 || isAnswered}
        onChange={setEndless}
        endlessNote="Three lives: a wrong call costs one."
      />
      {!scene ? (
        <GameLoading />
      ) : isOver ? (
        <GameOver
          headline={
            isEndless ? `I made ${right} offside calls in a row` : `I made ${right} of ${SCENE_ROUNDS} offside calls`
          }
          game="offside"
          gameId="offside"
          score={right}
          onReplay={replay}
        />
      ) : (
        <div className="grid gap-3">
          <Scoreboard scene={scene} isGoalShown={false} caption={clock(scene.minute, seconds * 1000)} />
          <Pitch scene={scene} time={0} phase={isAnswered ? 'result' : 'review'} />
          {isAnswered ? (
            <p role="status" className="font-display text-title font-bold">
              {said === scene.isOffside ? 'Correct. ' : 'Wrong. '}
              It was {scene.isOffside ? 'offside' : 'onside'}.
            </p>
          ) : null}
          <p className="flex items-center justify-between text-small font-semibold">
            {isEndless ? <Lives left={lives.left} /> : <span>Call {index + 1} of {SCENE_ROUNDS}</span>}
            <span className="tabular-nums">Right: {right}</span>
          </p>
          <GameControls>
            {isAnswered ? (
              <Button size="lg" className="w-full" onClick={next}>
                {isEndless ? (lives.isOut ? 'See score' : 'Next pass') : index + 1 === SCENE_ROUNDS ? 'See score' : 'Next pass'}
              </Button>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <Button size="lg" onClick={() => call(true)}>Offside</Button>
                <Button size="lg" onClick={() => call(false)}>Onside</Button>
              </div>
            )}
          </GameControls>
        </div>
      )}
    </GameShell>
  );
};
