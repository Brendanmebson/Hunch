import type { LeagueContenders, SeasonPlayer } from '@hunch/types';

/**
 * Who's in the running for each 2026/27 award, from the scoring, assist and clean-sheet
 * tables in December 2026. Each player's club was checked against its squad list.
 */
/** "Name|Club" or "Name|Club|Name on the squad list", one player a line, favourites first. */
const players = (list: string): readonly SeasonPlayer[] =>
  list
    .trim()
    .split('\n')
    .map((line) => {
      const [name = '', club = '', squadName] = line.trim().split('|');
      return { name, club, ...(squadName ? { squadName } : {}) };
    });

export const SEASON_CONTENDERS: Readonly<Record<string, LeagueContenders>> = {
  'Premier League': {
    goldenBoot: players(`
      Erling Haaland|Man City
      Alexander Isak|Liverpool
      Dominic Calvert-Lewin|Leeds United
      João Pedro|Chelsea
      Cole Palmer|Chelsea
      Thierno Barry|Everton
      Morgan Rogers|Chelsea
      Nicolas Jackson|Aston Villa
      Harvey Barnes|Newcastle
      Evanilson|Bournemouth
      Bryan Mbeumo|Man United
      Bruno Fernandes|Man United
      Rayan Cherki|Man City
      Kai Havertz|Arsenal
      Marcus Tavernier|Bournemouth
    `),
    topAssist: players(`
      Declan Rice|Arsenal
      Florian Wirtz|Liverpool
      Bruno Fernandes|Man United
      Cole Palmer|Chelsea
      Pedro Neto|Chelsea
      Rayan Cherki|Man City
      Morgan Gibbs-White|Nottingham Forest
      Bradley Barcola|Liverpool
      Evanilson|Bournemouth
      Josko Gvardiol|Man City
      Pascal Gross|Brighton
      John McGinn|Aston Villa
      Andy Robertson|Tottenham
      Johan Manzambi|Aston Villa
      Jaidon Anthony|Brentford
    `),
    goldenGlove: players(`
      David Raya|Arsenal
      Bart Verbruggen|Brighton
      Alisson|Liverpool
      Gianluigi Donnarumma|Man City
      Jordan Pickford|Everton
      Antonin Kinsky|Tottenham
      Caoimhin Kelleher|Brentford
      James Trafford|Leeds United
      Djordje Petrovic|Bournemouth
      Robin Roefs|Sunderland
    `),
  },
  'La Liga': {
    goldenBoot: players(`
      Raphinha|Barcelona
      Kylian Mbappé|Real Madrid
      Lamine Yamal|Barcelona
      Vinícius Júnior|Real Madrid
      Jude Bellingham|Real Madrid
      Ante Budimir|Osasuna
      Yassir Zabiri|Racing Santander|M. Zabiri
      Fermín López|Barcelona
      Jonathan David|Atlético Madrid
      Gabriel Jesus|Barcelona
      Álex Baena|Atlético Madrid|Alejandro Baena
      Georges Mikautadze|Villarreal
      Roberto Fernández|Espanyol
      Sergio Camello|Rayo Vallecano
      Álex Berenguer|Athletic Club
    `),
    topAssist: players(`
      Lamine Yamal|Barcelona
      Arda Güler|Real Madrid
      Julián Álvarez|Atlético Madrid
      Pedri|Barcelona
      Alberto Moleiro|Villarreal
      Raphinha|Barcelona
      Fermín López|Barcelona
      Anthony Gordon|Barcelona
      Jude Bellingham|Real Madrid
      Álex Berenguer|Athletic Club
      Mikel Oyarzabal|Real Sociedad
      Dani Olmo|Barcelona
      Javi Hernández|Espanyol|Javier Hernández
      Iñigo Vicente|Racing Santander
      Karim Adeyemi|Barcelona
    `),
    goldenGlove: players(`
      Joan García|Barcelona
      Thibaut Courtois|Real Madrid
      Jan Oblak|Atlético Madrid
      Unai Simón|Athletic Club
      Álex Remiro|Real Sociedad
      Luiz Júnior|Villarreal
      Marko Dmitrovic|Espanyol
      David Soria|Getafe
      Sergio Herrera|Osasuna
      Augusto Batalla|Rayo Vallecano
    `),
  },
  'Serie A': {
    goldenBoot: players(`
      Donyell Malen|Roma
      Lautaro Martínez|Inter
      Marcus Thuram|Inter
      Pio Esposito|Inter|F. Esposito
      Nikola Krstovic|Atalanta
      Gustavo Varela|Monza
      Christian Pulisic|AC Milan
      Kevin De Bruyne|Napoli
      Nico Paz|Como
      Tasos Douvikas|Como
      Adrien Rabiot|AC Milan
      Mateo Pellegrino|Fiorentina
      Antonio Raimondo|Frosinone
      Tijjani Noslin|Lazio
      Matías Soulé|Roma
    `),
    topAssist: players(`
      Mattia Zaccagni|Lazio
      Nicola Zalewski|Atalanta
      Nico Paz|Como
      Paulo Dybala|Roma
      Adrien Rabiot|AC Milan
      Kevin De Bruyne|Napoli
      Charles De Ketelaere|Atalanta
      Juan Miranda|Bologna
      Andy Diouf|Inter
      Wesley|Roma
      Tijjani Noslin|Lazio
      Yan Couto|Como
      Diego Moreira|AC Milan
      Nicolò Cambiaghi|Bologna
      Farès Ghedjemis|Frosinone
    `),
    goldenGlove: players(`
      Guglielmo Vicario|Juventus
      Mike Maignan|AC Milan
      Mile Svilar|Roma
      Josep Martínez|Inter
      Alex Meret|Napoli
      Marco Carnesecchi|Atalanta
      Jean Butez|Como
      Christos Mandas|Lazio
      David de Gea|Fiorentina
      Lukasz Skorupski|Bologna
    `),
  },
  Bundesliga: {
    goldenBoot: players(`
      Harry Kane|Bayern
      Patrik Schick|Leverkusen
      Niclas Füllkrug|Werder Bremen
      Serhou Guirassy|Dortmund
      Michael Olise|Bayern
      Jonathan Burkardt|Eintracht Frankfurt
      Younes Ebnoutalib|Eintracht Frankfurt
      Phillip Tietz|Mainz
      Felix Nmecha|Dortmund
      Michael Gregoritsch|Augsburg
      Said El Mala|Köln
      Igor Matanovic|Freiburg
      Christopher Nkunku|RB Leipzig
      Rômulo|RB Leipzig
      Ermedin Demirovic|Stuttgart
    `),
    topAssist: players(`
      Harry Kane|Bayern
      Michael Olise|Bayern
      Antonio Nusa|RB Leipzig
      Fabian Rieder|Augsburg
      Marco Grüll|Werder Bremen
      Brajan Gruda|RB Leipzig
      Maximilian Beier|Dortmund
      Aleix García|Leverkusen
      Ibrahim Maza|Leverkusen
      Nadiem Amiri|Mainz
      Joey Veerman|Dortmund
      Said El Mala|Köln
      Miguel Gutiérrez|Leverkusen
      Sheraldo Becker|Mainz
      Derry Scherhant|Freiburg
    `),
    goldenGlove: players(`
      Gregor Kobel|Dortmund
      Manuel Neuer|Bayern
      Jonas Urbig|Bayern
      Mark Flekken|Leverkusen
      Maarten Vandevoordt|RB Leipzig
      Noah Atubolu|Eintracht Frankfurt
      Daniel Heuer Fernandes|Hamburg
      Finn Dahmen|Augsburg
      Robin Zentner|Mainz
      Mio Backhaus|Freiburg
    `),
  },
  'Ligue 1': {
    goldenBoot: players(`
      Ousmane Dembélé|PSG
      Ferran Torres|PSG
      Esteban Lepaul|Rennes
      Amine Gouiri|Marseille
      Lassine Sinayoko|Paris FC
      Elye Wahi|Nice
      Ayase Ueda|Lille
      Matthis Abline|Monaco
      Cameron Archer|Auxerre
      Ludovic Ajorque|Brest
      Casper Tengstedt|Toulouse
      Abdallah Sima|Lens
      Florian Thauvin|Lens
      Boulaye Dia|Rennes
      Igor Paixão|Marseille
    `),
    topAssist: players(`
      Florian Thauvin|Lens
      Achraf Hakimi|PSG
      Mika Godts|PSG
      Corentin Tolisso|Lyon
      Cristian Cásseres|Toulouse
      Lassine Sinayoko|Paris FC
      Amine Gouiri|Marseille
      Jonathan Clauss|Nice
      Sofiane Diop|Nice
      Gessime Yassine|Strasbourg
      Kamory Doumbia|Brest
      Pablo Pagis|Paris FC
      Adrien Thomasson|Rennes
      Gauthier Hein|Nice
      Romain Faivre|Auxerre
    `),
    goldenGlove: players(`
      Matvey Safonov|PSG
      Lucas Chevalier|PSG
      Yvon Mvogo|Lorient
      Robin Risser|Lens
      Berke Özer|Lille
      Brice Samba|Rennes
      Yehvann Diouf|Nice
      Lukas Hradecky|Monaco
      Dominik Greif|Lyon
      Guillaume Restes|Toulouse
    `),
  },
};

