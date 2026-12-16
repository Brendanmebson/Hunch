'use client';

import { ArrowLeft, Camera, Shirt, Smile } from 'lucide-react';
import { useRef, useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Modal } from '@/components/ui/dialog';
import { shopErrorMessage } from '@/features/shop/shop-copy';
import { useSetProfilePhotoMutation } from '@/lib/data/queries';
import { PhotoCropper } from './photo-cropper';
import { pictureToPhoto } from './picture-to-photo';
import { PlayerFigure } from './player-figure';
import { PROFILE_PICTURES } from './sample-pictures';

const onError = (error: unknown) => toast.error(shopErrorMessage(error));

/** "/avatars/cartoons/bottts-rocket.svg" → "bottts rocket". */
const pictureLabel = (src: string): string => src.replace(/^.*\/|\.svg$/g, '').replaceAll('-', ' ');

const PictureGrid = ({
  isSaving,
  onPick,
}: {
  readonly isSaving: boolean;
  readonly onPick: (src: string) => void;
}) => (
  <ul className="grid max-h-[45dvh] grid-cols-[repeat(auto-fill,minmax(3.25rem,1fr))] gap-2 overflow-y-auto p-1">
    {PROFILE_PICTURES.map((src) => (
      <li key={src}>
        <button
          type="button"
          aria-label={`Use ${pictureLabel(src)}`}
          disabled={isSaving}
          onClick={() => onPick(src)}
          className="block aspect-square w-full overflow-hidden rounded-full ring-1 ring-line transition-transform hover:ring-2 hover:ring-pitch focus-visible:ring-2 focus-visible:ring-pitch active:scale-95 disabled:opacity-60"
        >
          {/* Small local SVGs, which next/image won't optimise. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={src} alt="" loading="lazy" className="size-full object-cover" />
        </button>
      </li>
    ))}
  </ul>
);

type Step = 'closed' | 'options' | 'existing';

/**
 * One button that opens the choices for your profile picture: an existing picture, a photo from your
 * gallery, or your character. Your private groups see whichever you choose.
 */
export const PhotoPicker = ({ hasPhoto }: { readonly hasPhoto: boolean }) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [step, setStep] = useState<Step>('closed');
  const [chosen, setChosen] = useState<File | null>(null);
  const setPhoto = useSetProfilePhotoMutation();

  const close = () => {
    setStep('closed');
    setChosen(null);
  };

  const save = (photo: string | null, message: string) =>
    setPhoto.mutate(photo, {
      onSuccess: () => {
        toast.success(message);
        close();
      },
      onError,
    });

  const pickExisting = (src: string) =>
    void pictureToPhoto(src)
      .then((photo) => save(photo, 'That’s your picture now.'))
      .catch(() => toast.error('Couldn’t use that picture. Try another.'));

  return (
    <>
      <Button
        variant="ghost"
        className="border-chalk/40 text-chalk hover:bg-chalk/10"
        onClick={() => setStep('options')}
      >
        <PlayerFigure className="size-8 ring-2 [&_svg]:size-full" />
        Profile picture
      </Button>
      <Modal
        open={step !== 'closed'}
        onOpenChange={(open) => (open ? setStep('options') : close())}
        title={step === 'existing' ? 'Pick from existing' : 'Profile picture'}
        description="Shown on your header, chat and private group tables."
      >
        {chosen ? (
          <div className="text-chalk">
            <PhotoCropper
              file={chosen}
              isSaving={setPhoto.isPending}
              onCancel={() => setChosen(null)}
              onSave={(photo) => save(photo, 'Your photo is on your chat and profile.')}
            />
          </div>
        ) : step === 'existing' ? (
          <>
            <PictureGrid isSaving={setPhoto.isPending} onPick={pickExisting} />
            <Button variant="ghost" className="mt-3" onClick={() => setStep('options')}>
              <ArrowLeft aria-hidden="true" />
              Back
            </Button>
          </>
        ) : (
          <div className="grid gap-2">
            <PlayerFigure size="large" className="mx-auto mb-2 size-24" />
            <Button variant="ghost" className="justify-start" onClick={() => setStep('existing')}>
              <Smile aria-hidden="true" />
              Pick from existing
            </Button>
            <Button variant="ghost" className="justify-start" onClick={() => inputRef.current?.click()}>
              <Camera aria-hidden="true" />
              Upload a photo
            </Button>
            <Button
              variant="ghost"
              className="justify-start"
              disabled={!hasPhoto || setPhoto.isPending}
              onClick={() => save(null, 'Back to your character.')}
            >
              <Shirt aria-hidden="true" />
              {hasPhoto ? 'Use my character' : 'Using your character'}
            </Button>
          </div>
        )}
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          aria-label="Choose a photo from your gallery"
          className="sr-only"
          tabIndex={-1}
          onChange={(event) => {
            const file = event.currentTarget.files?.[0];
            event.currentTarget.value = '';
            if (file) setChosen(file);
          }}
        />
      </Modal>
    </>
  );
};
