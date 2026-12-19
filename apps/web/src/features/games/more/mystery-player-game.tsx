'use client';

import { Lightbulb, Search } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { LeagueLogo } from '@/components/crest';
import { leagueLogoFor } from '@/lib/football-logos';
import { cn } from '@/lib/cn';
import { GameOver } from '../game-over';
import { GameShell } from '../game-shell';
import { sounds } from '../sound';
import { useFinishGame } from '../use-finish-game';
import { ClubCrest } from './club-crest';
import { HintButton } from './hint-button';
import { GameLoading } from './loading';
import {
  compareGuess,
  leagueCode,
  MAX_GUESSES,
  mysteryPlayerFor,
  mysteryScore,
  type GuessResult,
  type Match,
} from './mystery-logic';
import { PlayerFace } from './player-face';
import { ageOf, CLUBS, COUNTRIES, leagueOf, PLAYERS, type Footballer } from './players';
import { normalise } from './scramble-logic';
import { parseCount, parseStrings, useDaily } from './use-daily';

const TILE: Readonly<Record<Match, string>> = {
  exact: 'border-[#5fc15f] bg-[#2c472c] text-[#6fcf6f]',
  close: 'border-referee bg-referee/20 text-referee-deep',
  miss: 'border-line bg-surface text-ink',
};

const Tile = ({
  match,
  label,
  arrow,
  children,
}: {
  readonly match: Match;
  readonly label?: string;
  readonly arrow?: 'up' | 'down' | null;
  readonly children?: ReactNode;
}) => (
  <span
    className={cn(
      'grid h-14 place-items-center rounded-xl border-[3px] px-0.5 text-center text-body leading-tight font-bold sm:h-[4.5rem] sm:text-title',
      TILE[match],
    )}
  >
    <span>
      {children ?? label}
      {arrow ? <span aria-label={arrow === 'up' ? 'higher' : 'lower'}>{arrow === 'up' ? '↑' : '↓'}</span> : null}
    </span>
  </span>
);

const LeagueTile = ({ match, player }: { readonly match: Match; readonly player: Footballer }) => {
  const logo = leagueLogoFor(leagueOf(player));
  return logo ? (
    <Tile match={match}>
      <LeagueLogo src={logo} className="size-9 sm:size-11" />
      <span className="sr-only">{leagueOf(player)}</span>
    </Tile>
  ) : (
    <Tile match={match} label={leagueCode(player)} />
  );
};

const HEADINGS = ['Nat.', 'League', 'Club', 'Pos.', 'Age', 'No.'] as const;

const Headings = () => (
  <div aria-hidden="true" className="grid grid-cols-6 gap-1.5 text-center text-caption font-semibold text-mute">
    {HEADINGS.map((heading) => (
      <span key={heading}>{heading}</span>
    ))}
  </div>
);

