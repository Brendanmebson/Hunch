/**
 * Sample players for the guessing games. Ages and squad numbers are a snapshot and drift as the
 * season goes on; it is a game, so nothing here is settled by them.
 */
export type League = 'Premier League' | 'La Liga' | 'Serie A' | 'Bundesliga' | 'Ligue 1' | 'Saudi Pro League' | 'MLS' | 'Süper Lig';
export type Position = 'GK' | 'DF' | 'MF' | 'FW';

type Club = { readonly name: string; readonly code: string; readonly league: League; readonly colours: readonly [string, string] };

export const CLUBS = {
  ars: { name: 'Arsenal', code: 'ARS', league: 'Premier League', colours: ['#ef0107', '#ffffff'] },
  avl: { name: 'Aston Villa', code: 'AVL', league: 'Premier League', colours: ['#670e36', '#95bfe5'] },
  che: { name: 'Chelsea', code: 'CHE', league: 'Premier League', colours: ['#034694', '#ffffff'] },
  liv: { name: 'Liverpool', code: 'LIV', league: 'Premier League', colours: ['#c8102e', '#ffffff'] },
  mci: { name: 'Man City', code: 'MCI', league: 'Premier League', colours: ['#6cabdd', '#ffffff'] },
  mun: { name: 'Man United', code: 'MUN', league: 'Premier League', colours: ['#da291c', '#fbe122'] },
  new: { name: 'Newcastle', code: 'NEW', league: 'Premier League', colours: ['#241f20', '#ffffff'] },
  tot: { name: 'Tottenham', code: 'TOT', league: 'Premier League', colours: ['#132257', '#ffffff'] },
  atm: { name: 'Atlético Madrid', code: 'ATM', league: 'La Liga', colours: ['#cb3524', '#272e61'] },
  bar: { name: 'Barcelona', code: 'BAR', league: 'La Liga', colours: ['#a50044', '#004d98'] },
  rma: { name: 'Real Madrid', code: 'RMA', league: 'La Liga', colours: ['#ffffff', '#febe10'] },
  int: { name: 'Inter', code: 'INT', league: 'Serie A', colours: ['#0068a8', '#000000'] },
  juv: { name: 'Juventus', code: 'JUV', league: 'Serie A', colours: ['#000000', '#ffffff'] },
  mil: { name: 'AC Milan', code: 'MIL', league: 'Serie A', colours: ['#fb090b', '#000000'] },
  nap: { name: 'Napoli', code: 'NAP', league: 'Serie A', colours: ['#12a0d7', '#ffffff'] },
  bay: { name: 'Bayern', code: 'BAY', league: 'Bundesliga', colours: ['#dc052d', '#ffffff'] },
  bvb: { name: 'Dortmund', code: 'BVB', league: 'Bundesliga', colours: ['#fde100', '#000000'] },
  psg: { name: 'PSG', code: 'PSG', league: 'Ligue 1', colours: ['#004170', '#da291c'] },
  nas: { name: 'Al Nassr', code: 'NAS', league: 'Saudi Pro League', colours: ['#f6c800', '#1c2f6e'] },
  hil: { name: 'Al Hilal', code: 'HIL', league: 'Saudi Pro League', colours: ['#0066b3', '#ffffff'] },
  ahl: { name: 'Al Ahli', code: 'AHL', league: 'Saudi Pro League', colours: ['#00843d', '#ffffff'] },
  itt: { name: 'Al Ittihad', code: 'ITT', league: 'Saudi Pro League', colours: ['#fdd835', '#000000'] },
  fen: { name: 'Fenerbahçe', code: 'FEN', league: 'Süper Lig', colours: ['#002d72', '#ffed00'] },
  bjk: { name: 'Beşiktaş', code: 'BJK', league: 'Süper Lig', colours: ['#000000', '#ffffff'] },
  tra: { name: 'Trabzonspor', code: 'TRA', league: 'Süper Lig', colours: ['#7b1f3a', '#6cb4ee'] },
  sjq: { name: 'San Jose Earthquakes', code: 'SJE', league: 'MLS', colours: ['#0067b1', '#000000'] },
  lafc: { name: 'LAFC', code: 'LAFC', league: 'MLS', colours: ['#000000', '#c39e6d'] },
  gal: { name: 'Galatasaray', code: 'GAL', league: 'Süper Lig', colours: ['#a90432', '#fdb913'] },
  mia: { name: 'Inter Miami', code: 'MIA', league: 'MLS', colours: ['#f7b5cd', '#231f20'] },
} as const satisfies Record<string, Club>;

export type ClubId = keyof typeof CLUBS;

export type Country = { readonly name: string; readonly flag: string };

