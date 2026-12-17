'use client';

import Link from 'next/link';
import {
  COIN_PACK_TAGS,
  COIN_PACKS,
  coinPackBonusPercent,
  GIFTS,
  PLANS,
  shopItemById,
  shopItemsIn,
  STARTER_PACK,
  type RewardRow,
  type ShopItem,
} from '@hunch/scoring';
import { activePerks, type DemoPurchase } from '@hunch/supabase';
import type { Entitlements, Group } from '@hunch/types';
import { Check } from 'lucide-react';
import { useId, useState, type ReactNode } from 'react';
import { useRevealReward } from '@/features/rewards/reward-reveal-store';
import { toast } from 'sonner';
import { ConfirmButton } from '@/components/ui/confirm-button';
import { CoinIcon } from '@/components/coin-icon';
import { CheckInStreak } from '@/components/check-in-streak';
import { CoinStackArt, ItemArt } from '@/components/shop-art';
import { Button } from '@/components/ui/button';
import { useBadges } from '@/features/badges/use-badges';
import { PlayerFigure } from '@/features/profile/player-figure';
import { PlayerName } from '@/features/looks/player-name';
import { cn } from '@/lib/cn';
import {
  useBuyItemMutation,
  useClaimRewardMutation,
  useCoinBalanceQuery,
  useEntitlementsQuery,
  useMyPicksQuery,
  usePurchaseMutation,
  useRewardsQuery,
  useSeasonPassQuery,
  useToggleLookMutation,
} from '@/lib/data/queries';
import { paymentsAreDemo } from '@/lib/payments/start-purchase';
import { useActiveGroup } from '@/stores/active-group-store';
import { SeasonPass } from './season-pass';
import { coinCount, formatNaira, shopErrorMessage } from './shop-copy';
import { ArtTile, BadgeList, EarnList, ItemCard, ItemGrid, PriceLabel, ShopSection } from './shop-parts';
import { StickerPackModal } from './sticker-pack-modal';
import { useOpenTopUp } from './top-up-store';

const onError = (error: unknown) => toast.error(shopErrorMessage(error));

/** How many of a helper the player holds. Each helper keeps its own count. */
const helperCount = (
  itemId: string,
  entitlements: Pick<Entitlements, 'statsPacks' | 'streakShields' | 'doubleCheckIns'>,
): number => {
  if (itemId === 'h-stats') return entitlements.statsPacks;
  if (itemId === 'h-double') return entitlements.doubleCheckIns;
  return entitlements.streakShields;
};

type PlanCardProps = {
  readonly title: string;
  readonly priceNaira: number;
  readonly perks: readonly string[];
  readonly isHighlighted?: boolean;
  readonly note?: string;
  readonly action: ReactNode;
};

const PlanCard = ({ title, priceNaira, perks, isHighlighted = false, note, action }: PlanCardProps) => (
  <article
    className={cn(
      'flex flex-col gap-2.5 rounded-xl border-2 bg-surface p-4.5',
      isHighlighted ? 'border-referee' : 'border-line',
    )}
  >
    <div className="flex flex-wrap items-center gap-2">
      <h2 className="font-display text-heading font-bold">{title}</h2>
      {isHighlighted ? (
        <span className="rounded-sm bg-referee px-2 py-0.5 text-micro font-bold text-referee-ink">
          Most popular
        </span>
      ) : null}
    </div>
    <p className="font-display text-score font-bold">
      {formatNaira(priceNaira)} <span className="font-sans text-small font-medium text-mute">a month</span>
    </p>
    <ul className="grid list-disc gap-1 pl-4.5 text-small">
      {perks.map((perk) => (
        <li key={perk}>{perk}</li>
      ))}
    </ul>
    {note ? <p className="text-caption text-mute">{note}</p> : null}
    <div className="mt-auto pt-2 [&>button]:w-full">{action}</div>
  </article>
);

