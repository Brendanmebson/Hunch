import type { SeasonPlayer } from '@hunch/types';
import type { SeasonAward } from './season';

/** A footballer who won an award. `club` is where they play now, which is what their photo is found by. */
export type PastWinner = SeasonPlayer & {
  /** The club they won it with, when they've since moved. */
  readonly wonWith?: string;
};

export type LeagueHonours = {
  readonly champion: string;
} & Readonly<Record<SeasonAward, readonly PastWinner[]>>;

export const PAST_SEASON = '2025/26';

/** Who took each title and award last season. Shared awards name everyone who shared them. */
export const PAST_HONOURS: Readonly<Record<string, LeagueHonours>> = {
  'Premier League': {
    champion: 'Arsenal',
    goldenBoot: [{ name: 'Erling Haaland', club: 'Man City' }],
    topAssist: [{ name: 'Bruno Fernandes', club: 'Man United' }],
    goldenGlove: [{ name: 'David Raya', club: 'Arsenal' }],
  },
  'La Liga': {
    champion: 'Barcelona',
    goldenBoot: [{ name: 'Kylian Mbappé', club: 'Real Madrid' }],
    topAssist: [{ name: 'Lamine Yamal', club: 'Barcelona' }],
    goldenGlove: [{ name: 'Joan García', club: 'Barcelona' }],
  },
  'Serie A': {
    champion: 'Inter',
    goldenBoot: [{ name: 'Lautaro Martínez', club: 'Inter' }],
    topAssist: [{ name: 'Federico Dimarco', club: 'Inter' }],
    goldenGlove: [{ name: 'Jean Butez', club: 'Como' }],
  },
  Bundesliga: {
    champion: 'Bayern',
    goldenBoot: [{ name: 'Harry Kane', club: 'Bayern' }],
    topAssist: [{ name: 'Michael Olise', club: 'Bayern' }],
    goldenGlove: [{ name: 'Gregor Kobel', club: 'Dortmund' }],
  },
  'Ligue 1': {
    champion: 'PSG',
    goldenBoot: [{ name: 'Esteban Lepaul', club: 'Rennes' }],
    topAssist: [
      { name: 'Ludovic Ajorque', club: 'Brest' },
      { name: 'Adrien Thomasson', club: 'Rennes', wonWith: 'Lens' },
    ],
    goldenGlove: [{ name: 'Berke Özer', club: 'Lille' }],
  },
};

/** Awarded in October 2026 for the 2025/26 season. */
export const PAST_BALLON_DOR: PastWinner = { name: 'Harry Kane', club: 'Bayern' };
