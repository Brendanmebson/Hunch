import { plural } from '@/lib/format';

type CoachInput = {
  readonly streakDays: number;
  readonly checkedInToday: boolean;
  readonly isRingClosed: boolean;
  readonly stepsLeft: number;
  readonly repairableDays: number | null;
};

export type CoachMood = 'cheer' | 'worried' | 'calm';

/** What the coach says about today, and how they say it. The first thing that applies wins. */
export const coachSays = ({
  streakDays,
  checkedInToday,
  isRingClosed,
  stepsLeft,
  repairableDays,
}: CoachInput): { readonly line: string; readonly mood: CoachMood } => {
  if (repairableDays !== null)
    return {
      line: `Your ${repairableDays}-day streak slipped. You can still win it back, but it won’t wait long.`,
      mood: 'worried',
    };
  if (isRingClosed)
    return { line: `Ring closed. ${plural(streakDays, 'day')} in a row. Tomorrow’s a fresh one.`, mood: 'cheer' };
  if (!checkedInToday && streakDays > 0)
    return {
      line: `One pick or one game lights your ${streakDays}-day flame.${
        stepsLeft > 1 ? ` Then ${plural(stepsLeft - 1, 'thing')} left.` : ' That closes the ring too.'
      }`,
      mood: 'worried',
    };
  if (stepsLeft > 0)
    return { line: `${plural(stepsLeft, 'thing')} left to close today’s ring.`, mood: 'calm' };
  return { line: 'Make a pick to get today going.', mood: 'calm' };
};
