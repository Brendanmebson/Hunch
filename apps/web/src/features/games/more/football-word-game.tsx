'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/cn';
import { GameOver } from '../game-over';
import { GameControls, GameShell } from '../game-shell';
import { sounds } from '../sound';
import { useFinishGame } from '../use-finish-game';
import { HintButton } from './hint-button';
import { GameLoading } from './loading';
import { parseCount, parseStrings, useDaily } from './use-daily';
import { gradeWord, WORD_LENGTH, WORD_TRIES, wordFor, wordScore, type Letter } from './word-logic';

const CELL: Readonly<Record<Letter | 'empty', string>> = {
  hit: 'border-win bg-win text-white',
  near: 'border-referee bg-referee text-referee-ink',
  miss: 'border-line bg-ink/10 text-mute',
  empty: 'border-line bg-surface',
};

/** The order letters are given away in. */
const HINT_ORDER = [0, 4, 2, 1, 3] as const;

/** A five letter football word a day, six tries. */
export const FootballWordGame = () => {
  const finish = useFinishGame('football-word');
  const [daily, save] = useDaily<string[]>('hunch-football-word', parseStrings, []);
  const [hints, saveHints] = useDaily<number>('hunch-football-word-hints', parseCount, 0);
  const [draft, setDraft] = useState('');
  const answer = daily ? wordFor(daily.date) : '';
  const guesses = daily?.value ?? [];
  const isSolved = guesses.includes(answer);
  const isOver = isSolved || guesses.length >= WORD_TRIES;
  const canSend = draft.length === WORD_LENGTH && !isOver;

  const send = () => {
    if (!daily || !canSend) return;
    const next = [...guesses, draft];
    save(next);
    setDraft('');
    sounds.tap(next.length);
    const solved = draft === answer;
    if (solved) sounds.cheer();
    if (solved || next.length >= WORD_TRIES) finish(wordScore(next.length, solved));
  };

  return (
    <GameShell
      game="football-word"
      title="Football word"
      note="One five letter word a day. Six tries."
      steps={[
        'Type any five letters and press Guess.',
        'Green is the right letter in the right place. Yellow is in the word, but elsewhere.',
        'Solve it on try 1 for 6 points, try 6 for 1.',
      ]}
    >
      {!daily ? (
        <GameLoading />
      ) : (
        <div className="mx-auto grid max-w-sm gap-1.5">
          {Array.from({ length: WORD_TRIES }, (_, row) => {
            const word = guesses[row];
            const grades = word ? gradeWord(word, answer) : null;
            const typing = row === guesses.length && !isOver ? draft : '';
            return (
              <div key={row} className="grid grid-cols-5 gap-1.5" role="group" aria-label={`Try ${row + 1}`}>
                {Array.from({ length: WORD_LENGTH }, (_, column) => (
                  <span
                    key={column}
                    className={cn(
                      'grid aspect-square place-items-center rounded-lg border-2 font-display text-heading font-bold',
                      CELL[grades?.[column] ?? 'empty'],
                    )}
                  >
                    {word?.[column] ?? typing[column] ?? ''}
                  </span>
                ))}
              </div>
            );
          })}
          {!isOver && hints ? (
            <p role="status" className="rounded-xl bg-referee/20 px-3 py-2 text-small font-semibold">
              Hint:{' '}
              {HINT_ORDER.slice(0, hints.value)
                .toSorted((a, b) => a - b)
                .map((at) => `letter ${at + 1} is ${answer[at]}`)
                .join(', ') || 'none yet'}
            </p>
          ) : null}
          {!isOver ? (
            <HintButton
              game="football-word"
              label="Give me a letter"
              className="justify-self-start"
              isDisabled={(hints?.value ?? 0) >= HINT_ORDER.length}
              onBought={() => saveHints((hints?.value ?? 0) + 1)}
            />
          ) : null}
          {isOver ? (
            <div className="mt-2">
              <GameOver
                headline={isSolved ? `I got today’s word in ${guesses.length}` : `Today’s word was ${answer}`}
                game="football word"
                gameId="football-word"
                score={wordScore(guesses.length, isSolved)}
                note="A new word arrives tomorrow."
              />
            </div>
          ) : (
            <GameControls>
              <form
                className="flex gap-2"
                onSubmit={(event) => {
                  event.preventDefault();
                  send();
                }}
              >
                <label className="min-w-0 flex-1">
                  <span className="sr-only">Your guess</span>
                  <input
                    value={draft}
                    onChange={(event) => setDraft(event.target.value.replace(/[^a-z]/gi, '').toUpperCase().slice(0, WORD_LENGTH))}
                    autoComplete="off"
                    autoCapitalize="characters"
                    spellCheck={false}
                    placeholder="Five letters"
                    className="min-h-12 w-full rounded-xl border border-line bg-surface px-3 font-display text-title font-bold tracking-widest uppercase outline-none focus:border-pick"
                  />
                </label>
                <Button size="lg" disabled={!canSend}>
                  Guess
                </Button>
              </form>
            </GameControls>
          )}
        </div>
      )}
    </GameShell>
  );
};
