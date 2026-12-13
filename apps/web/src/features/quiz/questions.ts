/**
 * Settled football history only, so an answer never goes out of date. The first option is the right one;
 * the screen shuffles them.
 */
export type Question = {
  readonly question: string;
  readonly options: readonly [string, string, string, string];
};

export const QUESTIONS: readonly Question[] = [
  { question: 'Who won the first World Cup, in 1930?', options: ['Uruguay', 'Argentina', 'Brazil', 'Italy'] },
  { question: 'Who won the 1966 World Cup?', options: ['England', 'West Germany', 'Portugal', 'Brazil'] },
  { question: 'Who won the 1998 World Cup?', options: ['France', 'Brazil', 'Croatia', 'Netherlands'] },
  { question: 'Who won the 2010 World Cup?', options: ['Spain', 'Netherlands', 'Germany', 'Uruguay'] },
  {
    question: 'Who scored the winner in the 2010 World Cup final?',
    options: ['Andrés Iniesta', 'David Villa', 'Xavi', 'Fernando Torres'],
  },
  {
    question: 'Who scored the winner in the 2014 World Cup final?',
    options: ['Mario Götze', 'Thomas Müller', 'Miroslav Klose', 'Toni Kroos'],
  },
  { question: 'Who won the 2018 World Cup?', options: ['France', 'Croatia', 'Belgium', 'England'] },
  {
    question: 'Who scored a hat-trick in the 2022 World Cup final?',
    options: ['Kylian Mbappé', 'Lionel Messi', 'Julián Álvarez', 'Ángel Di María'],
  },
  { question: 'How many World Cups had Brazil won by 2022?', options: ['Five', 'Four', 'Six', 'Three'] },
  {
    question: 'Who came from 3–0 down to win the 2005 Champions League final?',
    options: ['Liverpool', 'AC Milan', 'Manchester United', 'Juventus'],
  },
  {
    question: 'Who did Manchester United beat in the 1999 Champions League final?',
    options: ['Bayern Munich', 'Juventus', 'Barcelona', 'Valencia'],
  },
  {
    question: 'Who won the 2012 Champions League?',
    options: ['Chelsea', 'Bayern Munich', 'Barcelona', 'Real Madrid'],
  },
  {
    question: 'Who did Manchester City beat in the 2023 Champions League final?',
    options: ['Inter', 'Real Madrid', 'Bayern Munich', 'AC Milan'],
  },
  {
    question: 'Who won the 2025 Champions League final 5–0?',
    options: ['Paris Saint-Germain', 'Inter', 'Arsenal', 'Barcelona'],
  },
  {
    question: 'Which club has won the most European Cups?',
    options: ['Real Madrid', 'AC Milan', 'Liverpool', 'Bayern Munich'],
  },
  {
    question: 'Who went a whole Premier League season unbeaten in 2003–04?',
    options: ['Arsenal', 'Chelsea', 'Manchester United', 'Liverpool'],
  },
  {
    question: 'Who won the Premier League in 2015–16?',
    options: ['Leicester City', 'Tottenham', 'Arsenal', 'Manchester City'],
  },
  {
    question: 'Who is the Premier League’s all-time top scorer?',
    options: ['Alan Shearer', 'Harry Kane', 'Wayne Rooney', 'Thierry Henry'],
  },
  {
    question: 'Who reached 100 points in the 2017–18 Premier League?',
    options: ['Manchester City', 'Chelsea', 'Liverpool', 'Manchester United'],
  },
  {
    question: 'How many league goals did Erling Haaland score in 2022–23?',
    options: ['36', '32', '34', '30'],
  },
  {
    question: 'How many times had Nigeria won the Africa Cup of Nations by 2024?',
    options: ['Three', 'Two', 'Four', 'Five'],
  },
  {
    question: 'Who scored Nigeria’s winner in the 2013 AFCON final?',
    options: ['Sunday Mba', 'Victor Moses', 'John Obi Mikel', 'Emmanuel Emenike'],
  },
  {
    question: 'Who was the first African to win the Ballon d’Or?',
    options: ['George Weah', 'Samuel Eto’o', 'Didier Drogba', 'Jay-Jay Okocha'],
  },
  {
    question: 'Which country has won the most Africa Cups of Nations?',
    options: ['Egypt', 'Cameroon', 'Ghana', 'Nigeria'],
  },
  {
    question: 'Who won Olympic football gold in 1996?',
    options: ['Nigeria', 'Argentina', 'Brazil', 'Cameroon'],
  },
  { question: 'Who won Euro 2004?', options: ['Greece', 'Portugal', 'France', 'Czech Republic'] },
  { question: 'Who won Euro 2016?', options: ['Portugal', 'France', 'Germany', 'Wales'] },
  { question: 'Who won Euro 2024?', options: ['Spain', 'England', 'France', 'Germany'] },
  { question: 'How many players does a team start a match with?', options: ['11', '10', '12', '9'] },
  {
    question: 'How far is the penalty spot from the goal line?',
    options: ['12 yards', '10 yards', '14 yards', '18 yards'],
  },
];
