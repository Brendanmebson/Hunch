import type { RandomSource } from '@hunch/markets';

export type Career = { readonly name: string; readonly clubs: readonly string[] };

/** Senior clubs in order, loans left out. */
export const CAREERS: readonly Career[] = [
  { name: 'Lionel Messi', clubs: ['Barcelona', 'PSG', 'Inter Miami'] },
  { name: 'Cristiano Ronaldo', clubs: ['Sporting CP', 'Manchester United', 'Real Madrid', 'Juventus', 'Manchester United', 'Al Nassr'] },
  { name: 'Robert Lewandowski', clubs: ['Lech Poznań', 'Borussia Dortmund', 'Bayern Munich', 'Barcelona'] },
  { name: 'Luka Modrić', clubs: ['Dinamo Zagreb', 'Tottenham', 'Real Madrid', 'AC Milan'] },
  { name: 'Kevin De Bruyne', clubs: ['Genk', 'Chelsea', 'Werder Bremen', 'Wolfsburg', 'Manchester City', 'Napoli'] },
  { name: 'Kylian Mbappé', clubs: ['Monaco', 'PSG', 'Real Madrid'] },
  { name: 'Mohamed Salah', clubs: ['Basel', 'Chelsea', 'Fiorentina', 'Roma', 'Liverpool'] },
  { name: 'Erling Haaland', clubs: ['Molde', 'Red Bull Salzburg', 'Borussia Dortmund', 'Manchester City'] },
  { name: 'Neymar', clubs: ['Santos', 'Barcelona', 'PSG', 'Al Hilal', 'Santos'] },
  { name: 'Zlatan Ibrahimović', clubs: ['Malmö', 'Ajax', 'Juventus', 'Inter', 'Barcelona', 'AC Milan', 'PSG', 'Manchester United', 'LA Galaxy', 'AC Milan'] },
  { name: 'Thierry Henry', clubs: ['Monaco', 'Juventus', 'Arsenal', 'Barcelona', 'New York Red Bulls'] },
  { name: 'Luis Suárez', clubs: ['Nacional', 'Groningen', 'Ajax', 'Liverpool', 'Barcelona', 'Atlético Madrid', 'Nacional', 'Grêmio', 'Inter Miami'] },
  { name: 'Gareth Bale', clubs: ['Southampton', 'Tottenham', 'Real Madrid', 'Tottenham', 'LAFC'] },
  { name: 'Zinedine Zidane', clubs: ['Cannes', 'Bordeaux', 'Juventus', 'Real Madrid'] },
  { name: 'David Beckham', clubs: ['Manchester United', 'Real Madrid', 'LA Galaxy', 'AC Milan', 'PSG'] },
  { name: 'Sergio Ramos', clubs: ['Sevilla', 'Real Madrid', 'PSG', 'Sevilla', 'Monterrey'] },
  { name: 'Toni Kroos', clubs: ['Bayern Munich', 'Bayer Leverkusen', 'Bayern Munich', 'Real Madrid'] },
  { name: 'Harry Kane', clubs: ['Tottenham', 'Bayern Munich'] },
];

export const CAREER_ROUNDS = 5;

export type CareerRound = { readonly career: Career; readonly options: readonly string[] };

const shuffled = <T>(items: readonly T[], random: RandomSource): T[] => {
  const copy = [...items];
  for (let index = copy.length - 1; index > 0; index--) {
    const swap = Math.floor(random() * (index + 1));
    [copy[index], copy[swap]] = [copy[swap] as T, copy[index] as T];
  }
  return copy;
};

/** Players to name (five a go, or a fresh batch for endless), each with the right name among four. */
export const buildCareerRounds = (random: RandomSource, count: number = CAREER_ROUNDS): CareerRound[] =>
  shuffled(CAREERS, random)
    .slice(0, count)
    .map((career) => ({
      career,
      options: shuffled(
        [career.name, ...shuffled(CAREERS.filter((other) => other.name !== career.name), random).slice(0, 3).map((other) => other.name)],
        random,
      ),
    }));
