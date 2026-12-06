'use client';

import {
  DEFAULT_OUTFIT,
  PASS_MAX_TIER,
  PASS_XP,
  passRewardLabel,
  shopItemById,
  wearPieceById,
  type PassCell,
  type PassReward,
  type PassTrack,
  type SeasonPassView,
  type WearSlot,
} from '@hunch/scoring';
import { Check, Lock } from 'lucide-react';
import { useId } from 'react';
import { toast } from 'sonner';
import { CoinIcon } from '@/components/coin-icon';
import { ItemArt, LookArt } from '@/components/shop-art';
import { Button } from '@/components/ui/button';
import { AvatarFigure, type AvatarCrop } from '@/features/profile/avatar-figure';
import { cn } from '@/lib/cn';
import { useClaimPassRewardMutation } from '@/lib/data/queries';
import { shopErrorMessage } from './shop-copy';

const lastDayLabel = (date: string): string =>
  new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', timeZone: 'UTC' }).format(
    new Date(`${date}T00:00:00Z`),
  );

const WEAR_CROP: Readonly<Record<WearSlot, AvatarCrop>> = {
  top: 'top',
  bottom: 'bottom',
  boots: 'feet',
  extra: 'upper',
  backdrop: 'full',
};

/** A small picture of a reward: coins, a helper's drawing, a look's preview, or a piece of wardrobe on the character. */
const RewardArt = ({ reward }: { readonly reward: PassReward }) => {
  if (reward.kind === 'coins') return <CoinIcon className="size-8" />;
  if (reward.kind === 'helper') return <ItemArt id={reward.itemId} className="size-9" />;
  const item = shopItemById(reward.itemId);
  if (item?.category === 'look')
    return (
      <LookArt id={item.id} slot={item.slot} value={item.value} onDark={item.onDark} className="size-9" />
    );
  if (item) return <ItemArt id={item.id} className="size-9" />;
  const piece = wearPieceById(reward.itemId);
  if (!piece) return null;
  const outfit =
    piece.slot === 'extra'
      ? { ...DEFAULT_OUTFIT, extras: [piece.id] }
      : { ...DEFAULT_OUTFIT, [piece.slot]: piece.id };
  return (
    <span className="block size-9 overflow-hidden rounded-md bg-soft">
      <AvatarFigure outfit={outfit} clubColour="#0d5c3a" crop={WEAR_CROP[piece.slot]} className="size-full" />
    </span>
  );
};

type CellProps = {
  readonly cell: PassCell;
  readonly track: PassTrack;
  readonly tier: number;
  readonly isBusy: boolean;
  readonly onClaim: (track: PassTrack, tier: number, reward: PassReward) => void;
};

const RewardCell = ({ cell, track, tier, isBusy, onClaim }: CellProps) => {
  const label = passRewardLabel(cell.reward);
  const isPro = track === 'pro';
  return (
    <div
      className={cn(
        'flex min-h-36 flex-col items-center gap-1.5 rounded-lg border p-2.5 text-center',
        cell.status === 'available' && 'border-referee bg-referee/15',
        cell.status === 'claimed' && 'border-line bg-soft',
        (cell.status === 'locked' || cell.status === 'needs_pro') && 'border-line bg-surface',
        isPro && cell.status !== 'available' && 'bg-pitch-night text-chalk',
      )}
    >
      <span
        className={cn(
          'grid h-10 place-items-center',
          (cell.status === 'locked' || cell.status === 'claimed') && 'opacity-55',
        )}
      >
        <RewardArt reward={cell.reward} />
      </span>
      <span className="text-caption leading-tight font-semibold">{label}</span>
      <span className="mt-auto w-full">
        {cell.status === 'available' ? (
          <Button
            className="h-9 w-full"
            disabled={isBusy}
            onClick={() => onClaim(track, tier, cell.reward)}
            aria-label={`Claim ${label}, ${isPro ? 'Pro' : 'free'} track tier ${tier}`}
          >
            Claim
          </Button>
        ) : cell.status === 'claimed' ? (
          <span className="flex items-center justify-center gap-1 text-caption font-semibold opacity-75">
            <Check aria-hidden="true" className="size-3.5" /> Claimed
          </span>
        ) : (
          <span className="flex items-center justify-center gap-1 text-caption font-semibold opacity-75">
            <Lock aria-hidden="true" className="size-3.5" />
            {cell.status === 'needs_pro' ? 'Pro' : `Tier ${tier}`}
          </span>
        )}
      </span>
    </div>
  );
};

