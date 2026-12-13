'use client';

import { SHOP_ITEMS } from '@hunch/scoring';
import type { Fixture, PickSet } from '@hunch/types';
import { Clock, Flame } from 'lucide-react';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { shopErrorMessage } from '@/features/shop/shop-copy';
import { plural } from '@/lib/format';
import { useClaimRewardMutation, useEntitlementsQuery, useRewardsQuery } from '@/lib/data/queries';
import { closingSoon, formatMinutesLeft } from './nudge-model';

const SHIELD_PRICE = SHOP_ITEMS.find((item) => item.id === 'h-shield')?.price ?? 0;

const NudgeCard = ({
  icon,
  children,
  action,
}: {
  readonly icon: ReactNode;
  readonly children: ReactNode;
  readonly action: ReactNode;
}) => (
  <div className="flex flex-wrap items-center gap-3 rounded-xl border-2 border-referee bg-surface px-4 py-3 sm:flex-nowrap">
    <span className="grid size-10 shrink-0 place-items-center rounded-full bg-referee text-referee-ink">
      {icon}
    </span>
    <div className="min-w-0 flex-1 text-small">{children}</div>
    <div className="w-full shrink-0 sm:w-auto [&>*]:w-full">{action}</div>
  </div>
);

/** "Arsenal v Chelsea closes in 42 min and you haven't called it." */
const ClosingSoonNudge = ({
  fixtures,
  myPicks,
  now,
}: {
  readonly fixtures: readonly Fixture[];
  readonly myPicks: Readonly<Record<string, PickSet>>;
  readonly now: Date;
}) => {
  const next = closingSoon(fixtures, myPicks, now);
  if (!next) return null;
  const { fixture, minutesLeft, othersUnpicked } = next;
  return (
    <NudgeCard
      icon={<Clock aria-hidden="true" className="size-5" />}
      action={
        <Button asChild>
          <Link href={`/match/${fixture.id}`}>Call it</Link>
        </Button>
      }
    >
      <p className="font-display text-title font-bold">
        {fixture.home.name} v {fixture.away.name} closes in {formatMinutesLeft(minutesLeft)}
      </p>
      <p className="text-mute">
        You haven’t called it yet.
        {othersUnpicked > 0
          ? ` ${plural(othersUnpicked, 'other match', 'other matches')} still open too.`
          : ''}
      </p>
    </NudgeCard>
  );
};

/** Shown until today's check-in is in and there's a streak to lose. It opens once the player has done something. */
const StreakNudge = () => {
  const { data: rewards } = useRewardsQuery();
  const { data: entitlements } = useEntitlementsQuery();
  const claim = useClaimRewardMutation();
  const checkIn = rewards?.rows.find((row) => row.id === 'check-in');
  if (!rewards || !entitlements || !checkIn || rewards.checkedInToday || rewards.streakDays < 1) return null;
  const shields = entitlements.streakShields;
  const isUnlocked = checkIn.status === 'available';
  return (
    <NudgeCard
      icon={<Flame aria-hidden="true" className="size-5" />}
      action={
        isUnlocked ? (
          <Button
            disabled={claim.isPending}
            onClick={() =>
              claim.mutate('check-in', {
                onSuccess: (coins) =>
                  toast.success(`Streak kept: ${rewards.streakDays + 1} days. +${coins} coins`),
                onError: (error) => toast.error(shopErrorMessage(error)),
              })
            }
          >
            Check in · +{checkIn.coins}
          </Button>
        ) : (
          <Button asChild>
            <Link href="/missions#games">Play to keep it</Link>
          </Button>
        )
      }
    >
      <p className="font-display text-title font-bold">Keep your {rewards.streakDays}-day streak going</p>
      <p className="text-mute">
        {isUnlocked ? null : 'Call a match or play a game, then check in. '}
        {shields > 0 ? (
          `Miss a day and one of your ${plural(shields, 'streak shield')} covers it.`
        ) : (
          <>
            Miss a day and it goes back to 1.{' '}
            <Link href="/shop" className="font-semibold text-ink underline underline-offset-2">
              A streak shield ({SHIELD_PRICE} coins) covers one missed day
            </Link>
            .
          </>
        )}
      </p>
    </NudgeCard>
  );
};

type TodayNudgesProps = {
  readonly fixtures: readonly Fixture[] | undefined;
  readonly myPicks: Readonly<Record<string, PickSet>> | undefined;
  readonly now: Date;
};

export const TodayNudges = ({ fixtures, myPicks, now }: TodayNudgesProps) => (
  <div className="mb-5 grid gap-2.5 empty:hidden">
    {fixtures && myPicks ? <ClosingSoonNudge fixtures={fixtures} myPicks={myPicks} now={now} /> : null}
    <StreakNudge />
  </div>
);
