/**
 * What season predictions are worth: the late booster that keeps the table open to the last day.
 * A right call scores; a wrong one costs nothing. The database adds them up in
 * `hunch.season_points`, which must carry the same numbers.
 */
export const SEASON_POINTS = {
  winner: 100,
  /** Golden Boot, top assists and Golden Glove, each. */
  award: 60,
  /** Per club that does finish in the top four. */
  topFourClub: 25,
  /** Per club that does go down. */
  relegatedClub: 30,
  ballonDor: 150,
} as const;

const AWARDS_PER_LEAGUE = 3;
const TOP_FOUR_PLACES = 4;

/** Every call right, in every league and the Ballon d'Or. */
export const maxSeasonPoints = (leagues: readonly { readonly relegationPlaces: number }[]): number =>
  leagues.reduce<number>(
    (total, { relegationPlaces }) =>
      total +
      SEASON_POINTS.winner +
      AWARDS_PER_LEAGUE * SEASON_POINTS.award +
      TOP_FOUR_PLACES * SEASON_POINTS.topFourClub +
      relegationPlaces * SEASON_POINTS.relegatedClub,
    SEASON_POINTS.ballonDor,
  );