export const COUNTRIES = {
  ARG: { name: 'Argentina', flag: '🇦🇷' },
  BEL: { name: 'Belgium', flag: '🇧🇪' },
  BRA: { name: 'Brazil', flag: '🇧🇷' },
  CMR: { name: 'Cameroon', flag: '🇨🇲' },
  CRO: { name: 'Croatia', flag: '🇭🇷' },
  ECU: { name: 'Ecuador', flag: '🇪🇨' },
  EGY: { name: 'Egypt', flag: '🇪🇬' },
  ENG: { name: 'England', flag: '🏴󠁧󠁢󠁥󠁮󠁧󠁿' },
  ESP: { name: 'Spain', flag: '🇪🇸' },
  FRA: { name: 'France', flag: '🇫🇷' },
  GEO: { name: 'Georgia', flag: '🇬🇪' },
  GER: { name: 'Germany', flag: '🇩🇪' },
  HUN: { name: 'Hungary', flag: '🇭🇺' },
  ITA: { name: 'Italy', flag: '🇮🇹' },
  KOR: { name: 'South Korea', flag: '🇰🇷' },
  MAR: { name: 'Morocco', flag: '🇲🇦' },
  NED: { name: 'Netherlands', flag: '🇳🇱' },
  SEN: { name: 'Senegal', flag: '🇸🇳' },
  SRB: { name: 'Serbia', flag: '🇷🇸' },
  NGA: { name: 'Nigeria', flag: '🇳🇬' },
  NOR: { name: 'Norway', flag: '🇳🇴' },
  POL: { name: 'Poland', flag: '🇵🇱' },
  POR: { name: 'Portugal', flag: '🇵🇹' },
  SWE: { name: 'Sweden', flag: '🇸🇪' },
  TUR: { name: 'Türkiye', flag: '🇹🇷' },
  URU: { name: 'Uruguay', flag: '🇺🇾' },
  USA: { name: 'United States', flag: '🇺🇸' },
} as const satisfies Record<string, Country>;

export type CountryCode = keyof typeof COUNTRIES;

export type Footballer = {
  readonly name: string;
  readonly country: CountryCode;
  readonly club: ClubId;
  readonly position: Position;
  readonly born: number;
  readonly number: number;
};

const p = (
  name: string,
  country: CountryCode,
  club: ClubId,
  position: Position,
  born: number,
  number: number,
): Footballer => ({ name, country, club, position, born, number });

