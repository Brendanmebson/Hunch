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
  {
    question: 'Who won the 2006 World Cup?',
    options: ['Italy', 'France', 'Germany', 'Portugal'],
  },
  {
    question: 'Who won the 2002 World Cup?',
    options: ['Brazil', 'Germany', 'Turkey', 'South Korea'],
  },
  {
    question: 'Who won the 1986 World Cup?',
    options: ['Argentina', 'West Germany', 'Belgium', 'France'],
  },
  {
    question: 'Who won the 2022 World Cup?',
    options: ['Argentina', 'France', 'Croatia', 'Morocco'],
  },
  {
    question: 'Who scored the “Hand of God” goal against England in 1986?',
    options: ['Diego Maradona', 'Jorge Valdano', 'Mario Kempes', 'Daniel Passarella'],
  },
  {
    question: 'Who did Zinedine Zidane headbutt in the 2006 World Cup final?',
    options: ['Marco Materazzi', 'Gennaro Gattuso', 'Andrea Pirlo', 'Fabio Cannavaro'],
  },
  {
    question: 'Who won the Golden Boot at the 2014 World Cup?',
    options: ['James Rodríguez', 'Thomas Müller', 'Lionel Messi', 'Neymar'],
  },
  {
    question: 'Which country hosted the 2010 World Cup?',
    options: ['South Africa', 'Brazil', 'Germany', 'Japan'],
  },
  {
    question: 'Who is the World Cup’s all-time top scorer?',
    options: ['Miroslav Klose', 'Ronaldo', 'Gerd Müller', 'Lionel Messi'],
  },
  {
    question: 'Who scored 13 goals at the 1958 World Cup, a record for one tournament?',
    options: ['Just Fontaine', 'Pelé', 'Eusébio', 'Gerd Müller'],
  },
  {
    question: 'Which was the first African team to reach a World Cup semi-final?',
    options: ['Morocco', 'Senegal', 'Ghana', 'Cameroon'],
  },
  {
    question: 'Who won Euro 2020, played in 2021?',
    options: ['Italy', 'England', 'Spain', 'Denmark'],
  },
  {
    question: 'Who won Euro 1992, after coming in as a late replacement?',
    options: ['Denmark', 'Germany', 'Sweden', 'Netherlands'],
  },
  {
    question: 'Who did Spain beat 4–0 in the Euro 2012 final?',
    options: ['Italy', 'Germany', 'Portugal', 'France'],
  },
  {
    question: 'Who scored the winner in the Euro 2016 final?',
    options: ['Éder', 'Cristiano Ronaldo', 'Nani', 'Renato Sanches'],
  },
  {
    question: 'Who scored the winner for Spain in the Euro 2024 final?',
    options: ['Mikel Oyarzabal', 'Nico Williams', 'Lamine Yamal', 'Álvaro Morata'],
  },
  {
    question: 'Who has won the most Ballon d’Or awards?',
    options: ['Lionel Messi', 'Cristiano Ronaldo', 'Michel Platini', 'Johan Cruyff'],
  },
  {
    question: 'Who won the 2018 Ballon d’Or?',
    options: ['Luka Modrić', 'Cristiano Ronaldo', 'Kylian Mbappé', 'Mohamed Salah'],
  },
  {
    question: 'Who won the 2007 Ballon d’Or?',
    options: ['Kaká', 'Cristiano Ronaldo', 'Lionel Messi', 'Ronaldinho'],
  },
  {
    question: 'Who won the 2009 Champions League final in Rome?',
    options: ['Barcelona', 'Manchester United', 'Chelsea', 'Arsenal'],
  },
  {
    question: 'Who did Bayern Munich beat in the 2013 Champions League final?',
    options: ['Borussia Dortmund', 'Barcelona', 'Real Madrid', 'Chelsea'],
  },
  {
    question: 'Who scored a 93rd-minute equaliser for Real Madrid in the 2014 Champions League final?',
    options: ['Sergio Ramos', 'Gareth Bale', 'Cristiano Ronaldo', 'Karim Benzema'],
  },
  {
    question: 'Who did Barcelona beat 6–1 in their famous 2017 comeback?',
    options: ['Paris Saint-Germain', 'Juventus', 'Bayern Munich', 'Manchester City'],
  },
  {
    question: 'Who did Liverpool beat in the 2019 Champions League final?',
    options: ['Tottenham', 'Barcelona', 'Real Madrid', 'Ajax'],
  },
  {
    question: 'Who scored the winner in the 2021 Champions League final?',
    options: ['Kai Havertz', 'Mason Mount', 'Timo Werner', 'Christian Pulisic'],
  },
  {
    question: 'Who scored the only goal of the 2022 Champions League final?',
    options: ['Vinícius Júnior', 'Karim Benzema', 'Rodrygo', 'Luka Modrić'],
  },
  {
    question: 'Who scored the volley that won the 2002 Champions League final at Hampden Park?',
    options: ['Zinedine Zidane', 'Raúl', 'Luís Figo', 'Roberto Carlos'],
  },
  {
    question: 'Which goalkeeper saved Liverpool’s way to victory in the 2005 final shootout?',
    options: ['Jerzy Dudek', 'Pepe Reina', 'Petr Čech', 'Edwin van der Sar'],
  },
  {
    question: 'Who scored the winning penalty for Chelsea in the 2012 Champions League final?',
    options: ['Didier Drogba', 'Frank Lampard', 'Ashley Cole', 'Juan Mata'],
  },
  {
    question: 'Who won the first Premier League, in 1992–93?',
    options: ['Manchester United', 'Aston Villa', 'Blackburn Rovers', 'Norwich City'],
  },
  {
    question: 'Who scored the stoppage-time goal that won Manchester City the 2011–12 title?',
    options: ['Sergio Agüero', 'Carlos Tevez', 'Edin Džeko', 'Mario Balotelli'],
  },
  {
    question: 'Who won the Premier League in 2019–20, their first title in 30 years?',
    options: ['Liverpool', 'Manchester City', 'Chelsea', 'Tottenham'],
  },
  {
    question: 'Who managed Leicester City to the 2015–16 title?',
    options: ['Claudio Ranieri', 'Mauricio Pochettino', 'Brendan Rodgers', 'Nigel Pearson'],
  },
  {
    question: 'Who managed Arsenal’s unbeaten 2003–04 side?',
    options: ['Arsène Wenger', 'Alex Ferguson', 'José Mourinho', 'George Graham'],
  },
  {
    question: 'Which manager won 13 Premier League titles with Manchester United?',
    options: ['Alex Ferguson', 'Arsène Wenger', 'José Mourinho', 'Pep Guardiola'],
  },
  {
    question: 'Which manager called himself “The Special One”?',
    options: ['José Mourinho', 'Pep Guardiola', 'Jürgen Klopp', 'Carlo Ancelotti'],
  },
  {
    question: 'Which club did Cristiano Ronaldo leave to join Manchester United in 2003?',
    options: ['Sporting CP', 'Benfica', 'Porto', 'Real Madrid'],
  },
  {
    question: 'Which club did Lionel Messi join after leaving Barcelona?',
    options: ['Paris Saint-Germain', 'Manchester City', 'Inter Miami', 'Al Hilal'],
  },
  {
    question: 'Who is Real Madrid’s all-time top scorer?',
    options: ['Cristiano Ronaldo', 'Karim Benzema', 'Raúl', 'Alfredo Di Stéfano'],
  },
  {
    question: 'Which club plays at Anfield?',
    options: ['Liverpool', 'Everton', 'Manchester City', 'Newcastle United'],
  },
  {
    question: 'Which club plays at Old Trafford?',
    options: ['Manchester United', 'Manchester City', 'Leeds United', 'Everton'],
  },
  {
    question: 'Which club plays at the Santiago Bernabéu?',
    options: ['Real Madrid', 'Atlético Madrid', 'Barcelona', 'Sevilla'],
  },
  {
    question: 'Which club plays at Signal Iduna Park?',
    options: ['Borussia Dortmund', 'Bayern Munich', 'Schalke', 'RB Leipzig'],
  },
  {
    question: 'Who beat Nigeria in the 2023 Africa Cup of Nations final?',
    options: ['Ivory Coast', 'Egypt', 'Senegal', 'Cameroon'],
  },
  {
    question: 'Who won the Africa Cup of Nations in 2022?',
    options: ['Senegal', 'Egypt', 'Cameroon', 'Algeria'],
  },
  {
    question: 'Who did Nigeria beat in the 1994 Africa Cup of Nations final?',
    options: ['Zambia', 'Ivory Coast', 'Egypt', 'Ghana'],
  },
  {
    question: 'Who won the 2015 Copa América?',
    options: ['Chile', 'Argentina', 'Colombia', 'Brazil'],
  },
  {
    question: 'Which tournament did Lionel Messi win with Argentina in 2021?',
    options: ['Copa América', 'Gold Cup', 'Nations League', 'Olympic Games'],
  },
  {
    question: 'Which card sends a player off?',
    options: ['Red', 'Yellow', 'Green', 'Blue'],
  },
  {
    question: 'Which country first wrote down the modern rules of football?',
    options: ['England', 'Brazil', 'Scotland', 'Italy'],
  },
];
