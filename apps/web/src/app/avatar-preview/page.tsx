import { DEFAULT_OUTFIT, type Outfit } from '@hunch/scoring';
import { Avatar3D } from '@/features/profile/avatar-3d';

// Temporary preview of the 3D avatar. Remove once the profile uses it.

const OUTFITS: readonly { readonly label: string; readonly outfit: Outfit }[] = [
  { label: 'Default', outfit: DEFAULT_OUTFIT },
  { label: 'Hoops and gold boots', outfit: { ...DEFAULT_OUTFIT, top: 'top-hoops', boots: 'boot-gold' } },
  { label: 'Keeper, neon boots', outfit: { ...DEFAULT_OUTFIT, top: 'top-keeper', boots: 'boot-neon' } },
  { label: 'Bald', outfit: { ...DEFAULT_OUTFIT, hair: 'hs-bald' } },
];

const AvatarPreviewPage = () => (
  <main className="grid grid-cols-2 gap-6 p-6 sm:grid-cols-4">
    {OUTFITS.map(({ label, outfit }) => (
      <figure key={label} className="flex flex-col items-center gap-2">
        <div className="size-48 rounded-full bg-soft">
          <Avatar3D outfit={outfit} clubColour="#0d5c3a" crop="head" className="size-full" />
        </div>
        <figcaption className="text-sm">{label}</figcaption>
      </figure>
    ))}
  </main>
);

export default AvatarPreviewPage;