const Row = ({
  result,
  number,
  isBig,
}: {
  readonly result: GuessResult;
  readonly number?: number;
  readonly isBig?: boolean;
}) => (
  <li className="grid gap-1.5">
    <p className="flex items-center gap-2.5">
      <PlayerFace player={result.player} className={isBig ? 'size-16 text-title' : 'size-9 text-caption'} />
      <span className={cn('min-w-0 flex-1 font-semibold', isBig && 'font-display text-heading')}>{result.player.name}</span>
      {number === undefined ? null : <span className="text-caption text-mute">Guess #{number}</span>}
    </p>
    <div className="grid grid-cols-6 gap-1.5">
      <Tile match={result.country}>
        <span aria-hidden="true" className="grid size-9 place-items-center overflow-hidden rounded-full text-[2.6rem] leading-none sm:size-11 sm:text-[3.2rem]">
          {COUNTRIES[result.player.country].flag}
        </span>
        <span className="sr-only">{COUNTRIES[result.player.country].name}</span>
      </Tile>
      <LeagueTile match={result.league} player={result.player} />
      <Tile match={result.club}>
        <ClubCrest club={CLUBS[result.player.club].name} className="size-9 text-caption sm:size-11" />
        <span className="sr-only">{CLUBS[result.player.club].name}</span>
      </Tile>
      <Tile match={result.position} label={result.player.position} />
      <Tile match={result.age.match} label={`${result.age.value}`} arrow={result.age.arrow} />
      <Tile match={result.number.match} label={`${result.number.value}`} arrow={result.number.arrow} />
    </div>
  </li>
);

const Picker = ({ taken, onPick }: { readonly taken: readonly string[]; readonly onPick: (player: Footballer) => void }) => {
  const [query, setQuery] = useState('');
  const needle = normalise(query);
  const matches =
    needle.length < 2
      ? []
      : PLAYERS.filter((player) => !taken.includes(player.name) && normalise(player.name).includes(needle)).slice(0, 6);
  return (
    <div className="relative">
      <label className="flex min-h-12 items-center gap-2 rounded-xl border border-line bg-surface px-3 focus-within:border-pick">
        <Search aria-hidden="true" className="size-4 text-mute" />
        <span className="sr-only">Player name</span>
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Type a player…"
          autoComplete="off"
          className="min-w-0 flex-1 bg-transparent py-3 outline-none"
        />
      </label>
      {matches.length ? (
        <ul className="absolute inset-x-0 top-full z-20 mt-1 overflow-hidden rounded-xl border border-line bg-surface shadow-xl">
          {matches.map((player) => (
            <li key={player.name}>
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  onPick(player);
                }}
                className="flex min-h-11 w-full items-center gap-2.5 px-3 py-1 text-left hover:bg-pick/10"
              >
                <PlayerFace player={player} className="size-9 text-caption sm:size-11" />
                <span className="min-w-0 flex-1 font-medium">{player.name}</span>
                <ClubCrest club={CLUBS[player.club].name} className="size-7 text-micro" />
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
};

/** What a hint tells, in the order bought. */
const hintLines = (answer: Footballer, year: number): string[] => [
  `Nationality: ${COUNTRIES[answer.country].flag} ${COUNTRIES[answer.country].name}`,
  `League: ${leagueOf(answer)}`,
  `Position: ${answer.position}`,
  `Club: ${CLUBS[answer.club].name}`,
  `Age: ${ageOf(answer, year)}`,
  `Shirt number: ${answer.number}`,
];

/** Six clues per guess, eight guesses, one player a day. */
export const MysteryPlayerGame = () => {
  const finish = useFinishGame('mystery-player');
  const [daily, save] = useDaily<string[]>('hunch-mystery-player', parseStrings, []);
  const [hints, saveHints] = useDaily<number>('hunch-mystery-hints', parseCount, 0);

  const answer = daily ? mysteryPlayerFor(daily.date) : null;
  const year = daily ? Number(daily.date.slice(0, 4)) : 0;
  const results = daily && answer ? daily.value.flatMap((name) => PLAYERS.filter((p) => p.name === name)).map((p) => compareGuess(p, answer, year)) : [];
  const isSolved = results.some((result) => result.isCorrect);
  const isOver = isSolved || results.length >= MAX_GUESSES;

  const guess = (player: Footballer) => {
    if (!daily || !answer || isOver) return;
    const names = [...daily.value, player.name];
    save(names);
    const correct = player.name === answer.name;
    sounds.tap(names.length);
    if (correct) sounds.cheer();
    if (correct || names.length >= MAX_GUESSES) finish(mysteryScore(names.length, correct));
  };

  return (
    <GameShell
      game="mystery-player"
      title="Mystery player"
      note="One player a day. Eight guesses."
      steps={[
        'Type a player and pick him from the list.',
        'Green means the clue matches the mystery player. Yellow on age or number means within two.',
        'An arrow points towards the right age or number.',
        'Find him on guess 1 for 8 points, guess 8 for 1.',
      ]}
    >
      {!daily || !answer ? (
        <GameLoading />
      ) : (
        <div className="grid gap-3">
          {isOver ? (
            <div>
              <p className="mb-1.5 text-small font-semibold text-mute">
                {isSolved ? 'You found him' : 'The mystery player was'}
              </p>
              <ul>
                <Row result={compareGuess(answer, answer, year)} isBig />
              </ul>
            </div>
          ) : (
            <>
              <Picker taken={daily.value} onPick={guess} />
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-small text-mute">
                  {MAX_GUESSES - results.length} {MAX_GUESSES - results.length === 1 ? 'guess' : 'guesses'} left
                </p>
                <HintButton
                  game="mystery-player"
                  label="Reveal a clue"
                  isDisabled={(hints?.value ?? 0) >= hintLines(answer, year).length}
                  onBought={() => saveHints((hints?.value ?? 0) + 1)}
                />
              </div>
              {hints?.value ? (
                <ul aria-label="Hints" className="grid gap-1 rounded-xl bg-referee/20 px-3 py-2 text-small font-semibold">
                  {hintLines(answer, year)
                    .slice(0, hints.value)
                    .map((line) => (
                      <li key={line} className="flex items-center gap-2">
                        <Lightbulb aria-hidden="true" className="size-4 shrink-0" />
                        {line}
                      </li>
                    ))}
                </ul>
              ) : null}
            </>
          )}
          {isOver ? (
            <GameOver
              headline={
                isSolved
                  ? `I found today’s mystery player in ${results.length}`
                  : 'I missed today’s mystery player'
              }
              game="mystery player"
              gameId="mystery-player"
              score={mysteryScore(results.length, isSolved)}
              note="A new mystery player arrives tomorrow."
            />
          ) : null}
          {results.length ? <Headings /> : null}
          <ul className="grid gap-3">
            {results
              .map((result, index) => ({ result, number: index + 1 }))
              .toReversed()
              .map(({ result, number }) => (
                <Row key={result.player.name} result={result} number={number} />
              ))}
          </ul>
        </div>
      )}
    </GameShell>
  );
};
