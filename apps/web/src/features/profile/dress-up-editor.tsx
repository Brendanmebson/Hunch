'use client';

import { sameOutfit, toggleExtra, unownedPieces, type Outfit, type OutfitChoiceKey } from '@hunch/scoring';
import { Redo2, Undo2, X } from 'lucide-react';
import { Dialog } from 'radix-ui';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { CoinIcon } from '@/components/coin-icon';
import { Button } from '@/components/ui/button';
import { coinCount, shopErrorMessage } from '@/features/shop/shop-copy';
import { useOpenTopUp } from '@/features/shop/top-up-store';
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
  const [past, setPast] = useState<readonly Outfit[]>([]);
  const [future, setFuture] = useState<readonly Outfit[]>([]);
  useEffect(() => {
    if (!open) {
      setPast([]);
      setFuture([]);
    }
  }, [open]);
  const change = (next: Outfit) => {
    setPast((list) => [...list, outfit]);
    setFuture([]);
    onChange(next);
  };
  const undo = () => {
    const previous = past[past.length - 1];
    if (!previous) return;
    setPast(past.slice(0, -1));
    setFuture((list) => [outfit, ...list]);
    onChange(previous);
  };
  const redo = () => {
    const next = future[0];
    if (!next) return;
    setFuture(future.slice(1));
    setPast((list) => [...list, outfit]);
    onChange(next);
  };
  const openTopUp = useOpenTopUp();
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

  const saveControl =
    shortBy > 0 ? (
      <Button className="bg-chalk text-pitch-night hover:bg-chalk/90" onClick={() => openTopUp(shortBy)}>
        Get {coinCount.format(shortBy)} more coins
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
    );

  return (
    <Dialog.Root open={open} onOpenChange={(next) => (next ? undefined : onClose())}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-pitch-night/60" />
        <Dialog.Content
          aria-describedby={undefined}
          className="fixed inset-0 z-50 flex flex-col overflow-hidden bg-black text-chalk sm:inset-auto sm:top-1/2 sm:left-1/2 sm:h-[min(46rem,92dvh)] sm:w-[min(60rem,94vw)] sm:-translate-1/2 sm:rounded-2xl sm:shadow-float"
        >
          <Dialog.Title className="sr-only">Dress up</Dialog.Title>
          <div className="flex min-h-0 flex-1 flex-col sm:flex-row">
            <div className="relative flex h-[40dvh] shrink-0 items-center justify-center bg-gradient-to-b from-[#2a2a2a] to-[#161616] px-4 pt-[max(4.5rem,calc(env(safe-area-inset-top)+3.75rem))] pb-3 sm:h-auto sm:w-[22rem] sm:shrink-0 sm:px-6 sm:pt-16 sm:pb-16">
              <Dialog.Close
                aria-label="Close"
                className="absolute top-[max(0.75rem,env(safe-area-inset-top))] left-3 grid size-11 place-items-center rounded-full bg-black/50 hover:bg-black/70"
              >
                <X aria-hidden="true" className="size-6" />
              </Dialog.Close>
              <div className="absolute top-[max(0.75rem,env(safe-area-inset-top))] right-3 flex gap-2 sm:hidden">
                {saveControl}
              </div>
              <div className="aspect-[4/5] h-full max-h-full max-w-full overflow-hidden rounded-2xl bg-pitch ring-1 ring-chalk/15 sm:aspect-auto sm:size-full">
                <AvatarFigure
                  outfit={outfit}
                  clubColour={clubColour}
                  clubName={clubName}
                  className="size-full"
                  label="Your character"
                />
              </div>
              <div className="absolute bottom-3 left-3 flex overflow-hidden rounded-full bg-black/50">
                <button
                  type="button"
                  aria-label="Undo"
                  disabled={!past.length || isBusy}
                  onClick={undo}
                  className="grid size-11 place-items-center hover:bg-white/10 disabled:opacity-35"
                >
                  <Undo2 aria-hidden="true" className="size-5" />
                </button>
                <button
                  type="button"
                  aria-label="Redo"
                  disabled={!future.length || isBusy}
                  onClick={redo}
                  className="grid size-11 place-items-center hover:bg-white/10 disabled:opacity-35"
                >
                  <Redo2 aria-hidden="true" className="size-5" />
                </button>
              </div>
            </div>

            <div className="flex min-h-0 flex-1 flex-col rounded-t-3xl bg-[#121212] sm:rounded-none">
              <div
                className="hidden items-center gap-3 border-b border-chalk/15 p-3 sm:flex"
                aria-live="polite"
              >
                <p className="min-w-0 flex-1 text-small text-chalk/70">
                  {toBuy.length
                    ? `Trying on ${toBuy.length === 1 ? '1 new piece' : `${toBuy.length} new pieces`}: ${toBuy.map((p) => p.name).join(', ')}`
                    : isChanged
                      ? 'New look, not saved yet.'
                      : 'This is what friends see.'}
                </p>
                <div className="flex gap-2">{saveControl}</div>
              </div>
              <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 pb-[max(1.5rem,env(safe-area-inset-bottom))] sm:px-5">
                <div className="grid gap-5 pt-0">
                  <Wardrobe
                    outfit={outfit}
                    ownedItemIds={ownedItemIds}
                    clubColour={clubColour}
                    onTry={(key: OutfitChoiceKey, value: string) => change({ ...outfit, [key]: value })}
                    onToggleExtra={(id: string) =>
                      change({ ...outfit, extras: toggleExtra(outfit.extras, id) })
                    }
                    extraTop={
                      <KitNumberField
                        value={outfit.kitNumber}
                        onChange={(kitNumber) => change({ ...outfit, kitNumber })}
                      />
                    }
                  />
                </div>
              </div>
            </div>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
};
