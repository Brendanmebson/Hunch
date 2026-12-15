import { describe, expect, it } from 'vitest';
import {
  CLUBS,
  clashingExtras,
  clubByName,
  DEFAULT_OUTFIT,
  outfitProblem,
  parseOutfit,
  sameOutfit,
  toggleExtra,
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

describe('character', () => {
  it('keeps a female character and treats older looks as male', () => {
    expect(parseOutfit({ body: 'bd-female' }).body).toBe('bd-female');
    expect(parseOutfit({ top: 'top-gold' }).body).toBe('bd-male');
  });
});

describe('pose', () => {
  it('starts relaxed, keeps a known pose and ignores an unknown one', () => {
    expect(DEFAULT_OUTFIT.pose).toBe('ps-relaxed');
    expect(parseOutfit({ pose: 'ps-cheer' }).pose).toBe('ps-cheer');
    expect(parseOutfit({ pose: 'ps-nope' }).pose).toBe('ps-relaxed');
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
    expect(outfitProblem({ ...DEFAULT_OUTFIT, extras: ['ex-jetpack'] }, [])).toBe('unknown_piece');
  });

  it('prices hairstyles like clothes', () => {
    const mohawk = { ...DEFAULT_OUTFIT, hair: 'hs-mohawk' };
    expect(unownedPieces(mohawk, []).map((piece) => piece.id)).toEqual(['hs-mohawk']);
    expect(outfitProblem(mohawk, [])).toBe('not_owned');
    expect(outfitProblem(mohawk, ['hs-mohawk'])).toBeNull();
  });

  it('lists paid accessories as well', () => {
    const shaded = { ...DEFAULT_OUTFIT, extras: ['ex-shades'] };
    expect(outfitProblem(shaded, [])).toBe('not_owned');
    expect(outfitProblem(shaded, ['ex-shades'])).toBeNull();
  });
});

describe('accessories', () => {
  it('lets a hat and glasses be worn together, but not a hat and a headband', () => {
    expect(clashingExtras(['ex-bucket', 'ex-glasses'])).toBeNull();
    expect(clashingExtras(['ex-headband', 'ex-bucket'])).toEqual(['ex-headband', 'ex-bucket']);
    expect(outfitProblem({ ...DEFAULT_OUTFIT, extras: ['ex-headband', 'ex-bucket'] }, [])).toBe('zone_clash');
  });

  it('swaps out the piece in the same zone when a new one is tapped', () => {
    expect(toggleExtra(['ex-headband', 'ex-glasses'], 'ex-bucket')).toEqual(['ex-glasses', 'ex-bucket']);
    expect(toggleExtra(['ex-bucket'], 'ex-bucket')).toEqual([]);
  });

  it('keeps old single-extra outfits working', () => {
    expect(parseOutfit({ extra: 'ex-chain' }).extras).toEqual(['ex-chain']);
    expect(parseOutfit({ extra: 'ex-none' }).extras).toEqual([]);
    expect(parseOutfit({ extras: ['ex-cap', 'ex-bucket', 'ex-glasses'] }).extras).toEqual([
      'ex-cap',
      'ex-glasses',
    ]);
  });

  it('knows when two outfits look the same', () => {
    expect(sameOutfit(DEFAULT_OUTFIT, { ...DEFAULT_OUTFIT, extras: [] })).toBe(true);
    expect(sameOutfit(DEFAULT_OUTFIT, { ...DEFAULT_OUTFIT, extras: ['ex-watch'] })).toBe(false);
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
