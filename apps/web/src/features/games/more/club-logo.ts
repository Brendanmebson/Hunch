import { clubLogoFor } from '@/lib/football-logos';

/** Club names as the games write them, mapped to the names the logo files are held under. */
const LOGO_NAME: Readonly<Record<string, string>> = {
  'Manchester United': 'Man United',
  'Manchester City': 'Man City',
  'Bayern Munich': 'Bayern',
  'Borussia Dortmund': 'Dortmund',
  'Bayer Leverkusen': 'Leverkusen',
};

export const logoName = (club: string): string => LOGO_NAME[club] ?? club;

/** Whether we hold the real logo, or a crest would be only initials. */
export const hasLogo = (club: string): boolean => clubLogoFor(logoName(club)) !== undefined;