/** Opens the pack so its stickers can be seen before buying. */
const PackButton = ({
  item,
  isOwned,
}: {
  readonly item: Extract<ShopItem, { category: 'chat' }>;
  readonly isOwned: boolean;
}) => {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button variant={isOwned ? 'ghost' : 'primary'} onClick={() => setOpen(true)}>
        {isOwned ? 'View stickers' : <PriceLabel price={item.price} />}
        {isOwned ? null : <span className="sr-only">: see {item.name}</span>}
      </Button>
      <StickerPackModal pack={open ? item : null} onClose={() => setOpen(false)} />
    </>
  );
};

type ItemActionProps = {
  readonly item: ShopItem;
  readonly entitlements: Entitlements;
  readonly balance: number;
  readonly group: Group | null;
};

const StatusText = ({ children }: { readonly children: ReactNode }) => (
  <p className="flex min-h-11 items-center text-small font-semibold text-mute">{children}</p>
);

/** What can be done with a shop item here: buy it, wear it, or why it isn't on offer. */
const ItemAction = ({ item, entitlements, balance, group }: ItemActionProps) => {
  const buy = useBuyItemMutation();
  const toggleLook = useToggleLookMutation();
  const openTopUp = useOpenTopUp();
  const shortfallId = useId();
  const owned = entitlements.ownedItemIds.includes(item.id);
  const shortfall = item.price - balance;

  const purchase = (groupId: string | null, success: string) =>
    buy.mutate({ itemId: item.id, groupId }, { onSuccess: () => toast.success(success), onError });

  const buyButton = (groupId: string | null, success: string, suffix = '') => (
    <>
      <Button
        onClick={() => (shortfall > 0 ? openTopUp(shortfall) : purchase(groupId, success))}
        disabled={buy.isPending}
        aria-label={`Buy ${item.name} for ${item.price} coins${suffix}`}
        aria-describedby={shortfall > 0 ? shortfallId : undefined}
        className="h-auto py-2 whitespace-normal"
      >
        <PriceLabel price={item.price} />
        {suffix}
      </Button>
      {shortfall > 0 ? (
        <p id={shortfallId} className="mt-1.5 text-caption text-mute">
          You need {shortfall} more coins.
        </p>
      ) : null}
    </>
  );

  switch (item.category) {
    case 'look': {
      if (!owned) return buyButton(null, `Bought ${item.name}`);
      const isWorn = entitlements.equipped[item.slot] === item.id;
      return (
        <Button
          variant={isWorn ? 'primary' : 'ghost'}
          aria-pressed={isWorn}
          onClick={() => toggleLook.mutate(item.id, { onError })}
          disabled={toggleLook.isPending}
        >
          {isWorn ? <Check aria-hidden="true" /> : null}
          Equip<span className="sr-only"> {item.name}</span>
        </Button>
      );
    }
    case 'chat':
      return <PackButton item={item} isOwned={owned} />;
    case 'group': {
      if (group?.kind !== 'private')
        return <StatusText>For private groups only. Switch to one at the top.</StatusText>;
      if (activePerks(entitlements, group.id).includes(item.id))
        return <StatusText>Active in {group.name}</StatusText>;
      return buyButton(group.id, `${item.name} is on for ${group.name}`, ` for ${group.name}`);
    }
    case 'help':
      return buyButton(null, `Bought ${item.name}`);
    default:
      return null;
  }
};

/** What the starter pack's coins and frame would cost at the smallest pack's rate. */
const STARTER_WORTH_NAIRA = Math.round(
  ((STARTER_PACK.coins + (shopItemById(STARTER_PACK.itemId)?.price ?? 0)) * COIN_PACKS[0].priceNaira) /
    COIN_PACKS[0].coins,
);

type StarterOfferProps = { readonly isBusy: boolean; readonly onBuy: () => void };

