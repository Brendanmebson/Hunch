'use client';

import {
  BODIES,
  CHARACTER_FEATURES,
  HAIR_COLOURS,
  HAIR_STYLES,
  SKIN_TONES,
  wearPiecesIn,
  type FeatureKey,
  type Outfit,
  type OutfitChoiceKey,
  type WearSlot,
} from '@hunch/scoring';
import {
  Crown,
  Ear,
  Eye,
  Footprints,
  Heart,
  Image as ImageIcon,
  Laugh,
  PanelBottom,
  Scissors,
  Shirt,
  Smile,
  User,
  UserPen,
} from 'lucide-react';
import { useEffect, useRef, useState, type TouchEvent } from 'react';
import type { ComponentType, ReactNode, SVGProps } from 'react';
import { CoinIcon } from '@/components/coin-icon';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { cn } from '@/lib/cn';
import type { FacePart } from './avatar-face';
import { AvatarFigure, type AvatarCrop } from './avatar-figure';

const FACE_PARTS: readonly FeatureKey[] = ['eyes', 'brows', 'nose', 'mouth'];

type TabIcon = ComponentType<SVGProps<SVGSVGElement>>;

/** Lucide has no nose, so this one is drawn to match: same 24px grid, 2px round stroke. */
const NoseIcon = (props: SVGProps<SVGSVGElement>) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={2}
    strokeLinecap="round"
    strokeLinejoin="round"
    {...props}
  >
    <path d="M9.5 3.5c.2 4.5.4 7.5-.8 10.7" />
    <path d="M14.5 3.5c-.2 4.5-.4 7.5.8 10.7" />
    <path d="M8.7 14.2C6.8 14.8 6 16 6.3 17.3c.3 1.4 1.9 2.2 3.4 1.6.8-.3 1.4-.9 2.3-.9s1.5.6 2.3.9c1.5.6 3.1-.2 3.4-1.6.3-1.3-.5-2.5-2.4-3.1" />
    <path d="M10 16.8h.01M14 16.8h.01" />
  </svg>
);

/** A moustache over a chin beard, for the Beard tab. */
const BeardIcon = (props: SVGProps<SVGSVGElement>) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={2}
    strokeLinecap="round"
    strokeLinejoin="round"
    {...props}
  >
    <path d="M12 9.5c-1.6-1.4-3.4-1.8-5.2-1-1.4.7-2.4.2-3.2-.7.2 2.6 2 4.6 4.4 4.6 1.6 0 3-.6 4-1.9" />
    <path d="M12 9.5c1.6-1.4 3.4-1.8 5.2-1 1.4.7 2.4.2 3.2-.7-.2 2.6-2 4.6-4.4 4.6-1.6 0-3-.6-4-1.9" />
    <path d="M10.4 15.6c.4 2.6 1 4.4 1.6 5.4.6-1 1.2-2.8 1.6-5.4" />
  </svg>
);

type Mode = 'closet' | 'avatar';

type Section = { readonly id: string; readonly label: string; readonly icon: TabIcon };

const MODES: readonly { readonly id: Mode; readonly label: string; readonly icon: TabIcon }[] = [
  { id: 'closet', label: 'Closet', icon: Heart },
  { id: 'avatar', label: 'Avatar', icon: UserPen },
];

type ClosetSectionDef = Section & { readonly slot: WearSlot; readonly crop: AvatarCrop };

const CLOSET_SECTIONS: readonly ClosetSectionDef[] = [
  { id: 'top', slot: 'top', label: 'Tops', crop: 'top', icon: Shirt },
  { id: 'bottom', slot: 'bottom', label: 'Bottoms', crop: 'bottom', icon: PanelBottom },
  { id: 'boots', slot: 'boots', label: 'Boots', crop: 'feet', icon: Footprints },
  { id: 'extra', slot: 'extra', label: 'Extras', crop: 'upper', icon: Crown },
  { id: 'backdrop', slot: 'backdrop', label: 'Backdrops', crop: 'full', icon: ImageIcon },
];

