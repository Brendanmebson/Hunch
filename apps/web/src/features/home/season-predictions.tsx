'use client';

import {
  BALLON_DOR_CONTENDERS,
  currentSeasonPicks,
  EMPTY_SEASON_PICKS,
  SEASON_AWARDS,
  SEASON_CLOSES_AT,
  type SeasonAward,
} from '@hunch/supabase';
import type { GroupSeasonCall, SeasonLeague, SeasonPicks, SeasonPlayer } from '@hunch/types';
import { ChevronRight, Lock, X } from 'lucide-react';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { toast } from 'sonner';
import { maxSeasonPoints } from '@hunch/scoring';
import { Crest, LeagueLogo } from '@/components/crest';
import { PlayerPhoto } from '@/components/player-photo';
import { useSeasonPromptStore } from '@/features/season/season-prompt-store';
import { closesLabel, seasonStatus } from '@/features/season/season-status';
import { cn } from '@/lib/cn';
import {
  useBallonDorPickQuery,
  useGroupBallonDorCallQuery,
  useGroupSeasonCallsQuery,
  useSeasonLeaguesQuery,
  useSeasonPicksQuery,
} from '@/lib/data/queries';
import { leagueLogoFor } from '@/lib/football-logos';
import { plural } from '@/lib/format';

/** For the badge of a club with no crest file. */
const BADGE_COLOUR = '#0d5c3a';

const Club = ({ name, className }: { readonly name: string; readonly className: string }) => (
  <Crest teamName={name} colour={BADGE_COLOUR} className={className} />
);

const AWARD_LABELS: Readonly<Record<SeasonAward, string>> = {
  goldenBoot: 'Golden Boot',
  topAssist: 'Top assists',
  goldenGlove: 'Golden Glove',
};

type Shown = {
  readonly winnerLabel: string;
  readonly winner: string | null;
  readonly share: number | null;
  readonly awards: Readonly<Record<SeasonAward, string | null>>;
  readonly topFour: readonly string[];
  readonly emptyText: string;
};

const yourCall = (picks: SeasonPicks): Shown => ({
  winnerLabel: 'Your pick to win',
  winner: picks.winner,
  share: null,
  awards: picks,
  topFour: picks.topFour,
  emptyText: 'Not picked',
});

const groupCall = (call: GroupSeasonCall | undefined): Shown => ({
  winnerLabel: 'Group pick to win',
  winner: call?.winner ?? null,
  share: call?.winner ? call.winnerShare : null,
  awards: {
    goldenBoot: call?.goldenBoot ?? null,
    topAssist: call?.topAssist ?? null,
    goldenGlove: call?.goldenGlove ?? null,
  },
  topFour: call?.topFour ?? [],
  emptyText: 'No predictions',
});

const Row = ({ label, children }: { readonly label: string; readonly children: ReactNode }) => (
  <span className="flex min-h-14 items-center justify-between gap-3 rounded-lg bg-surface px-3 py-2">
    <span className="shrink-0 text-mute">{label}</span>
    <span className="flex min-w-0 items-center gap-2.5 font-semibold">{children}</span>
  </span>
);

/** A picked footballer: their name beside their face. */
const Player = ({ name, players }: { readonly name: string; readonly players: readonly SeasonPlayer[] }) => {
  const player = players.find((candidate) => candidate.name === name);
  return (
    <>
      <span className="text-right leading-tight">{name}</span>
      {player ? <PlayerPhoto name={player.name} club={player.club} className="size-10" /> : null}
    </>
  );
};

const CARD =
  'flex h-full flex-col rounded-xl border border-line bg-canvas p-3 transition-colors hover:border-ink/25';

