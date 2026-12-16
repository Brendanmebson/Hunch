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
import {
  Check,
  Crown,
  Ear,
  Eye,
  Footprints,
  Laugh,
  Scissors,
  Wind,
  Image as ImageIcon,
  Lock,
  PanelBottom,
  Shirt,
  Smile,
  User,
  type LucideIcon,
} from 'lucide-react';
import type { ReactNode } from 'react';
import { CoinIcon } from '@/components/coin-icon';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { cn } from '@/lib/cn';
import { AvatarFigure, type AvatarCrop } from './avatar-figure';

const SLOT_TABS: readonly {
  readonly slot: WearSlot;
  readonly label: string;
  readonly crop: AvatarCrop;
  readonly icon: LucideIcon;
}[] = [
  { slot: 'top', label: 'Tops', crop: 'top', icon: Shirt },
  { slot: 'bottom', label: 'Bottoms', crop: 'bottom', icon: PanelBottom },
  { slot: 'boots', label: 'Boots', crop: 'feet', icon: Footprints },
  { slot: 'extra', label: 'Extras', crop: 'upper', icon: Crown },
  { slot: 'backdrop', label: 'Backdrops', crop: 'full', icon: ImageIcon },
];

type FeatureSection = {
  readonly key: FeatureKey;
  readonly title: string;
  readonly crop: AvatarCrop;
};

const section = (key: FeatureKey, title: string, crop: AvatarCrop): FeatureSection => ({ key, title, crop });

/** Each part of the face gets its own tab, like Snapchat's avatar editor. */
const FACE_TABS: readonly {
  readonly value: string;
  readonly label: string;
  readonly icon: LucideIcon;
  readonly sections: readonly FeatureSection[];
}[] = [
  { value: 'face', label: 'Face', icon: Smile, sections: [section('face', 'Face shape', 'head')] },
  {
    value: 'eyes',
    label: 'Eyes',
    icon: Eye,
    sections: [section('eyes', 'Eyes', 'face'), section('brows', 'Eyebrows', 'face')],
  },
  { value: 'nose', label: 'Nose', icon: Wind, sections: [section('nose', 'Nose', 'face')] },
  { value: 'mouth', label: 'Mouth', icon: Laugh, sections: [section('mouth', 'Mouth', 'face')] },
  {
    value: 'ears',
    label: 'Ears',
    icon: Ear,
    sections: [section('ears', 'Ears', 'head'), section('earrings', 'Earrings', 'head')],
  },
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
  /** Shown at the top of the You section, e.g. the favourite number. */
  readonly extraTop?: ReactNode;
};

/**
 * The dressing room. Every tile shows the player's own character wearing that
 * piece. Paid pieces can be tried on freely; they're bought when the look is saved.
 */
export const Wardrobe = ({
  outfit,
  ownedItemIds,
  clubColour,
  onTry,
  onToggleExtra,
  extraTop,
}: WardrobeProps) => (
  <Tabs defaultValue="body">
    <TabsList
      aria-label="Wardrobe"
      className="sticky top-0 z-10 -mx-4 flex-nowrap gap-0 overflow-x-auto border-b border-chalk/15 bg-[#121212] px-2 sm:-mx-5 sm:px-3"
    >
      <SectionTab value="body" label="You" icon={User} />
      <SectionTab value="hair" label="Hair" icon={Scissors} />
      {FACE_TABS.map((tab) => (
        <SectionTab key={tab.value} value={tab.value} label={tab.label} icon={tab.icon} />
      ))}
      {SLOT_TABS.map((tab) => (
        <SectionTab key={tab.slot} value={tab.slot} label={tab.label} icon={tab.icon} />
      ))}
    </TabsList>

    <TabsContent value="body" className="mt-5 grid gap-6">
      {extraTop}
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
    </TabsContent>

    <TabsContent value="hair" className="mt-5 grid gap-6">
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

    {FACE_TABS.map((tab) => (
      <TabsContent key={tab.value} value={tab.value} className="mt-5 grid gap-6">
        {tab.value === 'eyes' ? (
          <SwatchRow
            title="Eye colour"
            options={EYE_SWATCHES}
            value={outfit.eyeColour}
            onPick={(id) => onTry('eyeColour', id)}
          />
        ) : null}
        {tab.sections
          .filter((section) => section.key !== 'earrings' || outfit.body === 'bd-female')
          .map((section) => (
            <FeatureTiles
              key={section.key}
              section={section}
              outfit={outfit}
              clubColour={clubColour}
              onTry={onTry}
            />
          ))}
      </TabsContent>
    ))}

    {SLOT_TABS.map((tab) => (
      <TabsContent key={tab.slot} value={tab.slot} className="mt-5">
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
          <p className="mb-1 text-caption text-chalk/60">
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

/** An icon over a short label; the active section gets an underline, like a tab bar. */
const SectionTab = ({
  value,
  label,
  icon: Icon,
}: {
  readonly value: string;
  readonly label: string;
  readonly icon: LucideIcon;
}) => (
  <TabsTrigger
    value={value}
    className="min-h-14 min-w-[4.5rem] shrink-0 flex-col justify-center gap-1 rounded-none border-0 border-b-[3px] border-transparent bg-transparent px-3 py-2 text-caption text-chalk/55 hover:text-chalk data-[state=active]:border-chalk data-[state=active]:bg-transparent data-[state=active]:text-chalk"
  >
    <Icon aria-hidden="true" className="size-6" />
    {label}
  </TabsTrigger>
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
  <div className="mt-2 grid grid-cols-3 gap-2 sm:gap-3">{children}</div>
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
      'group flex flex-col overflow-hidden rounded-xl border-2 bg-surface text-left text-ink transition-[border-color,transform,box-shadow] duration-150 active:scale-[0.97]',
      isWorn ? 'border-chalk shadow-card' : 'border-transparent hover:border-chalk/40',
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
            value === option.id ? 'border-chalk' : 'border-transparent',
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
