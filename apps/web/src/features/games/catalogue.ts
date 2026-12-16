/** Everything playable between matches, in the order it's offered. */
export const GAMES = [
  {
    href: '/games/penalties',
    id: 'penalties',
    title: 'Penalty shootout',
    note: 'Five kicks. Beat the keeper.',
  },
  { href: '/games/keepy-ups', id: 'keepy-ups', title: 'Keepy-ups', note: 'Don’t let the ball drop.' },
  { href: '/games/saves', id: 'saves', title: 'Goalkeeper', note: 'Stop ten shots from Sharp Tunde.' },
  { href: '/games/free-kick', id: 'free-kick', title: 'Free kick', note: 'Over the wall, past the keeper.' },
  { href: '/games/dribble', id: 'dribble', title: 'Dribble run', note: 'Weave past the defenders.' },
  { href: '/games/crossbar', id: 'crossbar', title: 'Crossbar challenge', note: 'Rattle the bar.' },
  {
    href: '/games/mystery-player',
    id: 'mystery-player',
    title: 'Mystery player',
    note: 'One player a day. Eight guesses.',
  },
  { href: '/games/football-word', id: 'football-word', title: 'Football word', note: 'A five letter word a day.' },
  { href: '/games/higher-lower', id: 'higher-lower', title: 'Higher or lower', note: 'Which one wins? Keep the streak.' },
  { href: '/games/career-path', id: 'career-path', title: 'Career path', note: 'Name him from his clubs.' },
  { href: '/games/crest-match', id: 'crest-match', title: 'Crest match', note: 'Find the eight pairs.' },
  { href: '/games/whistle', id: 'whistle', title: 'Whistle', note: 'Tap when the ref blows.' },
  { href: '/games/offside', id: 'offside', title: 'Offside', note: 'Ten passes. Make the call.' },
  { href: '/games/var', id: 'var', title: 'VAR', note: 'Watch it to the end. Offside, goal, corner or goal kick?' },
  { href: '/games/scrambled', id: 'scrambled', title: 'Scrambled', note: 'Unscramble five players.' },
  { href: '/quiz', id: 'quiz', title: 'Daily quiz', note: 'Ten questions a day, or go endless.' },
] as const;
