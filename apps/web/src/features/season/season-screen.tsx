'use client';

import {
  currentSeasonPicks,
  EMPTY_SEASON_PICKS,
  PAST_HONOURS,
  PAST_SEASON,
  SEASON_AWARDS,
  TOP_FOUR_SIZE,
  type SeasonAward,
} from '@hunch/supabase';
import { maxSeasonPoints, SEASON_POINTS } from '@hunch/scoring';
import type { SeasonLeague, SeasonPicks } from '@hunch/types';
import { useId, useState } from 'react';
import { toast } from 'sonner';
import { PageHeader } from '@/components/page-header';
import { SeasonPredictions } from '@/features/home/season-predictions';
import { useActiveGroup } from '@/stores/active-group-store';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/cn';
import {
  useBallonDorPickQuery,
  useSaveSeasonPicksMutation,
  useSeasonLeaguesQuery,
  useSeasonPicksQuery,
} from '@/lib/data/queries';
import { SEASON_PROBLEM_MESSAGES } from './season-copy';
import { BallonDorPicks } from './ballon-dor-picks';
import { ClubLogos } from './club-logos';
import { PastChampion, PastWinners } from './past-winner';
import { PlayerPicker } from './player-picker';
import { closesLabel, seasonStatus } from './season-status';

/** The league tab that isn't a league. */
const BALLON_DOR = 'Ballon d’Or';

const AWARDS: Readonly<Record<SeasonAward, { readonly label: string; readonly hint: string }>> = {
  goldenBoot: { label: 'Golden Boot', hint: 'Scores the most league goals.' },
  topAssist: { label: 'Top assists', hint: 'Sets up the most league goals.' },
  goldenGlove: { label: 'Golden Glove', hint: 'The keeper with the most clean sheets.' },
};

const sameClubs = (a: readonly string[], b: readonly string[]) =>
  a.length === b.length && [...a].sort().join('|') === [...b].sort().join('|');

/** Same picks, ignoring the order clubs were tapped in. */
const sameSeasonPicks = (a: SeasonPicks, b: SeasonPicks) =>
  a.winner === b.winner &&
  SEASON_AWARDS.every((award) => a[award] === b[award]) &&
  sameClubs(a.topFour, b.topFour) &&
  sameClubs(a.relegated, b.relegated);

const toggleIn = (list: readonly string[], club: string): string[] =>
  list.includes(club) ? list.filter((item) => item !== club) : [...list, club];

type LeaguePicksProps = { readonly league: SeasonLeague; readonly saved: SeasonPicks };

