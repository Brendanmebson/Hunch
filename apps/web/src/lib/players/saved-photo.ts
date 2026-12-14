import { BALLON_DOR_CONTENDERS, SEASON_AWARDS, SEASON_CONTENDERS } from '@hunch/supabase';
import type { Fixture, SquadPlayer } from '@hunch/types';
import { clubLogoFor } from '@/lib/football-logos';
import { matchPlayer, plainName } from './match-player';
import { photoUrl } from './photo-url';

const listed = [
  ...Object.values(SEASON_CONTENDERS).flatMap((league) => SEASON_AWARDS.flatMap((award) => league[award])),
  ...BALLON_DOR_CONTENDERS,
];
const players = [...new Map(listed.map((player) => [`${player.name}|${player.club}`, player])).values()];

/** Feeds name clubs their own way; two names are the same club when they share a crest. */
const sameClub = (a: string, b: string): boolean => {
  const logo = clubLogoFor(a);
  return plainName(a) === plainName(b) || (logo !== undefined && logo === clubLogoFor(b));
};

/**
 * The photo of a squad player we keep one for, found by name. Only a sure match counts (the same
 * club, or the whole name), because a wrong face is worse than none.
 */
export const savedPhotoUrl = (name: string, team: string): string | null => {
  const matches = players.filter((player) => matchPlayer(player.squadName ?? player.name, [{ id: 0, name }]));
  const whole = name.includes(' ')
    ? matches.find((player) => plainName(player.name) === plainName(name))
    : undefined;
  const found = whole ?? matches.find((player) => sameClub(player.club, team));
  return found ? photoUrl(found.name, found.club) : null;
};

export type ShirtNumber = { readonly name: string; readonly number?: number | null };

/**
 * Gives every squad player a photo and, where the club's list has it, a shirt number. Award names use
 * the photo already kept for them; anyone else's is fetched the first time someone looks.
 */
export const withPlayerPhotos = (
  fixture: Fixture,
  numbers: { readonly home: readonly ShirtNumber[]; readonly away: readonly ShirtNumber[] },
): Fixture => {
  if (!fixture.squads) return fixture;
  const dress = (squad: readonly SquadPlayer[], team: string, list: readonly ShirtNumber[]) => {
    const listed = list.map((player, id) => ({ id, name: player.name, number: player.number ?? null }));
    return squad.map((player) => {
      const number = matchPlayer(player.name, listed)?.number;
      return {
        ...player,
        shirt: player.shirt ?? (number === null || number === undefined ? null : String(number)),
        photoUrl: savedPhotoUrl(player.name, team) ?? player.photoUrl ?? photoUrl(player.name, team),
      };
    });
  };
  return {
    ...fixture,
    squads: {
      home: dress(fixture.squads.home, fixture.home.name, numbers.home),
      away: dress(fixture.squads.away, fixture.away.name, numbers.away),
    },
  };
};
