'use client';

import {
  sameOutfit,
  toggleExtra,
  unownedPieces,
  type Outfit,
  type OutfitChoiceKey,
} from '@hunch/scoring';
import { Undo2, X } from 'lucide-react';
import { Dialog } from 'radix-ui';
import Link from 'next/link';
import { toast } from 'sonner';
import { CoinIcon } from '@/components/coin-icon';
import { Button } from '@/components/ui/button';
import { coinCount, shopErrorMessage } from '@/features/shop/shop-copy';
import { useBuyWearMutation, useSaveOutfitMutation } from '@/lib/data/queries';
import { AvatarFigure } from './avatar-figure';
import { KitNumberField } from './kit-number-field';
import { Wardrobe } from './wardrobe';

type DressUpEditorProps = {
  readonly open: boolean;
  /** Closing throws away any look that wasn't saved. */
  readonly onClose: () => void;
  readonly saved: Outfit;
  readonly outfit: Outfit;
  readonly onChange: (outfit: Outfit) => void;
  readonly clubColour: string;
  readonly clubName: string | null;
  readonly ownedItemIds: readonly string[];
  readonly balance: number;
};

/**
 * The dressing room. Fills the screen on a phone and floats as a big card on
 * wider screens. The character stays in view while the wardrobe scrolls.
 */
export const DressUpEditor = ({
  open,
  onClose,
  saved,
  outfit,
  onChange,
  clubColour,
  clubName,
  ownedItemIds,
  balance,
}: DressUpEditorProps) => {
  const buy = useBuyWearMutation();
  const save = useSaveOutfitMutation();
  const isBusy = buy.isPending || save.isPending;
  const isChanged = !sameOutfit(saved, outfit);
  const toBuy = unownedPieces(outfit, ownedItemIds);
  const cost = toBuy.reduce((sum, piece) => sum + piece.price, 0);
  const shortBy = cost - balance;

  const saveLook = async () => {
    try {
      if (toBuy.length) await buy.mutateAsync(toBuy.map((piece) => piece.id));
      await save.mutateAsync(outfit);
      toast.success(toBuy.length ? 'Bought and wearing it. Looking sharp.' : 'Look saved.');
      onClose();
    } catch (error) {
      toast.error(shopErrorMessage(error));
    }
  };

  return (
    <Dialog.Root open={open} onOpenChange={(next) => (next ? undefined : onClose())}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-pitch-night/60" />
        <Dialog.Content
          aria-describedby={undefined}
          className="fixed inset-0 z-50 flex flex-col overflow-hidden bg-pitch-night text-chalk sm:inset-auto sm:top-1/2 sm:left-1/2 sm:h-[min(46rem,92dvh)] sm:w-[min(62rem,94vw)] sm:-translate-1/2 sm:rounded-2xl sm:shadow-float"
        >
          <header className="flex items-center gap-2 px-3 pt-[max(0.75rem,env(safe-area-inset-top))] pb-2 sm:px-4 sm:pt-3">
            <Dialog.Close
              aria-label="Close"
              className="grid size-11 shrink-0 place-items-center rounded-full bg-chalk/10 hover:bg-chalk/20"
            >
              <X aria-hidden="true" className="size-5" />
            </Dialog.Close>
            <Dialog.Title className="min-w-0 flex-1 truncate px-1 font-display text-title font-bold">
              Dress up
            </Dialog.Title>
            {isChanged ? (
              <Button
                variant="ghost"
                size="md"
                aria-label="Undo changes"
                className="border-chalk/30 px-3 text-chalk hover:bg-chalk/10"
                disabled={isBusy}
                onClick={() => onChange(saved)}
              >
                <Undo2 aria-hidden="true" />
                <span className="max-sm:sr-only">Undo</span>
              </Button>
            ) : null}
            {shortBy > 0 ? (
              <Button asChild className="bg-chalk text-pitch-night hover:bg-chalk/90">
                <Link href="/shop">Get {coinCount.format(shortBy)} more coins</Link>
              </Button>
            ) : (
              <Button
                className="bg-chalk text-pitch-night hover:bg-chalk/90"
                disabled={!isChanged || isBusy}
                onClick={() => void saveLook()}
              >
                {isBusy ? (
                  'Saving…'
                ) : toBuy.length ? (
                  <>
                    Buy · <CoinIcon className="size-5" />
                    <span className="tabular-nums">{coinCount.format(cost)}</span>
                  </>
                ) : (
                  'Save'
                )}
              </Button>
            )}
          </header>

          <div className="flex min-h-0 flex-1 flex-col sm:flex-row">
            <div className="flex h-[34dvh] shrink-0 flex-col items-center justify-center gap-3 px-4 pb-3 sm:h-auto sm:w-[19rem] sm:justify-start sm:pt-2">
              <div className="aspect-[4/5] h-full max-h-full overflow-hidden rounded-2xl bg-pitch ring-1 ring-chalk/15 sm:h-auto sm:w-full">
                <AvatarFigure
                  outfit={outfit}
                  clubColour={clubColour}
                  clubName={clubName}
                  className="size-full"
                  label="Your character"
                />
              </div>
              <div className="hidden w-full text-small sm:block" aria-live="polite">
                {toBuy.length ? (
                  <>
                    <p className="font-bold">
                      Trying on {toBuy.length === 1 ? '1 new piece' : `${toBuy.length} new pieces`}
                    </p>
                    <ul className="mt-1 text-caption text-chalk/70">
                      {toBuy.map((piece) => (
                        <li key={piece.id} className="flex justify-between gap-2">
                          <span className="truncate">{piece.name}</span>
                          <span className="tabular-nums">{piece.price}</span>
                        </li>
                      ))}
                    </ul>
                  </>
                ) : (
                  <p className="text-chalk/70">
                    {isChanged ? 'New look, not saved yet.' : 'This is what friends see.'}
                  </p>
                )}
              </div>
            </div>

            <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain rounded-t-3xl bg-surface p-4 pb-[max(1.5rem,env(safe-area-inset-bottom))] text-ink sm:m-3 sm:ml-0 sm:rounded-2xl sm:p-5">
              <p className="mb-4 text-small text-mute">
                Tap anything to try it on. Paid pieces are bought when you save.
              </p>
              <div className="grid gap-5">
                <KitNumberField
                  value={outfit.kitNumber}
                  onChange={(kitNumber) => onChange({ ...outfit, kitNumber })}
                />
                <Wardrobe
                  outfit={outfit}
                  ownedItemIds={ownedItemIds}
                  clubColour={clubColour}
                  onTry={(key: OutfitChoiceKey, value: string) => onChange({ ...outfit, [key]: value })}
                  onToggleExtra={(id: string) => onChange({ ...outfit, extras: toggleExtra(outfit.extras, id) })}
                />
              </div>
            </div>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
};