/** The one-time first-purchase offer. Gone for good once the player pays for anything. */
const StarterOffer = ({ isBusy, onBuy }: StarterOfferProps) => {
  const frame = shopItemById(STARTER_PACK.itemId);
  return (
    <article className="mb-3.5 grid items-center gap-4 rounded-xl border-2 border-referee bg-pitch p-4.5 text-chalk sm:grid-cols-[auto_minmax(0,1fr)_auto]">
      <div className="flex items-center gap-2">
        <span className="grid size-14 place-items-center rounded-lg bg-white/10">
          <CoinStackArt packId="pack-4000" className="size-12" />
        </span>
        <span
          className="grid size-11 place-items-center rounded-full border-3 bg-referee font-display font-bold text-referee-ink"
          style={{ borderColor: frame?.category === 'look' ? frame.value : undefined }}
          aria-hidden="true"
        >
          Y
        </span>
      </div>
      <div>
        <p className="flex flex-wrap items-center gap-2">
          <span className="rounded-sm bg-referee px-2 py-0.5 text-micro font-bold text-referee-ink">
            First purchase only
          </span>
        </p>
        <h2 className="mt-1.5 font-display text-heading font-bold">
          Starter pack: {coinCount.format(STARTER_PACK.coins)} coins + {frame?.name ?? 'a look'}
        </h2>
        <p className="text-small opacity-85">
          Worth {formatNaira(STARTER_WORTH_NAIRA)} at the {formatNaira(COIN_PACKS[0].priceNaira)} pack’s rate.
          The frame is yours to keep.
        </p>
      </div>
      <Button
        onClick={onBuy}
        disabled={isBusy}
        size="lg"
        className="min-w-36 bg-referee font-display text-title font-bold text-referee-ink hover:bg-referee/90"
        aria-label={`Buy the starter pack for ${formatNaira(STARTER_PACK.priceNaira)}`}
      >
        {formatNaira(STARTER_PACK.priceNaira)}
      </Button>
    </article>
  );
};