const AVATAR_SECTIONS: readonly Section[] = [
  { id: 'gender', label: 'Gender', icon: User },
  { id: 'hair', label: 'Hair', icon: Scissors },
  { id: 'beard', label: 'Beard', icon: BeardIcon },
  { id: 'face', label: 'Face', icon: Smile },
  { id: 'eyes', label: 'Eyes', icon: Eye },
  { id: 'nose', label: 'Nose', icon: NoseIcon },
  { id: 'mouth', label: 'Mouth', icon: Laugh },
  { id: 'ears', label: 'Ears', icon: Ear },
];

type FeatureSection = {
  readonly key: FeatureKey;
  readonly title: string;
  readonly crop: AvatarCrop;
};

/** What each part of the avatar offers, besides colours. A title is shown only where a tab holds several. */
const AVATAR_FEATURES: Readonly<Record<string, readonly FeatureSection[]>> = {
  beard: [{ key: 'beard', title: '', crop: 'head' }],
  face: [{ key: 'face', title: '', crop: 'head' }],
  eyes: [
    { key: 'eyes', title: 'Eyes', crop: 'face' },
    { key: 'brows', title: 'Eyebrows', crop: 'face' },
  ],
  nose: [{ key: 'nose', title: '', crop: 'face' }],
  mouth: [{ key: 'mouth', title: '', crop: 'face' }],
  ears: [
    { key: 'ears', title: 'Ears', crop: 'head' },
    { key: 'earrings', title: 'Earrings', crop: 'head' },
  ],
};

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

/** What the grey model wears when the clothes aren't the thing being picked. */
const PLAIN_CLOTHES = { top: 'top-tee', bottom: 'bot-joggers', boots: 'boot-white' } as const;

/** The plain model every tile is drawn on: no hair, beard, accessories or fancy clothes unless that's the part shown. */
const modelOutfit = (outfit: Outfit, patch: Partial<Outfit>): Outfit => ({
  ...outfit,
  hair: 'hs-bald',
  beard: 'bz-none',
  extras: [],
  ...PLAIN_CLOTHES,
  ...patch,
});

type WardrobeProps = {
  readonly outfit: Outfit;
  readonly ownedItemIds: readonly string[];
  readonly clubColour: string;
  readonly onTry: (key: OutfitChoiceKey, value: string) => void;
  readonly onToggleExtra: (id: string) => void;
  /** Shown at the top of the Gender section, e.g. the favourite number. */
  readonly extraTop?: ReactNode;
};

/**
 * The dressing room, laid out like Snapchat's: Closet (what you wear) and Avatar
 * (who you are) up top, a row of icon sections under them, and a grid of choices.
 * Paid pieces can be tried on freely; they're bought when the look is saved.
 */
export const Wardrobe = (props: WardrobeProps) => {
  const [mode, setMode] = useState<Mode>('closet');
  const [closetSection, setClosetSection] = useState('top');
  const [avatarSection, setAvatarSection] = useState('gender');
  const isFemale = props.outfit.body === 'bd-female';
  const avatarSections = AVATAR_SECTIONS.filter((section) => section.id !== 'beard' || !isFemale);
  const shownAvatarSection = avatarSections.some((section) => section.id === avatarSection)
    ? avatarSection
    : 'gender';

  const closetSwipe = useSwipe(
    CLOSET_SECTIONS.map((section) => section.id),
    closetSection,
    setClosetSection,
  );
  const avatarSwipe = useSwipe(
    avatarSections.map((section) => section.id),
    shownAvatarSection,
    setAvatarSection,
  );

  return (
    <Tabs value={mode} onValueChange={(value) => setMode(value as Mode)}>
      <TabsList aria-label="Closet or avatar" className="grid grid-cols-2 gap-0 border-b border-chalk/15">
        {MODES.map(({ id, label, icon: Icon }) => (
          <TabsTrigger
            key={id}
            value={id}
            className="min-h-16 flex-col justify-center gap-1 rounded-none border-0 bg-transparent text-small text-chalk/55 hover:text-chalk data-[state=active]:bg-transparent data-[state=active]:text-chalk"
          >
            <Icon aria-hidden="true" className="size-6" />
            {label}
          </TabsTrigger>
        ))}
      </TabsList>

      <TabsContent value="closet" className="mt-0">
        <Tabs value={closetSection} onValueChange={setClosetSection}>
          <SectionBar sections={CLOSET_SECTIONS} label="Closet" active={closetSection} isFitted />
          {CLOSET_SECTIONS.map((section) => (
            <TabsContent key={section.id} value={section.id} className="mt-4 touch-pan-y" {...closetSwipe}>
              <ClosetSection {...props} section={section} />
            </TabsContent>
          ))}
        </Tabs>
      </TabsContent>

      <TabsContent value="avatar" className="mt-0">
        <Tabs value={shownAvatarSection} onValueChange={setAvatarSection}>
          <SectionBar sections={avatarSections} label="Avatar" active={shownAvatarSection} />
          {avatarSections.map((section) => (
            <TabsContent
              key={section.id}
              value={section.id}
              className="mt-4 grid touch-pan-y gap-6"
              {...avatarSwipe}
            >
              <AvatarSection {...props} sectionId={section.id} />
            </TabsContent>
          ))}
        </Tabs>
      </TabsContent>
    </Tabs>
  );
};