export const PLAYERS: readonly Footballer[] = [
  p('Erling Haaland', 'NOR', 'mci', 'FW', 2000, 9),
  p('Phil Foden', 'ENG', 'mci', 'MF', 2000, 47),
  p('Rodri', 'ESP', 'mci', 'MF', 1996, 16),
  p('Bernardo Silva', 'POR', 'mci', 'MF', 1994, 20),
  p('Rúben Dias', 'POR', 'mci', 'DF', 1997, 3),
  p('Joško Gvardiol', 'CRO', 'mci', 'DF', 2002, 24),
  p('Gianluigi Donnarumma', 'ITA', 'mci', 'GK', 1999, 25),
  p('Mohamed Salah', 'EGY', 'tra', 'FW', 1992, 11),
  p('Virgil van Dijk', 'NED', 'liv', 'DF', 1991, 4),
  p('Alisson', 'BRA', 'liv', 'GK', 1992, 1),
  p('Florian Wirtz', 'GER', 'liv', 'MF', 2003, 7),
  p('Alexander Isak', 'SWE', 'liv', 'FW', 1999, 9),
  p('Dominik Szoboszlai', 'HUN', 'liv', 'MF', 2000, 8),
  p('Alexis Mac Allister', 'ARG', 'liv', 'MF', 1998, 10),
  p('Cody Gakpo', 'NED', 'liv', 'FW', 1999, 18),
  p('Ryan Gravenberch', 'NED', 'liv', 'MF', 2002, 38),
  p('Bukayo Saka', 'ENG', 'ars', 'FW', 2001, 7),
  p('Martin Ødegaard', 'NOR', 'ars', 'MF', 1998, 8),
  p('Declan Rice', 'ENG', 'ars', 'MF', 1999, 41),
  p('William Saliba', 'FRA', 'ars', 'DF', 2001, 2),
  p('Gabriel Magalhães', 'BRA', 'ars', 'DF', 1997, 6),
  p('Viktor Gyökeres', 'SWE', 'ars', 'FW', 1998, 14),
  p('Kai Havertz', 'GER', 'ars', 'FW', 1999, 29),
  p('Mikel Merino', 'ESP', 'ars', 'MF', 1996, 23),
  p('Cole Palmer', 'ENG', 'che', 'MF', 2002, 10),
  p('Moisés Caicedo', 'ECU', 'che', 'MF', 2001, 25),
  p('Enzo Fernández', 'ARG', 'che', 'MF', 2001, 8),
  p('João Pedro', 'BRA', 'che', 'FW', 2001, 20),
  p('Bruno Fernandes', 'POR', 'mun', 'MF', 1994, 8),
  p('Bryan Mbeumo', 'CMR', 'mun', 'FW', 1999, 19),
  p('Anthony Gordon', 'ENG', 'new', 'FW', 2001, 10),
  p('Ollie Watkins', 'ENG', 'hil', 'FW', 1995, 11),
  p('Emiliano Martínez', 'ARG', 'avl', 'GK', 1992, 23),
  p('Jude Bellingham', 'ENG', 'rma', 'MF', 2003, 5),
  p('Kylian Mbappé', 'FRA', 'rma', 'FW', 1998, 10),
  p('Vinícius Júnior', 'BRA', 'rma', 'FW', 2000, 7),
  p('Federico Valverde', 'URU', 'rma', 'MF', 1998, 8),
  p('Thibaut Courtois', 'BEL', 'rma', 'GK', 1992, 1),
  p('Antonio Rüdiger', 'GER', 'rma', 'DF', 1993, 22),
  p('Trent Alexander-Arnold', 'ENG', 'rma', 'DF', 1998, 12),
  p('Lamine Yamal', 'ESP', 'bar', 'FW', 2007, 10),
  p('Pedri', 'ESP', 'bar', 'MF', 2002, 8),
  p('Robert Lewandowski', 'POL', 'bar', 'FW', 1988, 9),
  p('Raphinha', 'BRA', 'bar', 'FW', 1996, 11),
  p('Julián Álvarez', 'ARG', 'atm', 'FW', 2000, 19),
  p('Nicolò Barella', 'ITA', 'int', 'MF', 1997, 23),
  p('Lautaro Martínez', 'ARG', 'int', 'FW', 1997, 10),
  p('Hakan Çalhanoğlu', 'TUR', 'int', 'MF', 1994, 20),
  p('Federico Dimarco', 'ITA', 'int', 'DF', 1997, 32),
  p('Alessandro Bastoni', 'ITA', 'int', 'DF', 1999, 95),
  p('Kenan Yıldız', 'TUR', 'juv', 'FW', 2005, 10),
  p('Rafael Leão', 'POR', 'gal', 'FW', 1999, 10),
  p('Luka Modrić', 'CRO', 'mil', 'MF', 1985, 14),
  p('Christian Pulisic', 'USA', 'mil', 'FW', 1998, 11),
  p('Kevin De Bruyne', 'BEL', 'nap', 'MF', 1991, 11),
  p('Harry Kane', 'ENG', 'bay', 'FW', 1993, 9),
  p('Jamal Musiala', 'GER', 'bay', 'MF', 2003, 42),
  p('Joshua Kimmich', 'GER', 'bay', 'MF', 1995, 6),
  p('Michael Olise', 'FRA', 'bay', 'FW', 2001, 17),
  p('Ousmane Dembélé', 'FRA', 'psg', 'FW', 1997, 10),
  p('Achraf Hakimi', 'MAR', 'psg', 'DF', 1998, 2),
  p('Vitinha', 'POR', 'psg', 'MF', 2000, 17),
  p('Khvicha Kvaratskhelia', 'GEO', 'psg', 'FW', 2001, 7),
  p('Désiré Doué', 'FRA', 'psg', 'FW', 2005, 14),
  p('Cristiano Ronaldo', 'POR', 'nas', 'FW', 1985, 7),
  p('Son Heung-min', 'KOR', 'lafc', 'FW', 1992, 7),
  p('Victor Osimhen', 'NGA', 'gal', 'FW', 1998, 45),
  p('Gabriel Martinelli', 'BRA', 'hil', 'FW', 2001, 11),
  p('Theo Hernández', 'FRA', 'hil', 'DF', 1997, 19),
  p('Rúben Neves', 'POR', 'hil', 'MF', 1997, 8),
  p('Sergej Milinković-Savić', 'SRB', 'hil', 'MF', 1995, 22),
  p('Kalidou Koulibaly', 'SEN', 'hil', 'DF', 1991, 3),
  p('João Félix', 'POR', 'nas', 'FW', 1999, 79),
  p('Sadio Mané', 'SEN', 'nas', 'FW', 1992, 10),
  p('Kingsley Coman', 'FRA', 'nas', 'FW', 1996, 11),
  p("N'Golo Kanté", 'FRA', 'itt', 'MF', 1991, 7),
  p('Fabinho', 'BRA', 'itt', 'MF', 1993, 8),
  p('Ivan Toney', 'ENG', 'ahl', 'FW', 1996, 99),
  p('Édouard Mendy', 'SEN', 'ahl', 'GK', 1992, 16),
  p('Mason Greenwood', 'ENG', 'fen', 'FW', 2001, 10),
  p('Nathan Aké', 'NED', 'fen', 'DF', 1995, 6),
  p('Leandro Trossard', 'BEL', 'bjk', 'FW', 1994, 11),
  p('Timo Werner', 'GER', 'sjq', 'FW', 1996, 11),
  p('Lionel Messi', 'ARG', 'mia', 'FW', 1987, 10),
];

export const ageOf = (player: Footballer, year: number): number => year - player.born;

/** The last name, used as the anagram: "Kevin De Bruyne" is "De Bruyne" to nobody, so take the final word. */
export const surnameOf = (player: Footballer): string => player.name.split(' ').at(-1) ?? player.name;

export const clubOf = (player: Footballer) => CLUBS[player.club];
export const leagueOf = (player: Footballer): League => CLUBS[player.club].league;