type SeasonPassProps = {
  readonly pass: SeasonPassView;
  /** Where the Pro plan card is, for the "unlock" link. */
  readonly plansHref: string;
};

export const SeasonPass = ({ pass, plansHref }: SeasonPassProps) => {
  const claim = useClaimPassRewardMutation();
  const headingId = useId();
  const progressId = useId();
  const nextTier = pass.tier + 1;
  const proWaiting = pass.tiers.filter((row) => row.pro.status === 'needs_pro').length;
  const percent =
    pass.xpIntoTier === null || pass.xpForTier === null ? 100 : (pass.xpIntoTier / pass.xpForTier) * 100;

  const onClaim = (track: PassTrack, tier: number, reward: PassReward) =>
    claim.mutate(
      { track, tier },
      {
        onSuccess: () => toast.success(`Claimed ${passRewardLabel(reward)}`),
        onError: (error) => toast.error(shopErrorMessage(error)),
      },
    );

  return (
    <section id="pass" className="mt-9 scroll-mt-24" aria-labelledby={headingId}>
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <h2 id={headingId} className="font-display text-heading font-bold">
            Season pass {pass.season.replace('-', '/')}
          </h2>
          <p className="mt-1 max-w-[62ch] text-caption text-mute">
            Earn XP by playing: {PASS_XP.perMatchPicked} for each match you pick, {PASS_XP.perRightPick} for
            each right pick and {PASS_XP.perCheckIn} for each check-in. Ends {lastDayLabel(pass.lastDay)}.
          </p>
        </div>
        {pass.readyCount > 0 ? (
          <span className="rounded-full bg-referee px-3 py-1 text-small font-bold text-referee-ink">
            {pass.readyCount} to claim
          </span>
        ) : null}
      </div>

      <div className="mt-3 rounded-xl border border-line bg-surface p-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <p className="font-display text-title font-bold">
            Tier {pass.tier}{' '}
            <span className="font-sans text-small font-medium text-mute">of {PASS_MAX_TIER}</span>
          </p>
          <p id={progressId} className="text-small text-mute tabular-nums">
            {pass.xpIntoTier === null || pass.xpForTier === null
              ? `Pass complete · ${pass.xp} XP`
              : `${pass.xpIntoTier} / ${pass.xpForTier} XP to tier ${nextTier}`}
          </p>
        </div>
        <div
          role="progressbar"
          aria-labelledby={progressId}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(percent)}
          className="mt-2 h-2.5 overflow-hidden rounded-full bg-soft"
        >
          <div
            className="h-full origin-left rounded-full bg-pitch transition-transform duration-500 ease-out motion-reduce:transition-none"
            style={{ transform: `scaleX(${percent / 100})` }}
          />
        </div>
        {!pass.hasPro ? (
          <p className="mt-3 text-small">
            {proWaiting > 0
              ? `${proWaiting} Pro ${proWaiting === 1 ? 'reward is' : 'rewards are'} waiting for you. `
              : 'The Pro track has a reward on every tier. '}
            <a href={plansHref} className="font-semibold underline underline-offset-2">
              Unlock it with Hunch Pro
            </a>
          </p>
        ) : null}
      </div>

      <div className="-mx-4 mt-3 overflow-x-auto px-4 pb-2 sm:mx-0 sm:px-0">
        <div
          role="table"
          aria-label="Season pass rewards"
          className="grid min-w-max grid-cols-[3.25rem_repeat(10,7.75rem)] gap-2"
        >
          <div role="row" className="contents">
            <span role="columnheader">
              <span className="sr-only">Track</span>
            </span>
            {pass.tiers.map((row) => (
              <span
                key={row.tier}
                role="columnheader"
                className={cn(
                  'rounded-md py-1 text-center font-display text-small font-bold',
                  row.tier <= pass.tier ? 'bg-pitch text-chalk' : 'bg-soft text-mute',
                )}
              >
                {row.tier}
              </span>
            ))}
          </div>
          {(['free', 'pro'] as const).map((track) => (
            <div key={track} role="row" className="contents">
              <span
                role="rowheader"
                className="rotate-180 self-center justify-self-center font-display text-small font-bold uppercase [writing-mode:vertical-rl]"
              >
                {track === 'free' ? 'Free' : 'Pro'}
              </span>
              {pass.tiers.map((row) => (
                <div key={row.tier} role="cell">
                  <RewardCell
                    cell={row[track]}
                    track={track}
                    tier={row.tier}
                    isBusy={claim.isPending}
                    onClaim={onClaim}
                  />
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
      <p className="mt-1 text-caption text-mute">
        A look you already own pays out its price in coins instead.
      </p>
    </section>
  );
};