const LeaguePicks = ({ league, saved }: LeaguePicksProps) => {
  const save = useSaveSeasonPicksMutation();
  const headingId = useId();
  const [draft, setDraft] = useState<SeasonPicks>(saved);
  const [message, setMessage] = useState<string | null>(null);
  // The season deadline is a real date, so it's checked against the real clock (the seed's matchday clock is for kick-offs).
  const isClosed = Date.now() >= Date.parse(league.closesAt);
  const isChanged = !sameSeasonPicks(draft, saved);
  const past = PAST_HONOURS[league.league];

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
            toast.success(`${league.league} predictions saved`);
          } else {
            setMessage(
              result.status === 'closed'
                ? 'Predictions have closed for this league.'
                : SEASON_PROBLEM_MESSAGES[result.problem],
            );
          }
        },
        onError: () => setMessage('Couldn’t save. Check your connection and try again.'),
      },
    );

  return (
    <section
      aria-labelledby={headingId}
      className={cn('rounded-xl border border-line bg-surface p-4 sm:p-5', isClosed && 'grayscale')}
    >
      <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
        <h2 id={headingId} className="font-display text-heading font-bold">
          {league.league}
        </h2>
        <p className="text-caption text-mute">
          {isClosed ? 'Predictions are in' : `Closes ${closesLabel(league.closesAt)}`}
        </p>
      </div>
      <div className="grid gap-5">
        <ClubLogos
          label={`Winner · ${SEASON_POINTS.winner} pts`}
          note={past ? <PastChampion label={`${PAST_SEASON} champions`} club={past.champion} /> : null}
          clubs={league.clubs}
          selected={draft.winner ? [draft.winner] : []}
          limit={1}
          unavailable={draft.relegated}
          disabled={isClosed}
          onToggle={(club) => update({ winner: draft.winner === club ? null : club })}
        />
        {SEASON_AWARDS.map((award) => (
          <PlayerPicker
            key={award}
            label={`${AWARDS[award].label} · ${SEASON_POINTS.award} pts`}
            hint={AWARDS[award].hint}
            past={past ? <PastWinners label={`${PAST_SEASON} winner`} winners={past[award]} /> : null}
            players={league.contenders[award]}
            value={draft[award]}
            disabled={isClosed}
            layout="row"
            onChange={(player) => update({ [award]: player })}
          />
        ))}
        <ClubLogos
          label={`Top four · ${SEASON_POINTS.topFourClub} pts each`}
          clubs={league.clubs}
          selected={draft.topFour}
          limit={TOP_FOUR_SIZE}
          unavailable={draft.relegated}
          disabled={isClosed}
          onToggle={(club) => update({ topFour: toggleIn(draft.topFour, club) })}
        />
        <ClubLogos
          label={`Relegated · ${SEASON_POINTS.relegatedClub} pts each`}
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
          {save.isPending ? 'Saving…' : isChanged ? 'Save predictions' : 'Saved'}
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
  const { data: ballonDorPick } = useBallonDorPickQuery();
  const [leagueName, setLeagueName] = useState<string | null>(null);
  const group = useActiveGroup();
  const isClosed = leagues ? seasonStatus(leagues, Date.now()).isClosed : false;
  const isBallonDor = leagueName === BALLON_DOR;
  const league = leagues?.find((candidate) => candidate.league === leagueName) ?? leagues?.[0];
  const tabs = [...(leagues ?? []).map((candidate) => candidate.league), BALLON_DOR];

  return (
    <section className="mx-auto max-w-[1320px] px-4 pt-8 pb-24 sm:px-6">
      <PageHeader title="Season predictions">
        Call the season in each league: who wins it, who takes the Golden Boot, the assists and the Golden
        Glove, who makes the top four and who goes down. Then pick the Ballon d’Or. Change your mind until the
        window closes.
        {leagues
          ? ` Right calls are worth up to ${maxSeasonPoints(leagues).toLocaleString('en-GB')} points in your table, added when the season ends. A miss costs nothing.`
          : ''}
      </PageHeader>
      {isClosed && group ? <SeasonPredictions groupId={group.id} isOnSeasonPage /> : null}
      <div
        role="group"
        aria-label="League"
        className="-mx-4 mb-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0"
      >
        {tabs.map((tab) => {
          const isOn = tab === (isBallonDor ? BALLON_DOR : league?.league);
          return (
            <button
              key={tab}
              type="button"
              aria-pressed={isOn}
              onClick={() => setLeagueName(tab)}
              className={cn(
                'inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-full border px-4 text-small font-medium transition-colors',
                isOn ? 'border-pick bg-pick text-pick-ink' : 'border-line bg-surface hover:border-pick',
              )}
            >
              {tab}
              {picks?.[tab] || (tab === BALLON_DOR && ballonDorPick) ? (
                <>
                  <span aria-hidden="true" className="size-1.5 rounded-full bg-referee" />
                  <span className="sr-only">, picked</span>
                </>
              ) : null}
            </button>
          );
        })}
      </div>
      {isBallonDor ? (
        <BallonDorPicks />
      ) : league && picks ? (
        <LeaguePicks
          key={league.league}
          league={league}
          saved={currentSeasonPicks(league, picks[league.league] ?? EMPTY_SEASON_PICKS)}
        />
      ) : (
        <div className="h-96 animate-pulse rounded-xl bg-surface" aria-busy="true" />
      )}
      <p className="mt-6 text-caption text-mute">
        2026/27 clubs and contenders as they stood in December 2026.
      </p>
    </section>
  );
};
