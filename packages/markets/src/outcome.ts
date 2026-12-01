import type { Outcome, PlayerKey, ResultCode, Side } from '@hunch/types';

export const homeGoals = (outcome: Outcome): number => outcome.h1 + outcome.h2;
export const awayGoals = (outcome: Outcome): number => outcome.a1 + outcome.a2;
export const totalGoals = (outcome: Outcome): number => homeGoals(outcome) + awayGoals(outcome);

export const resultOf = (home: number, away: number): ResultCode =>
  home > away ? 'H' : home < away ? 'A' : 'D';
export const matchResult = (outcome: Outcome): ResultCode => resultOf(homeGoals(outcome), awayGoals(outcome));
export const halfTimeResult = (outcome: Outcome): ResultCode => resultOf(outcome.h1, outcome.a1);

export const goalsFor = (outcome: Outcome, side: Side): number =>
  side === 'H' ? homeGoals(outcome) : awayGoals(outcome);

export const bothTeamsScored = (outcome: Outcome): boolean =>
  homeGoals(outcome) > 0 && awayGoals(outcome) > 0;

/** "+1.5", "−0.5": handicap lines as shown on option labels (true minus sign). */
export const formatLine = (line: number): string => (line > 0 ? '+' : '') + String(line).replace('-', '−');

/** The 15-minute window a goal falls in, keyed by its last minute ("15" … "90"). */
const WINDOW_MINUTES = 15;
const FULL_TIME_MINUTE = 90;

export const minuteWindow = (minute: number): string =>
  String(Math.min(FULL_TIME_MINUTE, Math.ceil(minute / WINDOW_MINUTES) * WINDOW_MINUTES));

/** The side encoded in an option or player key: "H…" is home, anything else away. */
export const sideOfKey = (key: string): Side => (key.startsWith('H') ? 'H' : 'A');

export const isPlayerKey = (key: string): key is PlayerKey => /^[HA][0-5]$/.test(key);
