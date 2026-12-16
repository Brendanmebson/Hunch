import { seededRandom } from '@hunch/markets';
import { describe, expect, it } from 'vitest';
import { buildCareerRounds, CAREER_ROUNDS } from './career-logic';
import { DUELS, lineAnswer, nextRound, winnerOf } from './compare-logic';
import { buildDeck, crestScore, PAIRS } from './crest-logic';
import { compareGuess, mysteryPlayerFor, mysteryScore } from './mystery-logic';
import { answerOf, buildScene } from './offside-logic';
import { PLAYERS } from './players';
import { buildScrambles, isCorrectName, SCRAMBLE_ROUNDS } from './scramble-logic';
import { gradeWord, WORDS, wordFor } from './word-logic';

const find = (name: string) => {
  const player = PLAYERS.find((candidate) => candidate.name === name);
  if (!player) throw new Error(`No player called ${name}`);
  return player;
};

describe('mystery player', () => {
  it('picks the same player for everyone on a date', () => {
    expect(mysteryPlayerFor('2026-12-16')).toEqual(mysteryPlayerFor('2026-12-16'));
  });

  it('grades a guess attribute by attribute', () => {
    const result = compareGuess(find('Federico Dimarco'), find('Nicolò Barella'), 2026);
    expect(result.country).toBe('exact');
    expect(result.league).toBe('exact');
    expect(result.club).toBe('exact');
    expect(result.position).toBe('miss');
    expect(result.number).toMatchObject({ match: 'miss', arrow: 'down', value: 32 });
    expect(result.age.match).toBe('exact');
  });

  it('calls an age or number within two "close", with an arrow towards the answer', () => {
    const result = compareGuess(find('Federico Valverde'), find('Nicolò Barella'), 2026);
    expect(result.age).toMatchObject({ match: 'close', arrow: 'up' });
    expect(result.number).toMatchObject({ match: 'miss', arrow: 'up' });
  });

  it('scores sooner finds higher', () => {
    expect(mysteryScore(1, true)).toBe(8);
    expect(mysteryScore(8, true)).toBe(1);
    expect(mysteryScore(8, false)).toBe(0);
  });
});

describe('football word', () => {
  it('has only five letter words', () => {
    expect(WORDS.every((word) => word.length === 5)).toBe(true);
    expect(wordFor('2026-12-16')).toBe(wordFor('2026-12-16'));
  });

  it('counts a repeated letter once', () => {
    expect(gradeWord('SASSY', 'GOALS')).toEqual(['near', 'near', 'miss', 'miss', 'miss']);
    expect(gradeWord('GOALS', 'GOALS')).toEqual(['hit', 'hit', 'hit', 'hit', 'hit']);
    expect(gradeWord('LOOSE', 'GOALS')).toEqual(['near', 'hit', 'miss', 'near', 'miss']);
  });
});

describe('higher or lower', () => {
  it('never pairs equal values, and always has a right answer', () => {
    const random = seededRandom(42);
    const kinds = new Set<string>();
    for (let index = 0; index < 400; index++) {
      const round = nextRound(random);
      kinds.add(round.kind);
      if (round.kind === 'pair') {
        expect(round.a.value).not.toBe(round.b.value);
        const winner = winnerOf(round);
        const loser = winner === round.a ? round.b : round.a;
        expect(round.duel.isBiggerRight ? winner.value > loser.value : winner.value < loser.value).toBe(true);
      } else {
        expect(round.line).not.toBe(round.subject.value);
        expect(lineAnswer(round)).toBe(round.subject.value > round.line);
      }
    }
    expect([...kinds].toSorted()).toEqual(['line', 'pair']);
  });

  it('has several kinds of question, each with enough to compare', () => {
    expect(DUELS.length).toBeGreaterThanOrEqual(6);
    for (const duel of DUELS) expect(new Set(duel.contenders.map((one) => one.value)).size).toBeGreaterThan(5);
  });
});

describe('career path', () => {
  it('asks five players, each answerable from the options', () => {
    const rounds = buildCareerRounds(seededRandom(7));
    expect(rounds).toHaveLength(CAREER_ROUNDS);
    for (const { career, options } of rounds) {
      expect(options).toHaveLength(4);
      expect(new Set(options).size).toBe(4);
      expect(options).toContain(career.name);
    }
  });
});

describe('crest match', () => {
  it('deals every club twice', () => {
    const deck = buildDeck(seededRandom(3));
    expect(deck).toHaveLength(PAIRS * 2);
    for (const card of deck) expect(deck.filter((other) => other.club === card.club)).toHaveLength(2);
  });

  it('takes a point off for each move over perfect', () => {
    expect(crestScore(8)).toBe(10);
    expect(crestScore(12)).toBe(6);
    expect(crestScore(40)).toBe(0);
  });
});

describe('offside', () => {
  it('always has a clear call, measured against the second-last defender', () => {
    const random = seededRandom(99);
    for (let index = 0; index < 300; index++) {
      const scene = buildScene(random);
      const [, secondLast] = scene.defenders.map((spot) => spot.depth).toSorted((a, b) => a - b);
      expect(secondLast).toBeCloseTo(scene.line);
      expect(Math.abs(scene.target.depth - scene.line)).toBeGreaterThanOrEqual(3);
      expect(scene.isOffside).toBe(scene.target.depth < scene.line);
      expect(scene.carrier.depth).toBeGreaterThan(scene.target.depth);
      expect(scene.runs.defenders).toHaveLength(scene.defenders.length);
      expect(scene.runs.attackers).toHaveLength(scene.attackers.length);
      expect(scene.home).not.toBe(scene.away);
    }
  });

  it('plays on to a goal, corner or goal kick, and offside overrides all of them', () => {
    const random = seededRandom(21);
    const scenes = Array.from({ length: 200 }, () => buildScene(random));
    expect(new Set(scenes.map((scene) => scene.outcome))).toEqual(new Set(['goal', 'corner', 'goalKick']));
    for (const scene of scenes) {
      expect(answerOf(scene)).toBe(scene.isOffside ? 'offside' : scene.outcome);
      // Inside the posts (width 18 to 40) only for a goal.
      expect(scene.aim >= 18 && scene.aim <= 40).toBe(scene.outcome === 'goal');
    }
  });

  it('attacks both ways, with both teams on the ball', () => {
    const random = seededRandom(5);
    const scenes = Array.from({ length: 80 }, () => buildScene(random));
    expect(new Set(scenes.map((scene) => scene.direction))).toEqual(new Set(['left', 'right']));
    expect(new Set(scenes.map((scene) => scene.attacking))).toEqual(new Set(['home', 'away']));
  });
});

describe('scrambled', () => {
  it('jumbles five different surnames and accepts them typed without accents', () => {
    const scrambles = buildScrambles(seededRandom(11));
    expect(scrambles).toHaveLength(SCRAMBLE_ROUNDS);
    expect(new Set(scrambles.map((scramble) => scramble.player.name)).size).toBe(SCRAMBLE_ROUNDS);
    for (const { player, letters } of scrambles) {
      expect(letters.toLowerCase()).not.toBe((player.name.split(' ').at(-1) ?? '').toLowerCase());
    }
    expect(isCorrectName('odegaard', find('Martin Ødegaard'))).toBe(true);
    expect(isCorrectName('Martin Ødegaard', find('Martin Ødegaard'))).toBe(true);
    expect(isCorrectName('', find('Martin Ødegaard'))).toBe(false);
  });
});
