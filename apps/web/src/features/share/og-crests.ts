import { readFile } from 'node:fs/promises';
import path from 'node:path';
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
export const SAMPLE_CLUBS = ['Chelsea', 'Aston Villa', 'Arsenal', 'Tottenham', 'Everton', 'Leeds United'] as const;
