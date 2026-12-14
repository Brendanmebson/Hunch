/** Where a player's photo is served from. It's fetched and saved the first time it's asked for. */
export const photoUrl = (name: string, club: string): string =>
  `/api/players/photo?${new URLSearchParams({ name, club }).toString()}`;
