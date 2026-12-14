'use client';

import type { ShopItem } from '@hunch/scoring';
import Link from 'next/link';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Modal } from '@/components/ui/dialog';
import { useBuyItemMutation, useCoinBalanceQuery, useEntitlementsQuery } from '@/lib/data/queries';
import { shopErrorMessage } from './shop-copy';
import { PriceLabel } from './shop-parts';
import { LocalStickerArt } from '@/features/stickers/local-sticker-art';

type StickerPack = Extract<ShopItem, { category: 'chat' }>;

/** Every sticker in a pack, and the button that buys it. */
export const StickerPackModal = ({
  pack,
  onClose,
}: {
  readonly pack: StickerPack | null;
  readonly onClose: () => void;
}) => {
  const buy = useBuyItemMutation();
  const { data: balance = 0 } = useCoinBalanceQuery();
  const { data: entitlements } = useEntitlementsQuery();
  if (!pack) return null;
  const owned = entitlements?.ownedItemIds.includes(pack.id) ?? false;
  const shortfall = pack.price - balance;

  return (
    <Modal
      open
      onOpenChange={(open) => (open ? undefined : onClose())}
      title={pack.name}
      description={`${pack.stickers.length} stickers for your chats.`}
    >
      <ul className="grid grid-cols-3 gap-3">
        {pack.stickers.map((sticker) => (
          <li key={sticker} className="grid place-items-center rounded-xl bg-soft p-2">
            <div role="img" aria-label={sticker}>
              <LocalStickerArt sticker={sticker} className="size-20" />
            </div>
          </li>
        ))}
      </ul>
      {owned ? (
        <p className="mt-4 text-small font-semibold text-mute">Owned. Use them in chat.</p>
      ) : (
        <>
          <Button
            size="lg"
            className="mt-4 w-full"
            disabled={shortfall > 0 || buy.isPending}
            aria-label={`Buy ${pack.name} for ${pack.price} coins`}
            onClick={() =>
              buy.mutate(
                { itemId: pack.id, groupId: null },
                {
                  onSuccess: () => toast.success(`Bought ${pack.name}`),
                  onError: (error) => toast.error(shopErrorMessage(error)),
                },
              )
            }
          >
            Buy for <PriceLabel price={pack.price} />
          </Button>
          {shortfall > 0 ? (
            <p className="mt-2 text-small text-mute">
              You need {shortfall} more coins.{' '}
              <Link href="/missions" className="font-semibold text-ink underline underline-offset-2">
                Earn some
              </Link>
            </p>
          ) : null}
        </>
      )}
    </Modal>
  );
};
