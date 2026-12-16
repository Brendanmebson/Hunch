import { Crest, LeagueLogo } from '@/components/crest';
import { cn } from '@/lib/cn';
import { clubLogoFor, leagueLogoFor } from '@/lib/football-logos';
import type { CupTie } from '@hunch/types';
import { type Cup, cupStageLabel, currentRoundOf, isRoundDone, tieWinner } from './competitions';
import { useCupView } from './use-cup-view';

const PLAIN_CREST = '#7b8a81';

const TieRow = ({ tie }: { readonly tie: CupTie }) => {
  const winner = tieWinner(tie);
  const side = (team: string, goals: number | undefined) => (
    <span className={cn('flex min-w-0 items-center gap-2', winner && winner !== team && 'text-mute')}>
      <Crest
        teamName={team}
        colour={PLAIN_CREST}
        {...(clubLogoFor(team) ? { logoUrl: clubLogoFor(team) } : {})}
        className="size-6 text-[0.5rem]"
      />
      <span className={cn('truncate', winner === team && 'font-semibold')}>{team}</span>
      {goals === undefined ? null : <span className="ml-auto tabular-nums">{goals}</span>}
    </span>
  );
  return (
    <li className="rounded-lg border border-line px-3 py-2 text-small">
      {side(tie.home, tie.score?.[0])}
      <div className="mt-1.5">{side(tie.away, tie.score?.[1])}</div>
      {tie.note ? <p className="mt-1 text-caption text-mute">{tie.note}</p> : null}
    </li>
  );
};

/** One cup: the round it has reached, the path through the rounds, and the ties of the current round. */
export const CupCard = ({ cup: seedCup }: { readonly cup: Cup }) => {
  const { cup, isSample, isLoading } = useCupView(seedCup);
  const current = currentRoundOf(cup);
  const logo = leagueLogoFor(cup.league);
  return (
    <article className="rounded-xl border border-line bg-surface p-4">
      <header className="flex items-center gap-2.5">
        {logo ? <LeagueLogo src={logo} className="size-8" /> : null}
        <div className="min-w-0">
          <h4 className="font-display text-body font-bold">{cup.name}</h4>
          <p className="text-caption text-mute">
            {isLoading ? 'Loading…' : cupStageLabel(cup)}
            {isSample && !isLoading ? ' · sample progress' : ''}
          </p>
        </div>
      </header>

      <ol aria-label={`${cup.name} rounds`} className="mt-3 flex flex-wrap gap-1.5">
        {cup.rounds.map((round) => {
          const isDone = isRoundDone(round);
          const isNow = round === current;
          return (
            <li
              key={round.name}
              aria-current={isNow ? 'step' : undefined}
              className={cn(
                'rounded-full border px-2.5 py-1 text-caption font-semibold',
                isNow
                  ? 'border-pick bg-pick text-pick-ink'
                  : isDone
                    ? 'border-line bg-ink/5 text-ink'
                    : 'border-line text-mute',
              )}
            >
              {round.name}
            </li>
          );
        })}
      </ol>

      {!isLoading && current && current.ties.length > 0 ? (
        <ul className="mt-3 grid gap-2 sm:grid-cols-2">
          {current.ties.map((tie) => (
            <TieRow key={`${tie.home}-${tie.away}`} tie={tie} />
          ))}
        </ul>
      ) : null}
    </article>
  );
};
