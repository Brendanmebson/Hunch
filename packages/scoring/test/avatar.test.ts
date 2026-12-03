import { describe, expect, it } from 'vitest';
import {
  CLUBS,
  clubByName,
  DEFAULT_OUTFIT,
  outfitProblem,
  parseOutfit,
  unownedPieces,
  WARDROBE,
  WEAR_SLOTS,
  wearPiecesIn,
} from '../src';

describe('wardrobe', () => {
  it('has unique ids and at least one free piece in every slot', () => {
    expect(new Set(WARDROBE.map((piece) => piece.id)).size).toBe(WARDROBE.length);
    for (const slot of WEAR_SLOTS) {
      expect(wearPiecesIn(slot).some((piece) => piece.price === 0)).toBe(true);
    }
  });

  it('dresses new players only in free pieces', () => {
    expect(outfitProblem(DEFAULT_OUTFIT, [])).toBeNull();
  });
});

describe('parseOutfit', () => {
  it('keeps known values and falls back per field', () => {
    expect(parseOutfit({ top: 'top-gold', hair: 'hs-nope', skin: 4 })).toEqual({
      ...DEFAULT_OUTFIT,
      top: 'top-gold',
    });
    expect(parseOutfit(null)).toEqual(DEFAULT_OUTFIT);
  });
});

describe('outfitProblem', () => {
  const golden = { ...DEFAULT_OUTFIT, top: 'top-gold', boots: 'boot-gold' };

  it('lists paid pieces that are not owned', () => {
    expect(unownedPieces(golden, ['boot-gold']).map((piece) => piece.id)).toEqual(['top-gold']);
    expect(outfitProblem(golden, ['boot-gold'])).toBe('not_owned');
    expect(outfitProblem(golden, ['boot-gold', 'top-gold'])).toBeNull();
  });

  it('rejects ids that are not in the wardrobe', () => {
    expect(outfitProblem({ ...DEFAULT_OUTFIT, extra: 'ex-jetpack' }, [])).toBe('unknown_piece');
  });
});

describe('clubs', () => {
  it('finds clubs by name and has unique names', () => {
    expect(new Set(CLUBS.map((club) => club.name)).size).toBe(CLUBS.length);
    expect(clubByName('Arsenal')?.league).toBe('Premier League');
    expect(clubByName('Nowhere FC')).toBeUndefined();
    expect(clubByName(null)).toBeUndefined();
  });
});
