'use client';

import { BODIES, DEFAULT_OUTFIT, HAIR_COLOURS, HAIR_STYLES, SKIN_TONES, type Outfit } from '@hunch/scoring';
import { useId, useState, type ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { AvatarFigure, type AvatarCrop } from '@/features/profile/avatar-figure';
import { SwatchRow } from '@/features/profile/wardrobe';
import { cn } from '@/lib/cn';
import { FormError } from './form-error';

/** Kit colour before a club is picked: Hunch's own pitch green. */
const KIT_COLOUR = '#0d5c3a';

const FREE_HAIR = HAIR_STYLES.filter((style) => style.price === 0);

/** The hairstyle each character starts with when it's picked. */
const STARTING_HAIR: Readonly<Record<string, string>> = { 'bd-male': 'hs-fade', 'bd-female': 'hs-bob' };

type CharacterStepProps = {
  readonly isBusy: boolean;
  readonly error: string | null;
  readonly onSubmit: (outfit: Outfit) => void;
  readonly onSkip: () => void;
};

/** After the username: male or female, then a basic look built from the free pieces. */
export const CharacterStep = ({ isBusy, error, onSubmit, onSkip }: CharacterStepProps) => {
  const errorId = useId();
  const [outfit, setOutfit] = useState<Outfit>(DEFAULT_OUTFIT);

  const pickBody = (body: string) => {
    if (body === outfit.body) return;
    setOutfit({ ...outfit, body, hair: STARTING_HAIR[body] ?? outfit.hair });
  };

  return (
    <div>
      <h1 className="font-hero text-section leading-none font-extrabold tracking-[-0.015em] italic">
        Create your character
      </h1>
      <p className="mt-2 text-small text-mute">
        This is you on your profile. You can change it any time in your wardrobe.
      </p>

      <div role="radiogroup" aria-label="Character" className="mt-5 grid grid-cols-2 gap-3">
        {BODIES.map((body) => (
          <Choice key={body.id} isPicked={outfit.body === body.id} onPick={() => pickBody(body.id)}>
            <Art outfit={{ ...outfit, body: body.id }} crop="upper" />
            <span className="block py-2 text-center text-small font-bold">{body.name}</span>
          </Choice>
        ))}
      </div>

      <div className="mt-5 grid gap-5">
        <SwatchRow
          title="Skin tone"
          options={SKIN_TONES}
          value={outfit.skin}
          onPick={(skin) => setOutfit({ ...outfit, skin })}
        />
        <div>
          <h3 className="text-small font-semibold">Hair</h3>
          <div role="radiogroup" aria-label="Hair" className="mt-2 grid grid-cols-4 gap-2">
            {FREE_HAIR.map((style) => (
              <Choice
                key={style.id}
                label={style.name}
                isPicked={outfit.hair === style.id}
                onPick={() => setOutfit({ ...outfit, hair: style.id })}
              >
                <Art outfit={{ ...outfit, hair: style.id }} crop="head" />
              </Choice>
            ))}
          </div>
        </div>
        <SwatchRow
          title="Hair colour"
          options={HAIR_COLOURS}
          value={outfit.hairColour}
          onPick={(hairColour) => setOutfit({ ...outfit, hairColour })}
        />
      </div>

      <FormError id={errorId} message={error} />
      <Button
        size="lg"
        className="mt-2 w-full"
        disabled={isBusy}
        aria-describedby={error ? errorId : undefined}
        onClick={() => onSubmit(outfit)}
      >
        {isBusy ? 'Saving…' : 'Continue'}
      </Button>
      <button
        type="button"
        disabled={isBusy}
        onClick={onSkip}
        className="mt-2 inline-flex min-h-11 w-full items-center justify-center text-caption font-semibold text-mute underline-offset-4 hover:underline"
      >
        Skip for now
      </button>
    </div>
  );
};

const Art = ({ outfit, crop }: { readonly outfit: Outfit; readonly crop: AvatarCrop }) => (
  <AvatarFigure outfit={outfit} clubColour={KIT_COLOUR} crop={crop} className="aspect-square w-full" />
);

type ChoiceProps = {
  readonly isPicked: boolean;
  /** Names a tile that shows only a picture. */
  readonly label?: string;
  readonly onPick: () => void;
  readonly children: ReactNode;
};

const Choice = ({ isPicked, label, onPick, children }: ChoiceProps) => (
  <button
    type="button"
    role="radio"
    aria-checked={isPicked}
    aria-label={label}
    onClick={onPick}
    className={cn(
      'overflow-hidden rounded-xl border-2 bg-surface transition-[border-color,transform] duration-150 active:scale-[0.97]',
      isPicked ? 'border-pick' : 'border-line hover:border-ink/25',
    )}
  >
    {children}
  </button>
);
