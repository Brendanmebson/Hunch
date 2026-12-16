'use client';

import type { GameId } from '@hunch/scoring';
import { YOU, type GameRange } from '@hunch/supabase';
import { useState } from 'react';
import { PlayerName } from '@/features/looks/player-name';
import { cn } from '@/lib/cn';
import { useGameBoardQuery, useGroupsQuery } from '@/lib/data/queries';
import { plural } from '@/lib/format';
import { useActiveGroup } from '@/stores/active-group-store';

const GAMES: readonly { readonly id: GameId; readonly label: string }[] = [
  { id: 'keepy-ups', label: 'Keepy-ups' },
  { id: 'penalties', label: 'Penalties' },
  { id: 'saves', label: 'Goalkeeper' },
  { id: 'free-kick', label: 'Free kick' },
  { id: 'dribble', label: 'Dribble run' },
  { id: 'crossbar', label: 'Crossbar' },
  { id: 'mystery-player', label: 'Mystery player' },
  { id: 'football-word', label: 'Football word' },
  { id: 'higher-lower', label: 'Higher or lower' },
  { id: 'career-path', label: 'Career path' },
  { id: 'crest-match', label: 'Crest match' },
  { id: 'whistle', label: 'Whistle' },
  { id: 'offside', label: 'Offside' },
  { id: 'var', label: 'VAR' },
  { id: 'scrambled', label: 'Scrambled' },
  { id: 'quiz', label: 'Daily quiz' },
];

const RANGES: readonly { readonly id: GameRange; readonly label: string }[] = [
  { id: 'week', label: 'This week' },
  { id: 'all', label: 'All time' },
];

const DAY_FORMAT = new Intl.DateTimeFormat('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });

const Chips = <T extends string>({
  label,
  options,
  value,
  onChange,
}: {
  readonly label: string;
  readonly options: readonly { readonly id: T; readonly label: string }[];
  readonly value: T | undefined;
  readonly onChange: (id: T) => void;
}) => (
  <div role="group" aria-label={label} className="flex gap-2 overflow-x-auto pb-1">
    {options.map((option) => (
      <button
        key={option.id}
        type="button"
        aria-pressed={value === option.id}
        onClick={() => onChange(option.id)}
        className={cn(
          'min-h-11 shrink-0 rounded-full border px-4 text-small font-medium',
          value === option.id
            ? 'border-pick bg-pick text-pick-ink'
            : 'border-line bg-surface hover:border-pick',
        )}
      >
        {option.label}
      </button>
    ))}
  </div>
);

/** A group's mini game leaderboard and recent scores. Without a `game`, the player chooses one. */
export const GameBoardPanel = ({ game }: { readonly game?: GameId }) => {
  const activeGroup = useActiveGroup();
  const { data: groups } = useGroupsQuery();
  const [chosenGroup, setChosenGroup] = useState<string>();
  const [chosenGame, setChosenGame] = useState<GameId>('keepy-ups');
  const [range, setRange] = useState<GameRange>('week');
  const [tab, setTab] = useState<'top' | 'recent'>('top');
  const groupId = chosenGroup ?? activeGroup?.id;
  const shownGame = game ?? chosenGame;
  const { data: board, isError } = useGameBoardQuery(groupId, shownGame, range);

  return (
    <section aria-labelledby="game-board-title" className="mt-4">
      <h2 id="game-board-title" className="mb-3 font-display text-heading font-bold">
        Mini game leaderboard
      </h2>
      <div className="grid gap-2">
        <Chips
          label="Group"
          options={(groups ?? []).map((group) => ({ id: group.id, label: group.name }))}
          value={groupId}
          onChange={setChosenGroup}
        />
        {game ? null : <Chips label="Game" options={GAMES} value={chosenGame} onChange={setChosenGame} />}
        <Chips label="Range" options={RANGES} value={range} onChange={setRange} />
      </div>

      {isError ? (
        <p role="alert" className="mt-3 text-small text-danger">
          Couldn’t load the leaderboard.
        </p>
      ) : !board ? (
        <div className="mt-3 h-48 animate-pulse rounded-xl bg-surface" aria-busy="true" />
      ) : board.rows.length === 0 ? (
        <p className="mt-3 text-small text-mute">No scores yet. Be the first.</p>
      ) : (
        <>
          <div
            role="tablist"
            aria-label="Board"
            className="mt-3 grid grid-cols-2 gap-1 rounded-full bg-soft p-1"
          >
            {(['top', 'recent'] as const).map((id) => (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={tab === id}
                onClick={() => setTab(id)}
                className={cn(
                  'min-h-10 rounded-full text-small font-semibold',
                  tab === id ? 'bg-surface shadow-sm' : 'text-mute',
                )}
              >
                {id === 'top' ? 'Leaderboard' : 'Recent scores'}
              </button>
            ))}
          </div>
          {tab === 'top' ? (
            <ol className="mt-3 max-h-80 divide-y divide-line overflow-y-auto rounded-xl border border-line bg-surface">
              {board.rows.map((row) => (
                <li
                  key={row.playerName}
                  className={cn(
                    'flex items-center gap-3 px-4 py-2.5',
                    row.playerName === YOU && 'bg-pick/10 font-bold',
                  )}
                >
                  <span className="w-7 text-right tabular-nums">{row.rank}</span>
                  <span className="min-w-0 flex-1 truncate">
                    <PlayerName name={row.playerName} picture linked />
                  </span>
                  <span className="text-caption text-mute">{plural(row.days, 'day')}</span>
                  <span className="w-10 text-right font-display text-title font-bold tabular-nums">
                    {row.best}
                  </span>
                </li>
              ))}
            </ol>
          ) : (
            <ul className="mt-3 grid max-h-80 gap-1.5 overflow-y-auto">
              {board.history.map((play) => (
                <li
                  key={`${play.date}|${play.playerName}`}
                  className="flex items-center gap-3 rounded-md bg-soft px-3 py-2 text-small"
                >
                  <span className="min-w-0 flex-1 truncate font-semibold">
                    <PlayerName name={play.playerName} picture linked />
                  </span>
                  <span className="text-caption text-mute">
                    {DAY_FORMAT.format(new Date(`${play.date}T00:00:00`))}
                  </span>
                  <span className="w-8 text-right font-bold tabular-nums">{play.score}</span>
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </section>
  );
};
