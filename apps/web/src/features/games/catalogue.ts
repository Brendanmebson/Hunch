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
  { href: '/quiz', id: 'quiz', title: 'Daily quiz', note: 'Five questions, the same for everyone.' },
] as const;
