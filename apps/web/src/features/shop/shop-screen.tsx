'use client';

import {
  badgesFor,
  COIN_PACKS,
  coinPackBonusPercent,
  GIFTS,
  PLANS,
  shopItemsIn,
  type RewardRow,
  type ShopItem,
} from '@hunch/scoring';
import { activePerks, type DemoPurchase } from '@hunch/supabase';
import type { Entitlements, Group } from '@hunch/types';
import { toast } from 'sonner';
import { CoinIcon } from '@/components/coin-icon';
import { Button } from '@/components/ui/button';
import { PlayerAvatar } from '@/features/looks/player-avatar';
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
  useToggleLookMutation,
} from '@/lib/data/queries';
import { paymentsAreDemo } from '@/lib/payments/start-purchase';
import { useActiveGroup } from '@/stores/active-group-store';
import { coinCount, formatNaira, shopErrorMessage } from './shop-copy';
import { BadgeList, EarnList, ItemCard, ItemGrid, PriceLabel, ShopSection } from './shop-parts';

const onError = (error: unknown) => toast.error(shopErrorMessage(error));

type PlanCardProps = {
  readonly title: string;
  readonly priceNaira: number;
  readonly perks: readonly string[];
  readonly isHighlighted?: boolean;
  readonly action: React.ReactNode;
};

const PlanCard = ({ title, priceNaira, perks, isHighlighted = false, action }: PlanCardProps) => (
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
    <div className="mt-auto pt-2 [&>button]:w-full">{action}</div>
  </article>
);

type ItemActionProps = {
  readonly item: ShopItem;
  readonly entitlements: Entitlements;
  readonly balance: number;
  readonly group: Group | null;
};

/** The button under a shop item: buy, equip, or why it can't be bought here. */
const ItemAction = ({ item, entitlements, balance, group }: ItemActionProps) => {
  const buy = useBuyItemMutation();
  const toggleLook = useToggleLookMutation();
  const owned = entitlements.ownedItemIds.includes(item.id);
  const cannotAfford = balance < item.price;

  const purchase = (groupId: string | null, success: string) =>
    buy.mutate({ itemId: item.id, groupId }, { onSuccess: () => toast.success(success), onError });

  const buyButton = (groupId: string | null, success: string, suffix = '') => (
    <Button
      onClick={() => purchase(groupId, success)}
      disabled={cannotAfford || buy.isPending}
      aria-label={`Buy ${item.name} for ${item.price} coins${suffix}`}
    >
      <PriceLabel price={item.price} />
      {suffix}
    </Button>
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
          {isWorn ? 'Equipped' : 'Equip'}
        </Button>
      );
    }
    case 'chat':
      return owned ? (
        <Button variant="ghost" disabled>
          Owned, use it in chat
        </Button>
      ) : (
        buyButton(null, `Bought ${item.name}`)
      );
    case 'group': {
      if (group?.kind !== 'private') {
        return (
          <Button variant="ghost" disabled>
            Switch to a private group
          </Button>
        );
      }
      if (activePerks(entitlements, group.id).includes(item.id)) {
        return (
          <Button variant="ghost" disabled>
            Active in {group.name}
          </Button>
        );
      }
      return buyButton(group.id, `${item.name} is on for ${group.name}`, ` for ${group.name}`);
    }
    case 'help':
      return buyButton(null, `Bought ${item.name}`);
    default:
      return null;
  }
};

