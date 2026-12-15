'use client';

import {
  BODIES,
  CHARACTER_FEATURES,
  HAIR_COLOURS,
  HAIR_STYLES,
  SKIN_TONES,
  toggleExtra,
  wearPiecesIn,
  type FeatureKey,
  type Outfit,
  type OutfitChoiceKey,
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
  { slot: 'extra', label: 'Accessories', crop: 'upper' },
  { slot: 'backdrop', label: 'Backdrops', crop: 'full' },
];

type FeatureSection = {
  readonly key: FeatureKey;
  readonly title: string;
  readonly crop: AvatarCrop;
};

const FACE_SECTIONS: readonly FeatureSection[] = [
  { key: 'face', title: 'Face shape', crop: 'head' },
  { key: 'eyes', title: 'Eyes', crop: 'face' },
  { key: 'brows', title: 'Eyebrows', crop: 'face' },
  { key: 'nose', title: 'Nose', crop: 'face' },
  { key: 'mouth', title: 'Mouth', crop: 'face' },
  { key: 'ears', title: 'Ears', crop: 'head' },
  { key: 'earrings', title: 'Earrings', crop: 'head' },
];

const POSE_SECTION: FeatureSection = { key: 'pose', title: 'Pose', crop: 'full' };

const FIT_SECTIONS: readonly FeatureSection[] = [
  { key: 'sleeves', title: 'Sleeves', crop: 'top' },
  { key: 'tuck', title: 'Shirt', crop: 'top' },
];

/** Eye colours as swatches; the character draws its own shade of each. */
const EYE_SWATCHES = CHARACTER_FEATURES.eyeColour.map((option, index) => ({
  id: option.id,
  colour: ['#6b4024', '#2f1b10', '#8a6a2c', '#c07a1a', '#3f7f4c', '#3b72ad', '#728390'][index] ?? '#6b4024',
}));

type WardrobeProps = {
  readonly outfit: Outfit;
  readonly ownedItemIds: readonly string[];
  readonly clubColour: string;
  readonly onTry: (key: OutfitChoiceKey, value: string) => void;
  readonly onToggleExtra: (id: string) => void;
};

/**
 * The dressing room. Every tile shows the player's own character wearing that
 * piece. Paid pieces can be tried on freely; they're bought when the look is saved.
 */
