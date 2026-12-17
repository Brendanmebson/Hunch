'use client';

import { MARKET_CATEGORIES, marketsFor, type Market } from '@hunch/markets';
import type { Fixture, MatchGoal, Outcome } from '@hunch/types';
import { useMemo } from 'react';
import { useMatchGoalsQuery } from '@/lib/data/queries';
import { minuteLabel } from './goal-list';

const WINNERS_SHOWN = 3;

/** What came true in a market, or null when the feed doesn't have what it needs to say. */
const happened = (market: Market, outcome: Outcome): string | null => {
  const verdicts = market.options.map((option) => ({ option, verdict: market.settle(outcome, option.key) }));
  if (verdicts.every((entry) => entry.verdict === null)) return null;
  const winners = verdicts.filter((entry) => entry.verdict === true).map((entry) => entry.option.label);
  if (winners.length === 0) return 'None';
  const extra = winners.length - WINNERS_SHOWN;
  return `${winners.slice(0, WINNERS_SHOWN).join(', ')}${extra > 0 ? ` +${extra}` : ''}`;
};

const nameOf = (market: Market): string =>
  market.line === undefined ? market.card : `${market.name} ${market.line}`;

/** After full time: what happened in every market, a category at a time. Result and goals start open. */
export const MatchReport = ({ fixture, outcome }: { readonly fixture: Fixture; readonly outcome: Outcome | null }) => {
  const markets = useMemo(() => marketsFor(fixture), [fixture]);
  if (!outcome)
    return (
      <p className="rounded-md bg-soft px-2.5 py-1.5 text-small text-mute">
        The full-time record isn’t in yet. Check back in a few minutes.
      </p>
    );
  return (
    <div>
      <p className="mb-2 text-small text-mute">
        What came true in each market. “Can’t tell” means the feed doesn’t have that detail.
      </p>
      {MARKET_CATEGORIES.map((category) => {
        const rows = markets.filter((market) => market.category === category);
        if (!rows.length) return null;
        return (
          <details key={category} open={category === 'Result' || category === 'Goals'} className="group/cat border-b border-line">
            <summary className="flex min-h-11 cursor-pointer items-center font-display text-title font-bold">
              {category}
            </summary>
            <ul className="pb-2">
              {rows.map((market) => {
                const answer = happened(market, outcome);
                return (
                  <li key={market.key} className="flex items-baseline justify-between gap-3 py-1.5 text-small">
                    <span className="text-mute">{nameOf(market)}</span>
                    <span className={answer === null ? 'text-mute' : 'text-right font-semibold break-words'}>
                      {answer ?? 'Can’t tell'}
                    </span>
                  </li>
                );
              })}
            </ul>
          </details>
        );
      })}
    </div>
  );
};

const GoalRow = ({ goal, fixture }: { readonly goal: MatchGoal; readonly fixture: Fixture }) => (
  <li className="flex items-center gap-3 border-b border-line py-2.5 text-small">
    <span className="w-12 font-display font-bold tabular-nums">{minuteLabel(goal)}</span>
    <span className="min-w-0 flex-1 font-semibold break-words">
      {goal.scorer ?? 'Goal'}
      {goal.kind === 'penalty' ? ' (pen)' : goal.kind === 'own-goal' ? ' (og)' : ''}
    </span>
    <span className="text-mute">{goal.side === 'H' ? fixture.home.name : fixture.away.name}</span>
  </li>
);

/** While the match is on: the score and every goal so far. */
export const MatchCentre = ({ fixture }: { readonly fixture: Fixture }) => {
  const { data: goals, isLoading } = useMatchGoalsQuery(fixture.id, fixture.status.kind);
  if (fixture.status.kind !== 'live') return null;
  const { score, minute } = fixture.status;
  return (
    <div>
      <p className="font-display text-title font-bold">
        {fixture.home.name} {score[0]} – {score[1]} {fixture.away.name}
        <span className="ml-2 font-sans text-small font-medium text-mute">{minute}′</span>
      </p>
      {isLoading ? (
        <div className="mt-3 h-20 animate-pulse rounded-lg bg-soft" aria-busy="true" />
      ) : goals && goals.length > 0 ? (
        <ul className="mt-2">
          {goals.map((goal, index) => (
            <GoalRow key={`${goal.minute}-${goal.extra}-${index}`} goal={goal} fixture={fixture} />
          ))}
        </ul>
      ) : (
        <p className="mt-2 rounded-md bg-soft px-2.5 py-1.5 text-small text-mute">
          {score[0] + score[1] === 0 ? 'No goals yet.' : 'Scorers aren’t available for this match yet.'}
        </p>
      )}
      <p className="mt-3 text-caption text-mute">Updates about every two minutes. Results settle at full time.</p>
    </div>
  );
};
