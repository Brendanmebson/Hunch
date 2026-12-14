/** A player in an API-Football squad list. */
export type SquadPlayer = {
  readonly id: number;
  readonly name: string;
  /** Shirt number, when the squad list gives one. */
  readonly number?: number | null;
};

/** Lower case, no accents or punctuation, as words. */
const words = (name: string): readonly string[] =>
  name
    .replaceAll('&apos;', '')
    .normalize('NFKD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .replaceAll('ø', 'o')
    .replaceAll('ß', 'ss')
    .split(/[^a-z]+/)
    .filter(Boolean);

/** A name as plain words, so spellings can be compared. */
export const plainName = (name: string): string => words(name).join(' ');

/**
 * How well a squad's spelling fits a full name, from 0 (not them) upwards. Squads write
 * "E. Haaland", "Vinicius Junior" or just "Raphinha".
 */
const fit = (wanted: readonly string[], listed: readonly string[]): number => {
  if (wanted.join(' ') === listed.join(' ')) return 4;
  const [initial = ''] = listed;
  const rest = initial.length === 1 ? listed.slice(1) : listed;
  if (initial.length === 1 && wanted[0]?.startsWith(initial) !== true) return 0;
  if (rest.every((word) => wanted.includes(word))) {
    return rest.at(-1) === wanted.at(-1) ? 3 : 2;
  }
  // The squad gives a longer name than the one we hold.
  return wanted.every((word) => listed.includes(word)) ? 2 : 0;
};

/** The one squad player a name means. Undefined when nobody fits, or two fit equally well. */
export const matchPlayer = (name: string, squad: readonly SquadPlayer[]): SquadPlayer | undefined => {
  const wanted = words(name);
  const scored = squad
    .map((player) => ({ player, score: fit(wanted, words(player.name)) }))
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score);
  const [best, next] = scored;
  return best && best.score !== next?.score ? best.player : undefined;
};