/** Swiping the grid left or right moves to the next or previous section; up and down still scrolls. */
const useSwipe = (ids: readonly string[], current: string, go: (id: string) => void) => {
  const start = useRef<{ readonly x: number; readonly y: number } | null>(null);
  return {
    onTouchStart: (event: TouchEvent) => {
      const touch = event.touches[0];
      start.current = touch ? { x: touch.clientX, y: touch.clientY } : null;
    },
    onTouchEnd: (event: TouchEvent) => {
      const from = start.current;
      const touch = event.changedTouches[0];
      start.current = null;
      if (!from || !touch) return;
      const dx = touch.clientX - from.x;
      const dy = touch.clientY - from.y;
      if (Math.abs(dx) < 56 || Math.abs(dx) < Math.abs(dy) * 1.5) return;
      const next = ids[ids.indexOf(current) + (dx < 0 ? 1 : -1)];
      if (next) go(next);
    },
  };
};

// Closet ----------------------------------------------------------------------------

const ClosetSection = ({
  section,
  outfit,
  ownedItemIds,
  clubColour,
  onTry,
  onToggleExtra,
}: WardrobeProps & { readonly section: ClosetSectionDef }) => {
  const { slot } = section;
  return (
    <div className="grid gap-6">
      {slot === 'top'
        ? FIT_SECTIONS.map((fit) => (
            <FeatureTiles
              key={fit.key}
              section={fit}
              outfit={outfit}
              clubColour={clubColour}
              onTry={onTry}
              isOnPlayer
            />
          ))
        : null}
      {slot === 'extra' ? (
        <p className="text-caption text-chalk/60">
          Wear as many as you like, one per spot. Picking a hat swaps out a headband, and so on.
        </p>
      ) : null}
      <TileGrid>
        {wearPiecesIn(slot).map((piece) => {
          const isOwned = ownedItemIds.includes(piece.id);
          // Boots and backdrops are shown whole on the plain grey body in grey shorts.
          const isWholeBody = slot === 'boots' || slot === 'backdrop';
          const preview = modelOutfit(
            outfit,
            slot === 'extra'
              ? { extras: [piece.id] }
              : { [slot]: piece.id, ...(isWholeBody ? { bottom: 'bot-club' } : {}) },
          );
          return (
            <Tile
              key={piece.id}
              isWorn={slot === 'extra' ? outfit.extras.includes(piece.id) : outfit[slot] === piece.id}
              title={piece.name}
              price={isOwned ? 0 : piece.price}
              onClick={() => (slot === 'extra' ? onToggleExtra(piece.id) : onTry(slot, piece.id))}
              art={
                <AvatarFigure
                  isMannequin
                  hasBackdrop={slot === 'backdrop'}
                  outfit={preview}
                  clubColour={isWholeBody ? '#6b7280' : clubColour}
                  // Capes, wings and trophies are only worth seeing whole.
                  crop={isWholeBody || piece.zone === 'hand' || piece.zone === 'back' ? 'full' : section.crop}
                />
              }
            />
          );
        })}
      </TileGrid>
    </div>
  );
};

