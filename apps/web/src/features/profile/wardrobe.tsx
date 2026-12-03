'use client';

import {
  HAIR_COLOURS,
  HAIR_STYLES,
  SKIN_TONES,
  wearPiecesIn,
  type Outfit,
  type OutfitKey,
  type WearPiece,
  type WearSlot,
} from '@hunch/scoring';
import { Check, Lock } from 'lucide-react';
import type { ReactNode } from 'react';
import { CoinIcon } from '@/components/coin-icon';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { cn } from '@/lib/cn';
import { AvatarFigure, type AvatarCrop } from './avatar-figure';

const SLOT_TABS: readonly { readonly slot: WearSlot; readonly label: string; readonly crop: AvatarCrop }[] = [
  { slot: 'top', label: 'Tops', crop: 'top' },
  { slot: 'bottom', label: 'Bottoms', crop: 'bottom' },
  { slot: 'boots', label: 'Boots', crop: 'feet' },
  { slot: 'extra', label: 'Extras', crop: 'upper' },
  { slot: 'backdrop', label: 'Backdrops', crop: 'full' },
];

type WardrobeProps = {
  readonly outfit: Outfit;
  readonly ownedItemIds: readonly string[];
  readonly clubColour: string;
  readonly onTry: (key: OutfitKey, value: string) => void;
};

/**
 * The dressing room. Every tile shows the player's own character wearing that
 * piece. Paid pieces can be tried on freely; they're bought when the look is saved.
 */
export const Wardrobe = ({ outfit, ownedItemIds, clubColour, onTry }: WardrobeProps) => (
  <Tabs defaultValue="body">
    <TabsList
      aria-label="Wardrobe"
      className="-mx-4 flex-nowrap overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0"
    >
      <TabsTrigger value="body" className="shrink-0">
        You
      </TabsTrigger>
      {SLOT_TABS.map((tab) => (
        <TabsTrigger key={tab.slot} value={tab.slot} className="shrink-0">
          {tab.label}
        </TabsTrigger>
      ))}
    </TabsList>

    <TabsContent value="body" className="grid gap-6">
      <SwatchRow
        title="Skin tone"
        options={SKIN_TONES}
        value={outfit.skin}
        onPick={(id) => onTry('skin', id)}
      />
      <div>
        <h3 className="text-small font-semibold">Hair</h3>
        <TileGrid>
          {HAIR_STYLES.map((style) => (
            <Tile
              key={style.id}
              isWorn={outfit.hair === style.id}
              title={style.name}
              note="Free"
              onClick={() => onTry('hair', style.id)}
              art={
                <AvatarFigure outfit={{ ...outfit, hair: style.id }} clubColour={clubColour} crop="head" />
              }
            />
          ))}
        </TileGrid>
      </div>
      <SwatchRow
        title="Hair colour"
        options={HAIR_COLOURS}
        value={outfit.hairColour}
        onPick={(id) => onTry('hairColour', id)}
      />
    </TabsContent>

    {SLOT_TABS.map((tab) => (
      <TabsContent key={tab.slot} value={tab.slot}>
        <TileGrid>
          {wearPiecesIn(tab.slot).map((piece) => (
            <Tile
              key={piece.id}
              isWorn={outfit[tab.slot] === piece.id}
              title={piece.name}
              note={<PieceNote piece={piece} isOwned={ownedItemIds.includes(piece.id)} />}
              isLocked={piece.price > 0 && !ownedItemIds.includes(piece.id)}
              onClick={() => onTry(tab.slot, piece.id)}
              art={
                <AvatarFigure
                  outfit={{ ...outfit, [tab.slot]: piece.id }}
                  clubColour={clubColour}
                  crop={tab.crop}
                />
              }
            />
          ))}
        </TileGrid>
      </TabsContent>
    ))}
  </Tabs>
);

const PieceNote = ({ piece, isOwned }: { readonly piece: WearPiece; readonly isOwned: boolean }) => {
  if (piece.price === 0) return 'Free';
  if (isOwned) return 'Owned';
  return (
    <span className="inline-flex items-center gap-1 font-semibold text-ink tabular-nums">
      <CoinIcon className="size-4" />
      {piece.price}
    </span>
  );
};

const TileGrid = ({ children }: { readonly children: ReactNode }) => (
  <div className="mt-2 grid grid-cols-3 gap-2 sm:gap-3 xl:grid-cols-4">{children}</div>
);

type TileProps = {
  readonly isWorn: boolean;
  readonly title: string;
  readonly note: ReactNode;
  readonly art: ReactNode;
  readonly isLocked?: boolean;
  readonly onClick: () => void;
};

/** A big picture of the piece on the character, its name in bold, and what it costs underneath. */
const Tile = ({ isWorn, title, note, art, isLocked = false, onClick }: TileProps) => (
  <button
    type="button"
    aria-pressed={isWorn}
    onClick={onClick}
    className={cn(
      'group flex flex-col overflow-hidden rounded-xl border-2 bg-surface text-left transition-[border-color,transform,box-shadow] duration-150 active:scale-[0.97]',
      isWorn ? 'border-pick shadow-card' : 'border-line hover:border-ink/25',
    )}
  >
    <span className="relative block aspect-square overflow-hidden bg-soft">
      <span className="block size-full transition-transform duration-200 group-hover:scale-[1.04] [&>svg]:size-full">
        {art}
      </span>
      {isWorn ? (
        <span className="absolute top-2 right-2 grid size-6 place-items-center rounded-full bg-pick text-pick-ink">
          <Check aria-hidden="true" className="size-4" strokeWidth={3} />
        </span>
      ) : isLocked ? (
        <span className="absolute top-2 right-2 grid size-6 place-items-center rounded-full bg-contrast/75 text-contrast-ink">
          <Lock aria-hidden="true" className="size-3.5" />
          <span className="sr-only">Not owned yet</span>
        </span>
      ) : null}
    </span>
    <span className="block px-2.5 pt-2 pb-2.5 sm:px-3 sm:pt-2.5 sm:pb-3">
      <span className="block text-caption leading-tight font-bold sm:text-small">{title}</span>
      <span className="mt-0.5 block text-caption text-mute">{note}</span>
    </span>
  </button>
);

type SwatchRowProps = {
  readonly title: string;
  readonly options: readonly { readonly id: string; readonly colour: string }[];
  readonly value: string;
  readonly onPick: (id: string) => void;
};

const SwatchRow = ({ title, options, value, onPick }: SwatchRowProps) => (
  <div>
    <h3 className="text-small font-semibold">{title}</h3>
    <div role="radiogroup" aria-label={title} className="mt-2 flex flex-wrap gap-2.5">
      {options.map((option, index) => (
        <button
          key={option.id}
          type="button"
          role="radio"
          aria-checked={value === option.id}
          aria-label={`${title} ${index + 1}`}
          onClick={() => onPick(option.id)}
          className={cn(
            'grid size-11 place-items-center rounded-full border-2 transition-transform duration-150 active:scale-[0.94]',
            value === option.id ? 'border-pick' : 'border-transparent',
          )}
        >
          <span
            className="block size-8 rounded-full ring-1 ring-black/10"
            style={{ backgroundColor: option.colour }}
          />
        </button>
      ))}
    </div>
  </div>
);