export const Wardrobe = ({ outfit, ownedItemIds, clubColour, onTry, onToggleExtra }: WardrobeProps) => (
  <Tabs defaultValue="body">
    <TabsList
      aria-label="Wardrobe"
      className="-mx-4 flex-nowrap overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0"
    >
      <TabsTrigger value="body" className="shrink-0">
        You
      </TabsTrigger>
      <TabsTrigger value="face" className="shrink-0">
        Face
      </TabsTrigger>
      {SLOT_TABS.map((tab) => (
        <TabsTrigger key={tab.slot} value={tab.slot} className="shrink-0">
          {tab.label}
        </TabsTrigger>
      ))}
    </TabsList>

    <TabsContent value="body" className="grid gap-6">
      <div>
        <h3 className="text-small font-semibold">Character</h3>
        <TileGrid>
          {BODIES.map((body) => (
            <Tile
              key={body.id}
              isWorn={outfit.body === body.id}
              title={body.name}
              note="Free"
              onClick={() => onTry('body', body.id)}
              art={
                <AvatarFigure outfit={{ ...outfit, body: body.id }} clubColour={clubColour} crop="upper" />
              }
            />
          ))}
        </TileGrid>
      </div>
      <FeatureTiles section={POSE_SECTION} outfit={outfit} clubColour={clubColour} onTry={onTry} />
      <SwatchRow
        title="Skin tone"
        options={SKIN_TONES}
        value={outfit.skin}
        onPick={(id) => onTry('skin', id)}
      />
      <div>
        <h3 className="text-small font-semibold">Hair</h3>
        <TileGrid>
          {HAIR_STYLES.map((style) => {
            const isOwned = ownedItemIds.includes(style.id);
            return (
              <Tile
                key={style.id}
                isWorn={outfit.hair === style.id}
                title={style.name}
                note={<PriceNote price={style.price} isOwned={isOwned} />}
                isLocked={style.price > 0 && !isOwned}
                onClick={() => onTry('hair', style.id)}
                art={
                  <AvatarFigure outfit={{ ...outfit, hair: style.id }} clubColour={clubColour} crop="head" />
                }
              />
            );
          })}
        </TileGrid>
      </div>
      <SwatchRow
        title="Hair colour"
        options={HAIR_COLOURS}
        value={outfit.hairColour}
        onPick={(id) => onTry('hairColour', id)}
      />
    </TabsContent>

    <TabsContent value="face" className="grid gap-6">
      <SwatchRow
        title="Eye colour"
        options={EYE_SWATCHES}
        value={outfit.eyeColour}
        onPick={(id) => onTry('eyeColour', id)}
      />
      {FACE_SECTIONS.filter((section) => section.key !== 'earrings' || outfit.body === 'bd-female').map(
        (section) => (
          <FeatureTiles
            key={section.key}
            section={section}
            outfit={outfit}
            clubColour={clubColour}
            onTry={onTry}
          />
        ),
      )}
    </TabsContent>

    {SLOT_TABS.map((tab) => (
      <TabsContent key={tab.slot} value={tab.slot}>
        {tab.slot === 'top' ? (
          <div className="mb-6 grid gap-6">
            {FIT_SECTIONS.map((section) => (
              <FeatureTiles
                key={section.key}
                section={section}
                outfit={outfit}
                clubColour={clubColour}
                onTry={onTry}
              />
            ))}
          </div>
        ) : null}
        {tab.slot === 'extra' ? (
          <p className="mb-1 text-caption text-mute">
            Wear as many as you like, one per spot. Picking a hat swaps out a headband, and so on.
          </p>
        ) : null}
        <TileGrid>
          {wearPiecesIn(tab.slot).map((piece) => {
            const isOwned = ownedItemIds.includes(piece.id);
            const isWorn = isWearing(outfit, tab.slot, piece.id);
            const preview =
              tab.slot === 'extra'
                ? { ...outfit, extras: toggleExtra(outfit.extras, piece.id) }
                : { ...outfit, [tab.slot]: piece.id };
            return (
              <Tile
                key={piece.id}
                isWorn={isWorn}
                title={piece.name}
                note={<PriceNote price={piece.price} isOwned={isOwned} />}
                isLocked={piece.price > 0 && !isOwned}
                onClick={() => (tab.slot === 'extra' ? onToggleExtra(piece.id) : onTry(tab.slot, piece.id))}
                art={
                  <AvatarFigure
                    outfit={preview}
                    clubColour={clubColour}
                    // Capes, wings and trophies are only worth seeing whole.
                    crop={piece.zone === 'hand' || piece.zone === 'back' ? 'full' : tab.crop}
                  />
                }
              />
            );
          })}
        </TileGrid>
      </TabsContent>
    ))}
  </Tabs>
);

/** One free choice about the face or the fit, each option shown on the player's own character. */
const FeatureTiles = ({
  section,
  outfit,
  clubColour,
  onTry,
}: {
  readonly section: FeatureSection;
  readonly outfit: Outfit;
  readonly clubColour: string;
  readonly onTry: WardrobeProps['onTry'];
}) => (
  <div>
    <h3 className="text-small font-semibold">{section.title}</h3>
    <TileGrid>
      {CHARACTER_FEATURES[section.key].map((option) => (
        <Tile
          key={option.id}
          isWorn={outfit[section.key] === option.id}
          title={option.name}
          note="Free"
          onClick={() => onTry(section.key, option.id)}
          art={
            <AvatarFigure
              outfit={{ ...outfit, [section.key]: option.id }}
              clubColour={clubColour}
              crop={section.crop}
            />
          }
        />
      ))}
    </TileGrid>
  </div>
);

/** Whether the piece is on the character right now, whatever its slot. */
const isWearing = (outfit: Outfit, slot: WearSlot, id: string): boolean =>
  slot === 'extra' ? outfit.extras.includes(id) : outfit[slot] === id;

const PriceNote = ({ price, isOwned }: { readonly price: number; readonly isOwned: boolean }) => {
  if (price === 0) return 'Free';
  if (isOwned) return 'Owned';
  return (
    <span className="inline-flex items-center gap-1 font-semibold text-ink tabular-nums">
      <CoinIcon className="size-4" />
      {price}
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

export const SwatchRow = ({ title, options, value, onPick }: SwatchRowProps) => (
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