// Avatar ----------------------------------------------------------------------------

const AvatarSection = ({
  sectionId,
  outfit,
  ownedItemIds,
  clubColour,
  onTry,
  extraTop,
}: WardrobeProps & { readonly sectionId: string }) => {
  if (sectionId === 'gender') {
    return (
      <>
        {extraTop}
        <div>
          <SectionTitle>Character</SectionTitle>
          <TileGrid>
            {BODIES.map((body) => (
              <Tile
                key={body.id}
                isWorn={outfit.body === body.id}
                title={body.name}
                onClick={() => onTry('body', body.id)}
                art={
                  <AvatarFigure
                    isMannequin
                    outfit={modelOutfit({ ...outfit, body: body.id }, {})}
                    clubColour={clubColour}
                    crop="upper"
                  />
                }
              />
            ))}
          </TileGrid>
        </div>
        <SwatchRow
          title="Skin tone"
          options={SKIN_TONES}
          value={outfit.skin}
          onPick={(id) => onTry('skin', id)}
        />
        <FeatureTiles
          section={POSE_SECTION}
          outfit={outfit}
          clubColour={clubColour}
          onTry={onTry}
          isOnPlayer
        />
      </>
    );
  }

  if (sectionId === 'hair') {
    return (
      <>
        <SwatchRow
          title="Hair colour"
          options={HAIR_COLOURS}
          value={outfit.hairColour}
          onPick={(id) => onTry('hairColour', id)}
        />
        <TileGrid>
          {HAIR_STYLES.map((style) => {
            const isOwned = ownedItemIds.includes(style.id);
            return (
              <Tile
                key={style.id}
                isWorn={outfit.hair === style.id}
                title={style.name}
                price={isOwned ? 0 : style.price}
                onClick={() => onTry('hair', style.id)}
                art={
                  <AvatarFigure
                    isMannequin
                    outfit={modelOutfit(outfit, { hair: style.id })}
                    clubColour={clubColour}
                    crop="head"
                  />
                }
              />
            );
          })}
        </TileGrid>
      </>
    );
  }

  return (
    <>
      {sectionId === 'beard' ? (
        <p className="text-caption text-chalk/60">A beard grows in your hair colour.</p>
      ) : null}
      {sectionId === 'eyes' ? (
        <SwatchRow
          title="Eye colour"
          options={EYE_SWATCHES}
          value={outfit.eyeColour}
          onPick={(id) => onTry('eyeColour', id)}
        />
      ) : null}
      {(AVATAR_FEATURES[sectionId] ?? [])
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
    </>
  );
};

// Pieces ----------------------------------------------------------------------------

/**
 * Icons across the top of a mode. Few sections share the width equally, so nothing scrolls;
 * many scroll sideways here, while the grid below only ever scrolls up and down.
 */
const SectionBar = ({
  sections,
  label,
  active,
  isFitted = false,
}: {
  readonly sections: readonly Section[];
  readonly label: string;
  /** The open section, kept in view when the row scrolls. */
  readonly active: string;
  /** Spread the sections across the width instead of letting the row scroll. */
  readonly isFitted?: boolean;
}) => {
  const barRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    barRef.current
      ?.querySelector('[data-state="active"]')
      ?.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' });
  }, [active]);
  return (
    <TabsList
      ref={barRef}
      aria-label={label}
      className={cn(
        'sticky top-0 z-10 -mx-4 flex-nowrap gap-0 border-b border-chalk/15 bg-[#121212] px-2 sm:-mx-5 sm:px-3',
        isFitted ? 'overflow-x-hidden' : 'overflow-x-auto',
      )}
    >
      {sections.map(({ id, label: text, icon: Icon }) => (
        <TabsTrigger
          key={id}
          value={id}
          className={cn(
            'min-h-14 flex-col justify-center gap-1 rounded-none border-0 border-b-[3px] border-transparent bg-transparent py-2 text-chalk/55 hover:text-chalk data-[state=active]:border-chalk data-[state=active]:bg-transparent data-[state=active]:text-chalk',
            isFitted ? 'min-w-0 flex-1 px-0' : 'min-w-[4.25rem] shrink-0 px-3',
            sections.length > 5 ? 'text-micro' : 'text-caption',
          )}
        >
          <Icon aria-hidden="true" className="size-6" />
          {text}
        </TabsTrigger>
      ))}
    </TabsList>
  );
};