export const ShopScreen = () => {
  const group = useActiveGroup();
  const { data: entitlements } = useEntitlementsQuery();
  const { data: balance } = useCoinBalanceQuery();
  const { data: rewards } = useRewardsQuery();
  const { data: myPicks } = useMyPicksQuery();
  const purchase = usePurchaseMutation();
  const claim = useClaimRewardMutation();

  if (!entitlements || balance === undefined || !rewards || !myPicks) {
    return <div className="h-64 animate-pulse bg-pitch" aria-busy="true" />;
  }

  const isPrivate = group?.kind === 'private';
  const proGroupName = entitlements.groupProGroupId
    ? entitlements.groupProGroupId === group?.id
      ? group.name
      : 'a group'
    : null;
  const badges = badgesFor({
    matchesPicked: Object.values(myPicks).filter((picks) => Object.keys(picks).length).length,
    streakDays: rewards.streakDays,
    itemsOwned: entitlements.ownedItemIds.length,
  });
  const earnedBadges = badges.filter((badge) => badge.isEarned).length;

  const buyPlan = (request: DemoPurchase, success: string) =>
    purchase.mutate(request, {
      onSuccess: (result) => {
        if (result === 'granted') toast.success(success);
      },
      onError,
    });

  const claimReward = (row: RewardRow) =>
    claim.mutate(row.id, { onSuccess: (coins) => toast.success(`+${coins} coins`), onError });

  const section = (category: ShopItem['category'], title: string, note: string) => (
    <ShopSection title={title} note={note}>
      <ItemGrid>
        {shopItemsIn(category).map((item) => (
          <ItemCard
            key={item.id}
            item={item}
            {...(item.category === 'help'
              ? {
                  detail: `You have ${item.id === 'h-stats' ? entitlements.statsPacks : entitlements.streakShields}`,
                }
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
        <div className="mx-auto grid max-w-[1180px] items-center gap-5 md:grid-cols-[minmax(0,1fr)_auto]">
          <div>
            <h1 className="font-hero text-page leading-none font-extrabold tracking-[-0.015em] italic">
              Coins and Pro
            </h1>
            <p className="mt-2 max-w-[56ch] opacity-85">
              Coins buy fun extras: looks, stickers, gifts and group perks. They can never be staked on picks,
              won from matches or cashed out.
            </p>
            <div className="mt-4 flex items-center gap-3.5">
              <PlayerAvatar initial="Y" size="large" />
              <div>
                <p className="text-title font-bold">
                  <PlayerName name="You" />
                </p>
                <p className="text-small opacity-85">
                  {entitlements.ownedItemIds.length} items · {earnedBadges} badges
                </p>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-3 rounded-xl border-2 border-referee bg-pitch-night px-5 py-3.5">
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

      <div className="mx-auto max-w-[1180px] px-4 pt-6 pb-24 sm:px-6">
        <div className="grid gap-3.5 md:grid-cols-2">
          <PlanCard
            title={PLANS.pro.name}
            priceNaira={PLANS.pro.priceNaira}
            perks={PLANS.pro.perks}
            isHighlighted
            action={
              entitlements.isPro ? (
                <Button
                  variant="ghost"
                  onClick={() => buyPlan({ kind: 'cancel_pro' }, 'Hunch Pro cancelled')}
                  disabled={purchase.isPending}
                >
                  Your plan · Cancel
                </Button>
              ) : (
                <Button
                  onClick={() =>
                    buyPlan(
                      { kind: 'pro' },
                      `Hunch Pro is on. 600 coins added${paymentsAreDemo ? ' (demo)' : ''}`,
                    )
                  }
                  disabled={purchase.isPending}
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
            action={
              proGroupName ? (
                <Button
                  variant="ghost"
                  onClick={() => buyPlan({ kind: 'cancel_group_pro' }, 'Group Pro cancelled')}
                  disabled={purchase.isPending}
                >
                  Active for {proGroupName} · Cancel
                </Button>
              ) : isPrivate ? (
                <Button
                  onClick={() =>
                    buyPlan(
                      { kind: 'group_pro', groupId: group.id },
                      `Group Pro is on for ${group.name}${paymentsAreDemo ? ' (demo)' : ''}`,
                    )
                  }
                  disabled={purchase.isPending}
                >
                  Start for {group.name}
                </Button>
              ) : (
                <Button variant="ghost" disabled>
                  Switch to a private group first
                </Button>
              )
            }
          />
        </div>

        <ShopSection title="Top up coins">
          <ItemGrid>
            {COIN_PACKS.map((pack) => {
              const bonus = coinPackBonusPercent(pack.coins, pack.priceNaira);
              return (
                <article
                  key={pack.id}
                  className="flex flex-col gap-2 rounded-lg border border-line bg-surface p-3.5"
                >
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
                    disabled={purchase.isPending}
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

        <ShopSection title="Earn coins">
          <EarnList rows={rewards.rows} isClaiming={claim.isPending} onClaim={claimReward} />
        </ShopSection>

        <ShopSection title="Badges">
          <BadgeList badges={badges} />
        </ShopSection>

        {section('look', 'Looks', 'Equip one of each: frame, name colour, crest style and slip theme.')}
        {section('chat', 'Chat packs', 'Stickers show up above the message box in private group chats.')}

        <ShopSection title="Gifts">
          <p className="text-small text-mute">
            Send from a private group chat with the Gift button.{' '}
            {GIFTS.map((gift) => `${gift.name}: ${gift.price} coins`).join(' · ')}.
          </p>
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
