import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { PROFILE_PICTURES, samplePictureFor } from '@/features/profile/sample-pictures';
import { clubLogoFor } from '@/lib/football-logos';

/** Crest files read once and kept as data URIs, so the image route draws the real badge without a network trip. */
const cache = new Map<string, string | null>();

const read = async (name: string): Promise<string | null> => {
  const logo = clubLogoFor(name);
  if (logo === undefined) return null;
  try {
    const file = await readFile(path.join(process.cwd(), 'public', logo));
    return `data:image/png;base64,${file.toString('base64')}`;
  } catch {
    return null;
  }
};

/** Loads the crests for these clubs. Call before drawing; the scenes then look them up with crestSrc. */
export const loadCrests = async (names: readonly string[]): Promise<void> => {
  await Promise.all(
    names
      .filter((name) => !cache.has(name))
      .map(async (name) => {
        cache.set(name, await read(name));
      }),
  );
};

export const crestSrc = (name: string): string | null => cache.get(name) ?? null;

/** The clubs the scenes draw as examples, so they can be loaded with the card's own teams. */
export const SAMPLE_CLUBS = ['Chelsea', 'Aston Villa', 'Arsenal', 'Tottenham', 'Everton', 'Leeds United', 'Newcastle'] as const;

const pictures = new Map<string, string | null>();

/** A cartoon avatar from public/avatars/cartoons as a data URI. Only names in the app's own picture list load. */
export const loadPicture = async (slug: string | undefined): Promise<void> => {
  if (!slug || pictures.has(slug)) return;
  if (!PROFILE_PICTURES.some((known) => known === `/avatars/cartoons/${slug}.svg`)) {
    pictures.set(slug, null);
    return;
  }
  try {
    const file = await readFile(path.join(process.cwd(), 'public/avatars/cartoons', `${slug}.svg`));
    pictures.set(slug, `data:image/svg+xml;base64,${file.toString('base64')}`);
  } catch {
    pictures.set(slug, null);
  }
};

export const pictureSrc = (slug: string | undefined): string | null => (slug ? (pictures.get(slug) ?? null) : null);

/** The example players drawn on cards. Their pictures are the ones the app gives them. */
export const SAMPLE_PEOPLE = ['Kunle', 'Ines', 'Diego', 'Esi', 'Marco', 'Ama'] as const;

const slugOf = (picture: string): string => picture.replace(/^.*\//, '').replace(/\.svg$/, '');

/** The picture the app shows for this name: the same file every time. */
export const personSlug = (name: string): string => slugOf(samplePictureFor(name));

/** The picture on the landing page's phone: the viewer's avatar. */
export const VIEWER_SLUG = 'adventurer-mango';

export const loadPeople = async (): Promise<void> => {
  await Promise.all([VIEWER_SLUG, ...SAMPLE_PEOPLE.map(personSlug)].map((slug) => loadPicture(slug)));
};
