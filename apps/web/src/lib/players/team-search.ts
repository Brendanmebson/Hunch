import { plainName } from './match-player';

/** Words clubs are sometimes written with and sometimes without: "SL Benfica" is "Benfica". */
const AFFIXES = new Set([
  'fc',
  'sl',
  'sc',
  'cf',
  'ac',
  'afc',
  'cd',
  'sv',
  'as',
  'ss',
  'cp',
  'sk',
  'bk',
  'fk',
]);

const core = (club: string): string => {
  const words = plainName(club).split(' ');
  const kept = words.filter((word) => !AFFIXES.has(word));
  return (kept.length ? kept : words).join(' ');
};

/** What to search the API for: it takes letters, numbers and spaces only. */
export const searchTerm = (club: string): string => core(club);

export type FoundTeam = { readonly id: number; readonly name: string };

/** Youth, reserve and women's sides share the club's name. */
const isSideTeam = (name: string): boolean => /\b(U\d{2}|W|II|B)$/.test(name);

/** The senior side a club name means, or nothing if none of the results is clearly it. */
export const pickTeam = (club: string, results: readonly FoundTeam[]): FoundTeam | undefined => {
  const seniors = results.filter((team) => !isSideTeam(team.name));
  return (
    seniors.find((team) => core(team.name) === core(club)) ?? (seniors.length === 1 ? seniors[0] : undefined)
  );
};
