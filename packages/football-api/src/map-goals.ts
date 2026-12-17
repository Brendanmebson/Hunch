import type { MatchEvent, MatchGoal, Side } from '@hunch/types';
import type { ApiEvent, ApiFixtureDetail } from './api-types';
import { SECONDARY_OFFSET } from './hybrid-client';

const otherSide = (side: Side): Side => (side === 'H' ? 'A' : 'H');

const kindOf = (event: ApiEvent): MatchGoal['kind'] =>
  event.detail === 'Own Goal' ? 'own-goal' : event.detail === 'Penalty' ? 'penalty' : 'goal';

const sortKey = (event: ApiEvent): number => event.time.elapsed + (event.time.extra ?? 0) / 100;

/**
 * Every goal in a match so far, with the scorer's name and the minute, for live and finished matches.
 * Null when the feed sent no events at all, so the page shows nothing rather than a goalless match.
 *
 * - The score is the authority on how many goals there are: events beyond it are penalty-shootout
 *   kicks, which come last, so they are dropped.
 * - A second-provider match saved before its events were moved with its teams names teams by the
 *   unshifted id, so that id is accepted too.
 * - Own goals are filed under a team the docs don't pin down, so both readings are tried and the one
 *   that adds up to the score wins. If neither does yet (the score can lag the events), the first is used.
 */
export const toMatchGoals = (detail: ApiFixtureDetail): readonly MatchGoal[] | null => {
  if (!detail.events) return null;
  const { id: homeId } = detail.teams.home;
  const { home, away } = detail.goals;
  const sideOfTeam = (teamId: number): Side =>
    teamId === homeId || teamId + SECONDARY_OFFSET === homeId ? 'H' : 'A';
  const scored = detail.events
    .filter((event) => event.type === 'Goal' && event.detail !== 'Missed Penalty')
    .toSorted((a, b) => sortKey(a) - sortKey(b));
  const total = home === null || away === null ? null : home + away;
  const goalEvents = total === null ? scored : scored.slice(0, total);

  const goalsWith = (ownGoalCountsForFiledTeam: boolean): MatchGoal[] =>
    goalEvents.map((event): MatchGoal => {
      const kind = kindOf(event);
      const filed = sideOfTeam(event.team.id);
      return {
        side: kind === 'own-goal' && !ownGoalCountsForFiledTeam ? otherSide(filed) : filed,
        minute: event.time.elapsed,
        extra: event.time.extra ?? null,
        scorer: event.player.name?.trim() || null,
        kind,
      };
    });
  const matchesScore = (candidate: readonly MatchGoal[]) =>
    candidate.filter((goal) => goal.side === 'H').length === home &&
    candidate.filter((goal) => goal.side === 'A').length === away;
  return [goalsWith(true), goalsWith(false)].find(matchesScore) ?? goalsWith(true);
};

const CARD_KINDS: Readonly<Record<string, MatchEvent['kind']>> = {
  'Yellow Card': 'yellow',
  'Second Yellow card': 'second-yellow',
  'Red Card': 'red',
};

const name = (value: string | null): string | null => value?.trim() || null;

/**
 * The whole match in order: goals, yellow and red cards, and substitutions where the provider
 * lists them. Null when the feed sent no events at all.
 */
export const toMatchEvents = (detail: ApiFixtureDetail): readonly MatchEvent[] | null => {
  const goals = toMatchGoals(detail);
  if (!detail.events || !goals) return null;
  const { id: homeId } = detail.teams.home;
  const sideOfTeam = (teamId: number): Side =>
    teamId === homeId || teamId + SECONDARY_OFFSET === homeId ? 'H' : 'A';
  const goalEvents = goals.map(
    (goal): MatchEvent => ({
      side: goal.side,
      minute: goal.minute,
      extra: goal.extra,
      kind: goal.kind,
      player: goal.scorer,
      other: null,
    }),
  );
  const others = detail.events.flatMap((event): MatchEvent[] => {
    const kind = event.type === 'Card' ? CARD_KINDS[event.detail] : event.type === 'subst' ? 'sub' : undefined;
    if (!kind) return [];
    return [
      {
        side: sideOfTeam(event.team.id),
        minute: event.time.elapsed,
        extra: event.time.extra ?? null,
        kind,
        player: name(event.player.name),
        other: kind === 'sub' ? name(event.assist.name) : null,
      },
    ];
  });
  const order = (event: MatchEvent) => event.minute + (event.extra ?? 0) / 100;
  return [...goalEvents, ...others].toSorted((a, b) => order(a) - order(b));
};
