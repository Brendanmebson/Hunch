'use client';

import { EMPTY_SEASON_PICKS, TOP_FOUR_SIZE } from '@hunch/supabase';
import type { SeasonLeague, SeasonPicks } from '@hunch/types';
import { useId, useState } from 'react';
import { toast } from 'sonner';
import { PageHeader } from '@/components/page-header';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectItemText,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { cn } from '@/lib/cn';
import { useSaveSeasonPicksMutation, useSeasonLeaguesQuery, useSeasonPicksQuery } from '@/lib/data/queries';
import { SEASON_PROBLEM_MESSAGES } from './season-copy';
import { ClubChips } from './club-chips';

const NO_PICK = 'none';
const closesFormat = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'long',
  timeZone: 'Africa/Lagos',
});

const sameClubs = (a: readonly string[], b: readonly string[]) =>
  a.length === b.length && [...a].sort().join('|') === [...b].sort().join('|');

/** Same picks, ignoring the order clubs were tapped in. */
const sameSeasonPicks = (a: SeasonPicks, b: SeasonPicks) =>
  a.winner === b.winner &&
  a.goldenBootClub === b.goldenBootClub &&
  sameClubs(a.topFour, b.topFour) &&
  sameClubs(a.relegated, b.relegated);

const toggleIn = (list: readonly string[], club: string): string[] =>
  list.includes(club) ? list.filter((item) => item !== club) : [...list, club];

type ClubSelectProps = {
  readonly label: string;
  readonly clubs: readonly string[];
  readonly value: string | null;
  readonly disabled: boolean;
  readonly onChange: (club: string | null) => void;
};

