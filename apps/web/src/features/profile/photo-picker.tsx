'use client';

import { Camera } from 'lucide-react';
import { useRef, useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { shopErrorMessage } from '@/features/shop/shop-copy';
import { useSetProfilePhotoMutation } from '@/lib/data/queries';
import { PhotoCropper } from './photo-cropper';

const onError = (error: unknown) => toast.error(shopErrorMessage(error));

/** Choose a photo from the gallery, crop it, and use it in place of the character on chat and the header. */
export const PhotoPicker = ({ hasPhoto }: { readonly hasPhoto: boolean }) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [chosen, setChosen] = useState<File | null>(null);
  const setPhoto = useSetProfilePhotoMutation();

  const save = (photo: string) =>
    setPhoto.mutate(photo, {
      onSuccess: () => {
        toast.success('Your photo is on your chat and profile.');
        setChosen(null);
      },
      onError,
    });

  const useCharacter = () =>
    setPhoto.mutate(null, {
      onSuccess: () => toast.success('Back to your character.'),
      onError,
    });

  return (
    <div className="mt-3">
      <div className="flex flex-wrap justify-center gap-2 md:justify-start">
        <Button
          variant="ghost"
          className="border-chalk/40 text-chalk hover:bg-chalk/10"
          disabled={setPhoto.isPending}
          onClick={() => inputRef.current?.click()}
        >
          <Camera aria-hidden="true" />
          {hasPhoto ? 'Change photo' : 'Use a photo'}
        </Button>
        {hasPhoto ? (
          <Button
            variant="ghost"
            className="border-chalk/40 text-chalk hover:bg-chalk/10"
            disabled={setPhoto.isPending}
            onClick={useCharacter}
          >
            Use my character
          </Button>
        ) : null}
      </div>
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
      {chosen ? (
        <PhotoCropper
          file={chosen}
          isSaving={setPhoto.isPending}
          onCancel={() => setChosen(null)}
          onSave={save}
        />
      ) : null}
    </div>
  );
};
