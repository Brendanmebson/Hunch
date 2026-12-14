import { matchPlayer, type SquadPlayer } from './match-player';

export type PhotoRecord = {
  readonly key: string;
  readonly name: string;
  readonly club: string;
  readonly providerPlayerId: number | null;
  readonly contentType: string | null;
  /** Base64. Null when there was no photo to be had. */
  readonly image: string | null;
  readonly fetchedAt: number;
};

export type PhotoStore = {
  readonly read: (key: string) => Promise<PhotoRecord | null>;
  readonly write: (record: PhotoRecord) => Promise<void>;
};

export type Contender = {
  readonly name: string;
  readonly club: string;
  readonly squadName?: string;
  /** Not one of the app's own award names, so only worth keeping if the club's squad has them. */
  readonly unlisted?: boolean;
};

export type Photo = { readonly bytes: Buffer; readonly contentType: string };

type PhotoServiceDependencies = {
  readonly store: PhotoStore;
  /** The club's squad list. Throws when it can't be had right now, so nothing gets marked as missing. */
  readonly squadOf: (club: string) => Promise<readonly SquadPlayer[]>;
  /** Null when the provider has no photo of them. Throws when it didn't answer. */
  readonly download: (playerId: number) => Promise<Photo | null>;
  readonly now?: () => number;
};

/** How long "no photo" is believed before asking again: squads change and photos get added. */
export const MISSING_RETRY_MS = 7 * 24 * 60 * 60 * 1000;

const toPhoto = (record: PhotoRecord): Photo | null =>
  record.image && record.contentType
    ? { bytes: Buffer.from(record.image, 'base64'), contentType: record.contentType }
    : null;

/**
 * A footballer's photo, fetched from the provider the first time anyone needs it and served from
 * our own store every time after.
 */
export const createPhotoService = ({
  store,
  squadOf,
  download,
  now = Date.now,
}: PhotoServiceDependencies) => {
  const pending = new Map<string, Promise<Photo | null>>();

  const fetchAndSave = async (key: string, contender: Contender): Promise<Photo | null> => {
    const { name, club, squadName } = contender;
    const player = matchPlayer(squadName ?? name, await squadOf(club));
    // Saving every made-up name anyone asks for would fill the table with rubbish.
    if (!player && contender.unlisted) return null;
    const photo = player ? await download(player.id) : null;
    await store.write({
      key,
      name,
      club,
      providerPlayerId: player?.id ?? null,
      contentType: photo?.contentType ?? null,
      image: photo?.bytes.toString('base64') ?? null,
      fetchedAt: now(),
    });
    return photo;
  };

  const load = async (key: string, contender: Contender): Promise<Photo | null> => {
    const saved = await store.read(key);
    if (saved?.image) return toPhoto(saved);
    if (saved && now() - saved.fetchedAt < MISSING_RETRY_MS) return null;
    return fetchAndSave(key, contender);
  };

  return (contender: Contender): Promise<Photo | null> => {
    const key = `${contender.name}|${contender.club}`;
    // A page asks for the same face several times at once; they all wait on one fetch.
    const running = pending.get(key);
    if (running) return running;
    const request = load(key, contender).finally(() => pending.delete(key));
    pending.set(key, request);
    return request;
  };
};
