import { Crest } from '@/components/crest';
import { logoName } from './club-logo';
import { CLUBS } from './players';

const colourOf = (club: string): string =>
  Object.values(CLUBS).find((candidate) => candidate.name === logoName(club))?.colours[0] ?? '#334155';

/** A club's real logo, or its initials in the kit colour where we don't have one. */
export const ClubCrest = ({ club, className = '' }: { readonly club: string; readonly className?: string }) => (
  <Crest teamName={logoName(club)} colour={colourOf(club)} className={className} />
);