/** The 30 in the running for the 2027 Ballon d'Or, favourites first. */
export const BALLON_DOR_CONTENDERS: readonly SeasonPlayer[] = players(`
  Lamine Yamal|Barcelona
  Kylian Mbappé|Real Madrid
  Michael Olise|Bayern
  Jude Bellingham|Real Madrid
  Raphinha|Barcelona
  Harry Kane|Bayern
  Erling Haaland|Man City
  Rodri|Barcelona
  Vinícius Júnior|Real Madrid
  Ousmane Dembélé|PSG
  Désiré Doué|PSG
  Yan Diomande|Real Madrid
  Pedri|Barcelona
  Vitinha|PSG
  Declan Rice|Arsenal
  Cole Palmer|Chelsea
  Rayan Cherki|Man City
  Pau Cubarsí|Barcelona
  João Neves|PSG
  Khvicha Kvaratskhelia|PSG
  Achraf Hakimi|PSG
  Julián Álvarez|Atlético Madrid
  Lautaro Martínez|Inter
  Florian Wirtz|Liverpool
  Bukayo Saka|Arsenal
  Jamal Musiala|Bayern
  Federico Valverde|Real Madrid
  Luis Díaz|Bayern
  Alexander Isak|Liverpool
  Bruno Fernandes|Man United
`);
