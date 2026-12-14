import { describe, expect, it, vi } from 'vitest';
import { matchPlayer } from './match-player';
import { createPhotoService, MISSING_RETRY_MS, type PhotoRecord } from './photo-service';

const SQUAD = [
  { id: 1, name: 'E. Haaland' },
  { id: 2, name: 'Bruno Fernandes' },
  { id: 3, name: 'M. Ødegaard' },
];
const haaland = { name: 'Erling Haaland', club: 'Man City' };

const setup = () => {
  const records = new Map<string, PhotoRecord>();
  let time = 0;
  const squadOf = vi.fn(async () => SQUAD);
  const download = vi.fn(async () => ({ bytes: Buffer.from('face'), contentType: 'image/png' }));
  const photo = createPhotoService({
    store: {
      read: async (key) => records.get(key) ?? null,
      write: async (record) => void records.set(record.key, record),
    },
    squadOf,
    download,
    now: () => time,
  });
  return { photo, records, squadOf, download, advance: (by: number) => (time += by) };
};

describe('matchPlayer', () => {
  it('matches initials and letters the squad list spells differently', () => {
    expect(matchPlayer('Erling Haaland', SQUAD)?.id).toBe(1);
    expect(matchPlayer('Martin Odegaard', SQUAD)?.id).toBe(3);
  });

  it('matches nobody rather than the wrong player', () => {
    expect(matchPlayer('Bukayo Saka', SQUAD)).toBeUndefined();
  });
});

describe('player photos', () => {
  it('fetches once, then serves the saved copy', async () => {
    const { photo, download } = setup();
    const [first, second] = await Promise.all([photo(haaland), photo(haaland)]);
    expect(await photo(haaland)).toEqual(first);
    expect(second).toEqual(first);
    expect(download).toHaveBeenCalledTimes(1);
  });

  it('remembers a player with no photo, and asks again a week later', async () => {
    const { photo, squadOf, advance } = setup();
    const nobody = { name: 'Bukayo Saka', club: 'Arsenal' };
    expect(await photo(nobody)).toBeNull();
    expect(await photo(nobody)).toBeNull();
    expect(squadOf).toHaveBeenCalledTimes(1);
    advance(MISSING_RETRY_MS);
    await photo(nobody);
    expect(squadOf).toHaveBeenCalledTimes(2);
  });

  it('keeps nothing for a name that is neither listed nor in the squad', async () => {
    const { photo, records } = setup();
    expect(await photo({ name: 'Made Up', club: 'Man City', unlisted: true })).toBeNull();
    expect(records.size).toBe(0);
  });

  it('saves nothing when the provider does not answer', async () => {
    const { photo, records, squadOf } = setup();
    squadOf.mockRejectedValueOnce(new Error('quota'));
    await expect(photo(haaland)).rejects.toThrow('quota');
    expect(records.size).toBe(0);
    expect(await photo(haaland)).not.toBeNull();
  });
});