const ClubSelect = ({ label, clubs, value, disabled, onChange }: ClubSelectProps) => {
  const labelId = useId();
  return (
    <div>
      <p id={labelId} className="mb-2 text-small font-semibold">
        {label}
      </p>
      <Select
        value={value ?? NO_PICK}
        onValueChange={(next) => onChange(next === NO_PICK ? null : next)}
        disabled={disabled}
      >
        <SelectTrigger aria-labelledby={labelId} className="w-full rounded-lg">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value={NO_PICK}>
            <SelectItemText>No pick yet</SelectItemText>
          </SelectItem>
          {clubs.map((club) => (
            <SelectItem key={club} value={club}>
              <SelectItemText>{club}</SelectItemText>
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
};

type LeaguePicksProps = { readonly league: SeasonLeague; readonly saved: SeasonPicks };

const LeaguePicks = ({ league, saved }: LeaguePicksProps) => {
  const save = useSaveSeasonPicksMutation();
  const headingId = useId();
  const [draft, setDraft] = useState<SeasonPicks>(saved);
  const [message, setMessage] = useState<string | null>(null);
  // The season deadline is a real date, so it's checked against the real clock (the seed's matchday clock is for kick-offs).
  const isClosed = Date.now() >= Date.parse(league.closesAt);
  const isChanged = !sameSeasonPicks(draft, saved);

  const update = (change: Partial<SeasonPicks>) => {
    setMessage(null);
    setDraft((current) => ({ ...current, ...change }));
  };

  const submit = () =>
    save.mutate(
      { league: league.league, picks: draft },
      {
        onSuccess: (result) => {
          if (result.status === 'saved') {
            setMessage(null);
            toast.success(`${league.league} season picks saved`);
          } else {
            setMessage(
              result.status === 'closed'
                ? 'Season picks have closed for this league.'
                : SEASON_PROBLEM_MESSAGES[result.problem],
            );
          }
        },
        onError: () => setMessage('Couldn’t save. Check your connection and try again.'),
      },
    );

  return (
    <section aria-labelledby={headingId} className="rounded-xl border border-line bg-surface p-4 sm:p-5">
      <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
        <h2 id={headingId} className="font-display text-heading font-bold">
          {league.league}
        </h2>
        <p className="text-caption text-mute">
          {isClosed ? 'Closed' : `Picks close ${closesFormat.format(new Date(league.closesAt))}`}
        </p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <ClubSelect
          label="Winner"
          clubs={league.clubs.filter((club) => !draft.relegated.includes(club))}
          value={draft.winner}
          disabled={isClosed}
          onChange={(winner) => update({ winner })}
        />
        <ClubSelect
          label="Golden Boot club"
          clubs={league.clubs}
          value={draft.goldenBootClub}
          disabled={isClosed}
          onChange={(goldenBootClub) => update({ goldenBootClub })}
        />
      </div>
      <p className="mt-1.5 text-caption text-mute">
        Golden Boot club: the club whose player finishes top scorer.
      </p>
      <div className="mt-5 grid gap-5">
        <ClubChips
          label="Top four"
          clubs={league.clubs}
          selected={draft.topFour}
          limit={TOP_FOUR_SIZE}
          unavailable={draft.relegated}
          disabled={isClosed}
          onToggle={(club) => update({ topFour: toggleIn(draft.topFour, club) })}
        />
        <ClubChips
          label="Relegated"
          clubs={league.clubs}
          selected={draft.relegated}
          limit={league.relegationPlaces}
          unavailable={[...draft.topFour, ...(draft.winner ? [draft.winner] : [])]}
          disabled={isClosed}
          onToggle={(club) => update({ relegated: toggleIn(draft.relegated, club) })}
        />
      </div>
      <div className="mt-5 flex flex-wrap items-center gap-3">
        <Button onClick={submit} disabled={isClosed || !isChanged || save.isPending}>
          {save.isPending ? 'Saving…' : isChanged ? 'Save season picks' : 'Saved'}
        </Button>
        {isChanged ? (
          <Button variant="ghost" onClick={() => setDraft(saved)} disabled={save.isPending}>
            Undo changes
          </Button>
        ) : null}
        <p role="status" className={cn('text-small font-semibold', message ? 'text-danger' : '')}>
          {message}
        </p>
      </div>
    </section>
  );
};

export const SeasonScreen = () => {
  const { data: leagues } = useSeasonLeaguesQuery();
  const { data: picks } = useSeasonPicksQuery();
  const [leagueName, setLeagueName] = useState<string | null>(null);
  const league = leagues?.find((candidate) => candidate.league === leagueName) ?? leagues?.[0];

  return (
    <section className="mx-auto max-w-[1180px] px-4 pt-8 pb-24 sm:px-6">
      <PageHeader title="Season picks">
        Call the season in each league: who wins it, whose striker takes the Golden Boot, who makes the top
        four and who goes down. Change your mind until the window closes.
      </PageHeader>
      <div
        role="group"
        aria-label="League"
        className="-mx-4 mb-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0"
      >
        {(leagues ?? []).map((candidate) => {
          const isOn = candidate.league === league?.league;
          const hasPicks = Boolean(picks?.[candidate.league]);
          return (
            <button
              key={candidate.league}
              type="button"
              aria-pressed={isOn}
              onClick={() => setLeagueName(candidate.league)}
              className={cn(
                'inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-full border px-4 text-small font-medium transition-colors',
                isOn ? 'border-pick bg-pick text-pick-ink' : 'border-line bg-surface hover:border-pick',
              )}
            >
              {candidate.league}
              {hasPicks ? (
                <>
                  <span aria-hidden="true" className="size-1.5 rounded-full bg-referee" />
                  <span className="sr-only">, picked</span>
                </>
              ) : null}
            </button>
          );
        })}
      </div>
      {league && picks ? (
        <LeaguePicks key={league.league} league={league} saved={picks[league.league] ?? EMPTY_SEASON_PICKS} />
      ) : (
        <div className="h-96 animate-pulse rounded-xl bg-surface" aria-busy="true" />
      )}
      <p className="mt-6 text-caption text-mute">
        Sample club lists for 2025/26. The live version takes each league’s clubs from the standings feed.
      </p>
    </section>
  );
};
