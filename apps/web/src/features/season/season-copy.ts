import type { SeasonPicksProblem } from '@hunch/supabase';

export const SEASON_PROBLEM_MESSAGES: Record<SeasonPicksProblem, string> = {
  unknown_club: 'One of those clubs isn’t in this league. Pick again from the list.',
  unknown_player: 'That player isn’t on the list any more. Pick again.',
  duplicate_club: 'A club is picked twice in the same list. Take one off.',
  winner_relegated: 'Your winner can’t also go down. Change one of them.',
  too_many_top_four: 'Pick four clubs at most for the top four.',
  too_many_relegated: 'You’ve picked more clubs to go down than there are places.',
  club_in_top_four_and_relegated: 'A club can’t finish in the top four and go down. Change one of them.',
};
