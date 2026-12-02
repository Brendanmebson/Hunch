import { SQUAD_SLOT_INDEXES } from '@hunch/markets';
import type { CardRecord, Goal, Outcome, PlayerKey, Side, Squads } from '@hunch/types';
import type { ApiEvent, ApiFixtureDetail } from './api-types';

const REGULATION_MINUTES = 90;

/** Events in the 90 minutes, stoppage time included (elapsed stays at 45 or 90 then). */
const inRegulation = (event: ApiEvent): boolean => event.time.elapsed <= REGULATION_MINUTES;

const otherSide = (side: Side): Side => (side === 'H' ? 'A' : 'H');

const statValue = (detail: ApiFixtureDetail, teamId: number, type: string): number | null => {
  const value = detail.statistics
    ?.find((entry) => entry.team.id === teamId)
    ?.statistics.find((stat) => stat.type === type)?.value;
  if (value === undefined) return null;
  return value === null ? 0 : typeof value === 'number' ? value : Number.parseInt(value, 10) || 0;
};

/**
 * Turns a finished API-Football fixture into a Hunch outcome. Player markets use
 * the six squad slots, so scorers, assisters and bookings are looked up there;
 * anyone else is "not one of the six". Details the feed doesn't have are left
 * out so their markets report "can't tell" instead of guessing.
 */
export const toOutcome = (
  detail: ApiFixtureDetail,
  squads: Squads | null,
  isCup: boolean,
): Outcome | null => {
  const { halftime, fulltime, penalty, extratime } = detail.score;
  if (halftime.home === null || halftime.away === null || fulltime.home === null || fulltime.away === null) {
    return null;
  }
  const homeId = detail.teams.home.id;
  const sideOfTeam = (teamId: number): Side => (teamId === homeId ? 'H' : 'A');

  const slotKeys = new Map<string, PlayerKey>();
  for (const slot of SQUAD_SLOT_INDEXES) {
    const home = squads?.home[slot];
    const away = squads?.away[slot];
    if (home) slotKeys.set(home.id, `H${slot}`);
    if (away) slotKeys.set(away.id, `A${slot}`);
  }
  const keyOf = (playerId: number | null): PlayerKey | null =>
    playerId === null ? null : (slotKeys.get(String(playerId)) ?? null);

  const events = (detail.events ?? []).filter(inRegulation);
  const goalEvents = events.filter((event) => event.type === 'Goal' && event.detail !== 'Missed Penalty');
  /**
   * Own goals: the docs don't say which team they're filed under, so both readings
   * are tried and the one that adds up to the full-time score wins.
   */
  const goalsWith = (ownGoalCountsForFiledTeam: boolean): Goal[] =>
    goalEvents.map((event): Goal => {
      const isOwnGoal = event.detail === 'Own Goal';
      const filedSide = sideOfTeam(event.team.id);
      return {
        side: isOwnGoal && !ownGoalCountsForFiledTeam ? otherSide(filedSide) : filedSide,
        minute: event.time.elapsed + (event.time.extra ?? 0),
        scorer: isOwnGoal ? null : keyOf(event.player.id),
        assist: isOwnGoal ? null : keyOf(event.assist.id),
      };
    });
  const matchesScore = (candidate: readonly Goal[]) =>
    candidate.filter((goal) => goal.side === 'H').length === fulltime.home &&
    candidate.filter((goal) => goal.side === 'A').length === fulltime.away;
  const goals = [goalsWith(true), goalsWith(false)].find(matchesScore) ?? null;

  const cardEvents = events.filter((event) => event.type === 'Card');
  const cards: CardRecord = {
    yellow: cardEvents.filter((event) => event.detail === 'Yellow Card').length,
    red: cardEvents.filter((event) => event.detail !== 'Yellow Card').length,
  };
  const booked = [
    ...new Set(cardEvents.map((event) => keyOf(event.player.id)).filter((key) => key !== null)),
  ];

  const homeCorners = statValue(detail, homeId, 'Corner Kicks');
  const awayCorners = statValue(detail, detail.teams.away.id, 'Corner Kicks');

  const shotsOnTarget: Partial<Record<PlayerKey, number>> = {};
  for (const team of detail.players ?? []) {
    for (const { player, statistics } of team.players) {
      const key = keyOf(player.id);
      const shots = statistics[0]?.shots.on ?? 0;
      if (key && shots) shotsOnTarget[key] = shots;
    }
  }

  const isLevel = fulltime.home === fulltime.away;
  const cupDecider = (): Pick<Outcome, 'cupWinner' | 'cupMethod'> => {
    if (!isCup || !isLevel) return {};
    const winner: Side | null = detail.teams.home.winner ? 'H' : detail.teams.away.winner ? 'A' : null;
    if (!winner) return {};
    if (penalty.home !== null) return { cupWinner: winner, cupMethod: 'P' };
    if (extratime.home !== null) return { cupWinner: winner, cupMethod: 'ET' };
    return {};
  };

  return {
    h1: halftime.home,
    a1: halftime.away,
    h2: fulltime.home - halftime.home,
    a2: fulltime.away - halftime.away,
    ...(detail.events && goals ? { goals } : {}),
    ...(detail.events ? { cards, penalty: events.some((event) => event.detail.includes('Penalty')) } : {}),
    ...(detail.events && squads ? { booked } : {}),
    ...(homeCorners !== null && awayCorners !== null
      ? { corners: { home: homeCorners, away: awayCorners } }
      : {}),
    ...(detail.players && squads ? { shotsOnTarget } : {}),
    ...cupDecider(),
  };
};