export const ShopScreen = () => {
  const group = useActiveGroup();
  const { data: entitlements } = useEntitlementsQuery();
  const { data: balance } = useCoinBalanceQuery();
  const { data: rewards } = useRewardsQuery();
  const { data: myPicks } = useMyPicksQuery();
  const { data: pass } = useSeasonPassQuery();
  const purchase = usePurchaseMutation();
  const claim = useClaimRewardMutation();
  const reveal = useRevealReward();
  const badges = useBadges();
  /** Set once the browser is heading to Paystack, so a second tap can't start a second checkout. */
  const [isLeaving, setIsLeaving] = useState(false);
  const planBusy = purchase.isPending || isLeaving;

  if (!entitlements || balance === undefined || !rewards || !myPicks || !badges) {
    return <div className="h-64 animate-pulse bg-pitch" aria-busy="true" />;
  }

  const isPrivate = group?.kind === 'private';
  const proGroupName = entitlements.groupProGroupId
    ? entitlements.groupProGroupId === group?.id
      ? group.name
      : 'a group'
    : null;
  const earnedBadges = badges.filter((badge) => badge.isEarned).length;

  const buyPlan = (request: DemoPurchase, success: string) =>
    purchase.mutate(request, {
      onSuccess: (result) => {
        if (result === 'redirecting') setIsLeaving(true);
        else toast.success(success);
      },
      onError,
    });

  const claimReward = (row: RewardRow) =>
    claim.mutate(row.id, {
      onSuccess: (coins) => reveal({ title: row.title, base: row.coins, total: coins }),
      onError,
    });

  const section = (category: ShopItem['category'], title: string, note: string) => (
    <ShopSection title={title} note={note}>
      <ItemGrid>
        {shopItemsIn(category).map((item) => (
          <ItemCard
            key={item.id}
            item={item}
            {...(item.category === 'help'
              ? { detail: `You have ${helperCount(item.id, entitlements)}` }
              : {})}
            action={<ItemAction item={item} entitlements={entitlements} balance={balance} group={group} />}
          />
        ))}
      </ItemGrid>
    </ShopSection>
  );

  return (
    <>
      <section className="bg-pitch px-4 py-8 text-chalk sm:px-6 sm:py-11">
        <div className="mx-auto grid max-w-[1320px] items-center gap-5 md:grid-cols-[minmax(0,1fr)_auto]">
          <div>
            <h1 className="font-hero text-page leading-none font-extrabold tracking-[-0.015em] italic">
              Coins and Pro
            </h1>
            <p className="mt-2 max-w-[56ch] opacity-85">
              Coins buy fun extras: looks, stickers, gifts and group perks. They can never be staked on picks,
              won from matches or cashed out.
            </p>
            <div className="mt-4 flex items-center gap-3.5">
              <PlayerFigure size="large" />
              <div>
                <p className="text-title font-bold">
                  <PlayerName name="You" onDark />
                </p>
                <p className="text-small opacity-85">
                  {entitlements.ownedItemIds.length} items · {earnedBadges} badges
                </p>
              </div>
            </div>
          </div>
          <div
            className="flex items-center gap-3 rounded-xl border-2 border-referee bg-pitch-night px-5 py-3.5"
            aria-live="polite"
          >
            <CoinIcon className="size-10" />
            <div>
              <p className="font-display text-[2.75rem] leading-none font-bold tabular-nums">
                {coinCount.format(balance)}
              </p>
              <p className="text-small opacity-85">coins</p>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-[1320px] px-4 pt-6 pb-24 sm:px-6">
        {entitlements.starterPackAvailable ? (
          <StarterOffer
            isBusy={planBusy}
            onBuy={() =>
              buyPlan(
                { kind: 'coin_pack', packId: STARTER_PACK.id },
                `Starter pack added: ${coinCount.format(STARTER_PACK.coins)} coins and the Gold frame${paymentsAreDemo ? ' (demo)' : ''}`,
              )
            }
          />
        ) : null}
        <div id="plans" className="grid scroll-mt-24 gap-3.5 md:grid-cols-2">
          <PlanCard
            title={PLANS.pro.name}
            priceNaira={PLANS.pro.priceNaira}
            perks={PLANS.pro.perks}
            isHighlighted
            action={
              entitlements.isPro ? (
                <ConfirmButton
                  title="Cancel Hunch Pro?"
                  description="You keep everything you've bought. Deep stats lock again and the monthly coins stop."
                  confirmLabel="Cancel Pro"
                  disabled={planBusy}
                  onConfirm={() => buyPlan({ kind: 'cancel_pro' }, 'Hunch Pro cancelled')}
                >
                  Your plan · Cancel
                </ConfirmButton>
              ) : (
                <Button
                  onClick={() =>
                    buyPlan(
                      { kind: 'pro' },
                      `Hunch Pro is on. 600 coins added${paymentsAreDemo ? ' (demo)' : ''}`,
                    )
                  }
                  disabled={planBusy}
                >
                  Start Hunch Pro
                </Button>
              )
            }
          />
          <PlanCard
            title={PLANS.groupPro.name}
            priceNaira={PLANS.groupPro.priceNaira}
            perks={PLANS.groupPro.perks}
            note="Includes every group perk, so perks already bought for that group with coins aren't refunded."
            action={
              proGroupName ? (
                <ConfirmButton
                  title="Cancel Group Pro?"
                  description={`${proGroupName} loses Pro and the four group perks. Perks bought with coins before Group Pro don't come back.`}
                  confirmLabel="Cancel Group Pro"
                  disabled={planBusy}
                  className="h-auto py-2 whitespace-normal"
                  onConfirm={() => buyPlan({ kind: 'cancel_group_pro' }, 'Group Pro cancelled')}
                >
                  Active for {proGroupName} · Cancel
                </ConfirmButton>
              ) : isPrivate ? (
                <Button
                  onClick={() =>
                    buyPlan(
                      { kind: 'group_pro', groupId: group.id },
                      `Group Pro is on for ${group.name}${paymentsAreDemo ? ' (demo)' : ''}`,
                    )
                  }
                  disabled={planBusy}
                  className="h-auto py-2 whitespace-normal"
                >
                  Start for {group.name}
                </Button>
              ) : (
                <StatusText>Switch to a private group at the top to start Group Pro.</StatusText>
              )
            }
          />
        </div>

        {pass ? <SeasonPass pass={pass} plansHref="#plans" /> : null}

        <ShopSection title="Top up coins">
          <ItemGrid>
            {COIN_PACKS.map((pack) => {
              const bonus = coinPackBonusPercent(pack.coins, pack.priceNaira);
              const tag = COIN_PACK_TAGS[pack.id];
              return (
                <article
                  key={pack.id}
                  className={cn(
                    'relative flex flex-col gap-2 rounded-lg border bg-surface p-3.5',
                    tag ? 'border-2 border-referee' : 'border-line',
                  )}
                >
                  {tag ? (
                    <span className="absolute -top-2.5 right-3 rounded-sm bg-referee px-2 py-0.5 text-micro font-bold text-referee-ink">
                      {tag}
                    </span>
                  ) : null}
                  <ArtTile>
                    <CoinStackArt packId={pack.id} />
                  </ArtTile>
                  <h3 className="flex items-center gap-1.5 font-display text-title font-bold">
                    <CoinIcon className="size-5" />
                    {coinCount.format(pack.coins)} coins
                  </h3>
                  <p className="text-small text-mute">
                    {bonus > 0 ? `${bonus}% more coins per naira` : 'Starter pack'}
                  </p>
                  <Button
                    className="mt-auto"
                    onClick={() =>
                      buyPlan(
                        { kind: 'coin_pack', packId: pack.id },
                        `Added ${coinCount.format(pack.coins)} coins${paymentsAreDemo ? ' (demo)' : ''}`,
                      )
                    }
                    disabled={planBusy}
                    aria-label={`Buy ${coinCount.format(pack.coins)} coins for ${formatNaira(pack.priceNaira)}`}
                  >
                    {formatNaira(pack.priceNaira)}
                  </Button>
                </article>
              );
            })}
          </ItemGrid>
          <p className="mt-2 text-caption text-mute">
            {paymentsAreDemo
              ? 'Demo only: no real money moves. When payments are switched on, these go through Paystack.'
              : 'Paid securely through Paystack. Coins land once the payment is confirmed.'}
          </p>
        </ShopSection>

        <ShopSection
          title="Earn coins"
          note="Make a prediction or play a game each day to fill the week. It ticks by itself. Keep a streak going for 3 days and the streak bonus pays out."
        >
          <div id="check-in" className="mb-3.5 scroll-mt-24">
            <CheckInStreak streakDays={rewards.streakDays} checkedInToday={rewards.checkedInToday} />
            {rewards.checkedInToday ? null : (
              <div className="mt-2.5 flex flex-wrap gap-2">
                <Button asChild>
                  <Link href="/today">Make a prediction</Link>
                </Button>
                <Button asChild variant="ghost">
                  <Link href="/missions#games">Play a game</Link>
                </Button>
              </div>
            )}
          </div>
          <EarnList rows={rewards.rows} isClaiming={claim.isPending} onClaim={claimReward} />
        </ShopSection>

        <ShopSection title="Badges">
          <BadgeList badges={badges} />
        </ShopSection>

        {section('look', 'Looks', 'Equip one of each: frame, name colour, crest style and slip theme.')}
        {section(
          'chat',
          'Chat packs',
          'Tap a pack to see its stickers. Send them from the Stickers button in chat.',
        )}

        <ShopSection title="Gifts" note="Send one from a private group chat with the Gift button.">
          <ul className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,15.5rem),1fr))] gap-3">
            {GIFTS.map((gift) => (
              <li
                key={gift.id}
                className="flex items-center gap-3 rounded-lg border border-line bg-surface p-3"
              >
                <ItemArt id={gift.id} className="size-11" />
                <span className="min-w-0">
                  <b className="block font-display text-title">{gift.name}</b>
                  <span className="flex items-center gap-1 text-small text-mute">
                    <CoinIcon className="size-4" />
                    {gift.price}
                  </span>
                </span>
              </li>
            ))}
          </ul>
        </ShopSection>

        {section(
          'group',
          'Group perks',
          isPrivate
            ? `Bought for the group you’re viewing: ${group.name}. Group Pro includes all four.`
            : 'Group perks belong to a private group. Switch to one at the top.',
        )}
        {section('help', 'Helpers', 'Small boosts that never change points or who wins.')}
      </div>
    </>
  );
};