const LeagueCard = ({
  league,
  shown,
  isClosed,
}: {
  readonly league: SeasonLeague;
  readonly shown: Shown;
  readonly isClosed: boolean;
}) => {
  const logo = leagueLogoFor(league.league);
  return (
    <Link href="/season" className={cn(CARD, isClosed && 'grayscale')}>
      <span className="flex items-center gap-2.5">
        {logo ? <LeagueLogo src={logo} className="size-9" /> : null}
        <span className="font-display text-title font-bold">{league.league}</span>
      </span>
      <span className="mt-3 flex items-center gap-3 rounded-lg bg-surface p-3">
        <span className="min-w-0 flex-1 text-small font-semibold">
          {shown.winnerLabel}
          {shown.winner ? (
            <span className="sr-only">: {shown.winner}</span>
          ) : (
            <span className="block font-normal text-mute">{shown.emptyText}</span>
          )}
        </span>
        {shown.share === null ? null : (
          <span className="font-hero text-heading font-extrabold italic tabular-nums">{shown.share}%</span>
        )}
        {shown.winner ? (
          <span title={shown.winner}>
            <Club name={shown.winner} className="size-12 text-small" />
          </span>
        ) : (
          <span
            aria-hidden="true"
            className="size-12 shrink-0 rounded-full border-2 border-dashed border-line"
          />
        )}
      </span>
      <span className="mt-2 grid gap-2 text-small">
        {SEASON_AWARDS.map((award) => {
          const name = shown.awards[award];
          return (
            <Row key={award} label={AWARD_LABELS[award]}>
              {name ? (
                <Player name={name} players={league.contenders[award]} />
              ) : (
                <span className="text-mute">{shown.emptyText}</span>
              )}
            </Row>
          );
        })}
        <Row label="Top four">
          {shown.topFour.length ? (
            <span className="flex -space-x-1.5">
              {shown.topFour.map((club) => (
                <span key={club} title={club} className="rounded-full ring-2 ring-surface">
                  <Club name={club} className="size-7 text-[0.55rem]" />
                </span>
              ))}
              <span className="sr-only">{shown.topFour.join(', ')}</span>
            </span>
          ) : (
            <span className="text-mute">{shown.emptyText}</span>
          )}
        </Row>
      </span>
    </Link>
  );
};

const BallonDorCard = ({
  name,
  label,
  share,
  emptyText,
  isClosed,
}: {
  readonly name: string | null;
  readonly label: string;
  readonly share: number | null;
  readonly emptyText: string;
  readonly isClosed: boolean;
}) => {
  const player = BALLON_DOR_CONTENDERS.find((candidate) => candidate.name === name);
  return (
    <Link href="/season" className={cn(CARD, 'items-center text-center', isClosed && 'grayscale')}>
      <span className="self-start font-display text-title font-bold">Ballon d’Or</span>
      <span className="my-auto flex flex-col items-center gap-3 py-4">
        {player ? (
          <PlayerPhoto name={player.name} club={player.club} className="size-32" />
        ) : (
          <span aria-hidden="true" className="size-32 rounded-full border-2 border-dashed border-line" />
        )}
        <span>
          <span className="block text-caption text-mute">{label}</span>
          <span className="block font-semibold">{player?.name ?? emptyText}</span>
        </span>
        {share === null ? null : (
          <span className="font-hero text-heading font-extrabold italic tabular-nums">{share}%</span>
        )}
      </span>
    </Link>
  );
};

const Heading = ({ children }: { readonly children: ReactNode }) => (
  <div className="mb-3 flex flex-wrap items-center gap-x-3 gap-y-1 pr-12">
    <h2 id="season-predictions" className="font-display text-heading font-bold">
      Season predictions
    </h2>
    {children}
  </div>
);

const hasPrediction = (picks: SeasonPicks): boolean =>
  Boolean(
    picks.winner ||
    picks.topFour.length ||
    picks.relegated.length ||
    SEASON_AWARDS.some((award) => picks[award]),
  );

/** Where the season stands for this player: still open, how much of it they've called, and what it's worth. */
export const useSeasonPrompt = () => {
  const { data: leagues } = useSeasonLeaguesQuery();
  const { data: picks } = useSeasonPicksQuery();
  const { data: ballonDorPick } = useBallonDorPickQuery();
  const dismissedFor = useSeasonPromptStore((state) => state.dismissedFor);
  if (!leagues || !picks || ballonDorPick === undefined) return null;
  // The deadline is a real date, so it's read off the real clock.
  const status = seasonStatus(leagues, Date.now());
  const predicted = leagues.filter((league) =>
    hasPrediction(currentSeasonPicks(league, picks[league.league] ?? EMPTY_SEASON_PICKS)),
  ).length;
  const isFilled = predicted === leagues.length && Boolean(ballonDorPick);
  return {
    status,
    predicted,
    leagueCount: leagues.length,
    maxPoints: maxSeasonPoints(leagues),
    /** The big section leads Home until it's filled in, put off, or closed. */
    isUpFront: !status.isClosed && !isFilled && dismissedFor !== SEASON_CLOSES_AT,
  };
};

