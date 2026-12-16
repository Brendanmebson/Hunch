'use client';

import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Lives, ModeSwitch, useLives } from '../endless';
import { GameOver } from '../game-over';
import { useGameStore } from '../game-store';
import { GameControls, GameShell } from '../game-shell';
import { sounds } from '../sound';
import { useFinishGame } from '../use-finish-game';
import { HintButton } from './hint-button';
import { GameLoading } from './loading';
import { COUNTRIES, clubOf, surnameOf } from './players';
import { buildScrambles, isCorrectName, SCRAMBLE_ROUNDS, type Scramble } from './scramble-logic';

type Outcome = 'solved' | 'skipped';

/** Unscramble the surname of a player, with his club and country as the hint. */
export const ScrambledGame = () => {
  const [scrambles, setScrambles] = useState<Scramble[] | null>(null);
  const [outcomes, setOutcomes] = useState<readonly Outcome[]>([]);
  const [answer, setAnswer] = useState('');
  const [isWrong, setWrong] = useState(false);
  /** Whether this player's first letter has been given away. */
  const [isHinted, setHinted] = useState(false);
  const [isEndless, setEndless] = useState(false);
  const lives = useLives();
  const finish = useFinishGame('scrambled');
  useEffect(() => setScrambles(buildScrambles(Math.random)), []);

  const index = outcomes.length;
  const current = scrambles?.[isEndless ? index : Math.min(index, SCRAMBLE_ROUNDS - 1)];
  const solved = outcomes.filter((outcome) => outcome === 'solved').length;
  const isOver = isEndless ? lives.isOut : index >= SCRAMBLE_ROUNDS;

  /** Endless: a mistake (a wrong guess or a skip) costs a life. */
  const mistake = () => {
    lives.lose();
    if (lives.isLast) useGameStore.getState().recordEndlessRun('scrambled', solved);
  };

  const advance = (outcome: Outcome) => {
    const all = [...outcomes, outcome];
    setOutcomes(all);
    setAnswer('');
    setWrong(false);
    setHinted(false);
    if (isEndless) {
      // A fresh batch of players when this one runs out, so the run only ends with the lives.
      if (scrambles && all.length >= scrambles.length - 1)
        setScrambles([...scrambles, ...buildScrambles(Math.random, 10)]);
      return;
    }
    if (all.length === SCRAMBLE_ROUNDS) finish(all.filter((item) => item === 'solved').length);
  };

  const check = () => {
    if (!current || isOver) return;
    if (isCorrectName(answer, current.player)) {
      sounds.cheer();
      advance('solved');
    } else {
      sounds.groan();
      setWrong(true);
      if (isEndless) mistake();
    }
  };

  const replay = () => {
    setScrambles(buildScrambles(Math.random));
    setOutcomes([]);
    setAnswer('');
    setWrong(false);
    setHinted(false);
    lives.reset();
  };

  const skip = () => {
    if (isEndless) mistake();
    advance('skipped');
  };

  return (
    <GameShell
      game="scrambled"
      title="Scrambled"
      note="Unscramble five players."
      steps={[
        'The letters of a footballer’s surname are jumbled.',
        'His club and country are the hint. Type his surname.',
        'Stuck? Skip him. Five players a go. In Endless mode a wrong guess or a skip costs one of your three lives.',
      ]}
    >
      <ModeSwitch
        game="scrambled"
        isEndless={isEndless}
        isLocked={outcomes.length > 0 || lives.left < 3}
        onChange={setEndless}
        endlessNote="Three lives: a wrong guess or a skip costs one."
      />
      {!scrambles || !current ? (
        <GameLoading />
      ) : isOver ? (
        <GameOver
          headline={
            isEndless
              ? `I unscrambled ${solved} players on endless scrambled`
              : `I unscrambled ${solved} of ${SCRAMBLE_ROUNDS} players`
          }
          game="scrambled"
          gameId="scrambled"
          score={solved}
          onReplay={replay}
        />
      ) : (
        <div className="grid gap-3">
          {isEndless ? (
            <p className="flex items-center justify-between text-small font-semibold">
              <Lives left={lives.left} />
              <span className="tabular-nums">Solved: {solved}</span>
            </p>
          ) : (
            <p className="text-small font-semibold text-mute">
              Player {index + 1} of {SCRAMBLE_ROUNDS}
            </p>
          )}
          <p aria-label={`Jumbled letters: ${current.letters.split('').join(' ')}`} className="flex flex-wrap justify-center gap-1.5">
            {[...current.letters].map((letter, at) => (
              <span
                key={at}
                aria-hidden="true"
                className="grid size-11 place-items-center rounded-lg bg-pitch font-display text-heading font-bold text-chalk"
              >
                {letter}
              </span>
            ))}
          </p>
          <p className="text-center text-small text-mute">
            {COUNTRIES[current.player.country].flag} {COUNTRIES[current.player.country].name} · {clubOf(current.player).name} · {current.player.position}
          </p>
          {isHinted ? (
            <p role="status" className="text-center text-small font-semibold">
              Hint: it starts with {surnameOf(current.player).charAt(0).toUpperCase()}
            </p>
          ) : (
            <HintButton
              game="scrambled"
              label="First letter"
              className="justify-self-center"
              onBought={() => setHinted(true)}
            />
          )}
          <form
            className="grid gap-2"
            onSubmit={(event) => {
              event.preventDefault();
              check();
            }}
          >
            <label>
              <span className="sr-only">His surname</span>
              <input
                value={answer}
                onChange={(event) => {
                  setAnswer(event.target.value);
                  setWrong(false);
                }}
                autoComplete="off"
                spellCheck={false}
                placeholder="His surname"
                aria-invalid={isWrong}
                className="min-h-12 w-full rounded-xl border border-line bg-surface px-3 outline-none focus:border-pick aria-[invalid=true]:border-danger"
              />
            </label>
            {isWrong ? <p role="status" className="text-small text-danger">Not him. Try again.</p> : null}
            <GameControls className="grid grid-cols-2 gap-2">
              <Button size="lg" disabled={!answer.trim()}>Check</Button>
              <Button
                type="button"
                size="lg"
                className="bg-surface text-ink ring-1 ring-line hover:bg-ink/5"
                onClick={skip}
              >
                Skip
              </Button>
            </GameControls>
          </form>
        </div>
      )}
    </GameShell>
  );
};
