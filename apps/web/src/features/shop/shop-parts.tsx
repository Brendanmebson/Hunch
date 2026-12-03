'use client';

import type { Badge, RewardRow, ShopItem } from '@hunch/scoring';
import { useId, type ReactNode } from 'react';
import { CoinIcon } from '@/components/coin-icon';
import { BadgeMedal, ItemArt } from '@/components/shop-art';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/cn';

export const ShopSection = ({
  title,
  note,
  children,
}: {
  readonly title: string;
  readonly note?: string;
  readonly children: ReactNode;
}) => {
  const headingId = useId();
  return (
    <section className="mt-9" aria-labelledby={headingId}>
      <h2 id={headingId} className="font-display text-heading font-bold">
        {title}
      </h2>
      {note ? <p className="mt-1 max-w-[60ch] text-caption text-mute">{note}</p> : null}
      <div className="mt-3">{children}</div>
    </section>
  );
};

export const PriceLabel = ({ price }: { readonly price: number }) => (
  <>
    <CoinIcon className="size-5" />
    <span className="tabular-nums">{price}</span>
  </>
);

/** A tile for an item's picture: the same height whether it's a drawing or a look preview. */
export const ArtTile = ({ children }: { readonly children: ReactNode }) => (
  <div className="grid h-16 place-items-center rounded-lg bg-soft">{children}</div>
);

/** A small picture of what a look does, drawn with the look itself; everything else has its own drawing. */
const ItemPicture = ({ item }: { readonly item: ShopItem }) => {
  if (item.category !== 'look') {
    return (
      <ArtTile>
        <ItemArt id={item.id} />
      </ArtTile>
    );
  }
  const base = 'grid h-16 place-items-center rounded-lg text-small font-bold';
  switch (item.slot) {
    case 'frame':
      return (
        <div className={cn(base, 'bg-soft')}>
          <span
            className={cn(
              'grid size-8.5 place-items-center rounded-full border-3 font-display font-bold',
              item.id === 'fr-chalk'
                ? 'border-dashed bg-pitch-deep text-chalk'
                : 'bg-referee text-referee-ink',
            )}
            style={{ borderColor: item.value }}
          >
            Y
          </span>
        </div>
      );
    case 'name':
      return (
        <div
          className={cn(base, 'bg-soft text-title')}
          style={{ color: `light-dark(${item.value}, ${item.onDark ?? item.value})` }}
        >
          You
        </div>
      );
    case 'theme':
      return (
        <div className={cn(base, 'text-white')} style={{ backgroundColor: item.value }}>
          Hunch Slip
        </div>
      );
    case 'crest':
      return (
        <div className={cn(base, 'bg-soft')}>
          <span
            className="grid size-8.5 place-items-center rounded-full font-display text-micro text-white [text-shadow:0_1px_2px_rgb(0_0_0/0.7)]"
            style={{ background: 'repeating-linear-gradient(90deg,#c8102e 0 5px,#e58594 5px 10px)' }}
          >
            LIV
          </span>
        </div>
      );
    default:
      return null;
  }
};

type ItemCardProps = {
  readonly item: ShopItem;
  readonly detail?: string;
  readonly action: ReactNode;
};

export const ItemCard = ({ item, detail, action }: ItemCardProps) => (
  <article className="flex flex-col gap-2 rounded-lg border border-line bg-surface p-3.5">
    <ItemPicture item={item} />
    <h3 className="font-display text-title font-bold">{item.name}</h3>
    <p className="text-small text-mute">{item.description}</p>
    {detail ? <p className="text-small text-mute">{detail}</p> : null}
    <div className="mt-auto pt-1 [&>button]:w-full">{action}</div>
  </article>
);

export const ItemGrid = ({ children }: { readonly children: ReactNode }) => (
  <div className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,15.5rem),1fr))] gap-3">{children}</div>
);

type EarnListProps = {
  readonly rows: readonly RewardRow[];
  readonly isClaiming: boolean;
  readonly onClaim: (row: RewardRow) => void;
};

const STATUS_TEXT: Record<RewardRow['status'], string> = {
  available: '',
  claimed: 'Claimed',
  not_yet: 'Not yet',
  locked: 'Locked',
};

export const EarnList = ({ rows, isClaiming, onClaim }: EarnListProps) => (
  <ul className="grid gap-2">
    {rows.map((row) => (
      <li
        key={row.id}
        className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-lg border border-line bg-surface px-3.5 py-3"
      >
        <div className="min-w-0">
          <b className="block break-words">{row.title}</b>
          <span className="text-small text-mute">{row.detail}</span>
        </div>
        {row.status === 'available' ? (
          <Button
            onClick={() => onClaim(row)}
            disabled={isClaiming}
            aria-label={`Claim ${row.coins} coins: ${row.title}`}
          >
            <CoinIcon className="size-5" />+{row.coins}
          </Button>
        ) : (
          <span className="text-small whitespace-nowrap text-mute">
            {row.note ?? STATUS_TEXT[row.status]}
          </span>
        )}
      </li>
    ))}
  </ul>
);

/** A row of large badge tiles, scrolled sideways: medal on top, name in bold, what it's for underneath. */
export const BadgeList = ({ badges }: { readonly badges: readonly Badge[] }) => (
  <ul className="-mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto scroll-px-4 px-4 pb-2 sm:mx-0 sm:scroll-px-0 sm:px-0">
    {badges.map((badge) => (
      <li
        key={badge.id}
        className={cn(
          'flex w-44 shrink-0 snap-start flex-col overflow-hidden rounded-xl border sm:w-52',
          badge.isEarned ? 'border-referee bg-surface' : 'border-line bg-surface',
        )}
      >
        <div
          className={cn(
            'relative grid h-36 place-items-center sm:h-44',
            badge.isEarned ? 'bg-referee/20' : 'bg-soft',
          )}
        >
          <BadgeMedal badgeId={badge.id} isEarned={badge.isEarned} className="size-24 sm:size-28" />
          <span
            className={cn(
              'absolute top-2.5 right-2.5 rounded-full px-2 py-0.5 text-caption font-semibold',
              badge.isEarned ? 'bg-referee text-referee-ink' : 'bg-surface text-mute tabular-nums',
            )}
          >
            {badge.isEarned ? 'Earned' : `${badge.progress}/${badge.target}`}
          </span>
        </div>
        <div className="flex flex-1 flex-col p-3.5">
          <p className="font-display text-title leading-tight font-bold">{badge.title}</p>
          <p className="mt-1 text-small text-mute">{badge.goal}</p>
          {badge.isEarned ? null : (
            <div className="mt-auto pt-3">
              <div
                role="progressbar"
                aria-label={`${badge.title} progress`}
                aria-valuemin={0}
                aria-valuemax={badge.target}
                aria-valuenow={badge.progress}
                className="h-1.5 overflow-hidden rounded-full bg-soft"
              >
                <div
                  className="h-full rounded-full bg-pitch"
                  style={{ width: `${(badge.progress / badge.target) * 100}%` }}
                />
              </div>
            </div>
          )}
        </div>
      </li>
    ))}
  </ul>
);