const LaterButton = () => {
  const dismiss = useSeasonPromptStore((state) => state.dismiss);
  return (
    <button
      type="button"
      aria-label="Do season predictions later"
      onClick={() => {
        dismiss(SEASON_CLOSES_AT);
        toast(
          'When you’re ready to make your season predictions, scroll down on Home. You’ll find it there.',
          {
            duration: 7000,
          },
        );
      }}
      className="absolute top-2 right-2 grid size-11 place-items-center rounded-full text-mute hover:bg-soft hover:text-ink"
    >
      <X aria-hidden="true" className="size-5" />
    </button>
  );
};

/**
 * The whole season, called league by league. While it's open each card shows your own picks; once it
 * closes the cards grey out and show what the group predicted.
 */
export const SeasonPredictions = ({
  groupId,
  isOnSeasonPage = false,
}: {
  readonly groupId: string;
  /** On the predictions page itself there is nowhere to link to and nothing to put off. */
  readonly isOnSeasonPage?: boolean;
}) => {
  const { data: leagues } = useSeasonLeaguesQuery();
  const { data: picks } = useSeasonPicksQuery();
  const { data: calls } = useGroupSeasonCallsQuery(groupId);
  const { data: ballonDorPick } = useBallonDorPickQuery();
  const { data: ballonDorCall } = useGroupBallonDorCallQuery(groupId);
  if (!leagues || !picks) return <div className="mb-6 h-72 animate-pulse rounded-xl bg-surface" />;
  // The deadline is a real date, so it's read off the real clock.
  const status = seasonStatus(leagues, Date.now());
  const yours = (league: SeasonLeague) =>
    currentSeasonPicks(league, picks[league.league] ?? EMPTY_SEASON_PICKS);
  const predicted = leagues.filter((league) => hasPrediction(yours(league))).length;
  const shownFor = (league: SeasonLeague): Shown =>
    status.isClosed
      ? groupCall(calls?.find((call) => call.league === league.league))
      : yourCall(yours(league));

  return (
    <section
      aria-labelledby="season-predictions"
      className={cn(
        'relative mb-6 rounded-xl border border-line p-4',
        status.isClosed ? 'bg-soft' : 'bg-surface',
      )}
    >
      {isOnSeasonPage || status.isClosed ? null : <LaterButton />}
      <Heading>
        {status.isClosed ? (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-ink px-3 py-1 text-caption font-bold text-canvas">
            <Lock aria-hidden="true" className="size-3.5" />
            Predictions are in
          </span>
        ) : (
          <span className="rounded-full bg-referee px-3 py-1 text-caption font-bold text-referee-ink">
            {plural(status.daysLeft, 'day')} left
          </span>
        )}
        {isOnSeasonPage ? null : (
          <Link
            href="/season"
            className="inline-flex min-h-11 items-center gap-1 text-small font-semibold hover:underline max-sm:basis-full sm:ml-auto"
          >
            {status.isClosed
              ? 'See yours'
              : predicted || ballonDorPick
                ? 'Edit predictions'
                : 'Make predictions'}
            <ChevronRight aria-hidden="true" className="size-4" />
          </Link>
        )}
      </Heading>
      <p className="mb-3 text-small text-mute">
        {status.isClosed
          ? 'What the group called for the season. Settled in May.'
          : `Right calls are worth up to ${maxSeasonPoints(leagues).toLocaleString('en-GB')} points in your table, added when the season ends. Closes ${closesLabel(status.closesAt)}. You’ve predicted ${predicted} of ${plural(leagues.length, 'league')}.`}
      </p>
      <ul className="-mx-4 flex snap-x scroll-px-4 gap-3 overflow-x-auto px-4 pb-1">
        {leagues.map((league) => (
          <li key={league.league} className="w-[18rem] shrink-0 snap-start lg:w-[19rem]">
            <LeagueCard league={league} shown={shownFor(league)} isClosed={status.isClosed} />
          </li>
        ))}
        <li className="w-[18rem] shrink-0 snap-start lg:w-[19rem]">
          <BallonDorCard
            name={status.isClosed ? (ballonDorCall?.player ?? null) : (ballonDorPick ?? null)}
            label={status.isClosed ? 'Group pick' : 'Your pick'}
            share={status.isClosed ? (ballonDorCall?.share ?? null) : null}
            emptyText={status.isClosed ? 'No predictions' : 'Not picked'}
            isClosed={status.isClosed}
          />
        </li>
      </ul>
    </section>
  );
};