const SectionTitle = ({ children }: { readonly children: ReactNode }) => (
  <h3 className="text-small font-semibold">{children}</h3>
);

type FeatureTilesProps = {
  readonly section: FeatureSection;
  readonly outfit: Outfit;
  readonly clubColour: string;
  readonly onTry: WardrobeProps['onTry'];
  /** A whole-body choice (the fit, the pose): three to a row, and it keeps the clothes you have on. */
  readonly isOnPlayer?: boolean;
};

/** One free choice about the face, the fit or the pose, every option pictured. */
const FeatureTiles = ({ section, outfit, clubColour, onTry, isOnPlayer = false }: FeatureTilesProps) => (
  <div>
    {section.title ? <SectionTitle>{section.title}</SectionTitle> : null}
    <TileGrid>
      {CHARACTER_FEATURES[section.key].map((option) => {
        const tried = { ...outfit, [section.key]: option.id };
        return (
          <Tile
            key={option.id}
            isWorn={outfit[section.key] === option.id}
            title={option.name}
            onClick={() => onTry(section.key, option.id)}
            art={
              <AvatarFigure
                isMannequin
                modelFeatures={FACE_PARTS.includes(section.key) ? [section.key as FacePart] : []}
                outfit={modelOutfit(tried, shown(section.key, tried))}
                clubColour={clubColour}
                crop={section.crop}
              />
            }
          />
        );
      })}
    </TileGrid>
  </div>
);

/** What a tile keeps from the player's own look: the beard for beards, the clothes for fit and pose. */
const shown = (key: FeatureKey, outfit: Outfit): Partial<Outfit> =>
  key === 'beard'
    ? { beard: outfit.beard }
    : key === 'sleeves' || key === 'tuck'
      ? { top: outfit.top, bottom: outfit.bottom, boots: outfit.boots }
      : {};

const TileGrid = ({ children }: { readonly children: ReactNode }) => (
  <div className="mt-2 grid grid-cols-3 gap-2">{children}</div>
);

type TileProps = {
  readonly isWorn: boolean;
  readonly title: string;
  readonly art: ReactNode;
  /** Coins it costs; 0 or left out for free or already owned. */
  readonly price?: number;
  readonly onClick: () => void;
};

/** A picture on a dark tile, like Snapchat's: no caption, a blue outline when worn, a price tag when paid. */
const Tile = ({ isWorn, title, art, price = 0, onClick }: TileProps) => (
  <button
    type="button"
    aria-pressed={isWorn}
    aria-label={title}
    onClick={onClick}
    className={cn(
      'relative block aspect-[7/8] overflow-hidden rounded-xl border-2 bg-[#2f3033] transition-[border-color,transform] duration-150 active:scale-[0.96]',
      isWorn ? 'border-[#1a9bff]' : 'border-transparent hover:border-chalk/30',
    )}
  >
    <span className="block size-full [&>svg]:size-full">{art}</span>
    {price > 0 ? (
      <span className="absolute right-1 bottom-1 inline-flex items-center gap-0.5 rounded-full bg-black/70 px-1.5 py-0.5 text-micro font-semibold text-chalk tabular-nums">
        <CoinIcon className="size-3.5" />
        {price}
      </span>
    ) : null}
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
    <SectionTitle>{title}</SectionTitle>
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
            className="block size-8 rounded-full ring-1 ring-white/20"
            style={{ backgroundColor: option.colour }}
          />
        </button>
      ))}
    </div>
  </div>
);
