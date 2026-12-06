import {
  clubByName,
  outfitProblem,
  parseOutfit,
  pricedPieceById,
  STARTING_COINS,
  type Outfit,
} from '@hunch/scoring';
import { InsufficientCoinsError, NotOwnedError, ShopRuleError, type PlayerProfile } from '../data-source';
import type { SeedPlayerState } from './state';

type ProfileDeps = {
  readonly readState: () => SeedPlayerState;
  readonly writeState: (change: (state: SeedPlayerState) => SeedPlayerState) => void;
};

/** The character, its wardrobe and the player's club, for the seed data source. */
export const createSeedProfile = ({ readState, writeState }: ProfileDeps) => {
  const getProfile = async (): Promise<PlayerProfile> => {
    const state = readState();
    return {
      favouriteClub: clubByName(state.favouriteClub)?.name ?? null,
      outfit: parseOutfit(state.outfit),
      photo: state.photo,
    };
  };

  const setProfilePhoto = async (photo: string | null): Promise<void> => {
    if (photo !== null && !photo.startsWith('data:image/jpeg;base64,')) throw new ShopRuleError('Pick a photo to use');
    writeState((state) => ({ ...state, photo }));
  };

  const saveOutfit = async (outfit: Outfit): Promise<void> => {
    const problem = outfitProblem(outfit, readState().ownedItemIds);
    if (problem === 'not_owned') throw new NotOwnedError('Buy the pieces before wearing them');
    if (problem) throw new ShopRuleError('That outfit has something that isn’t in the wardrobe');
    writeState((state) => ({ ...state, outfit }));
  };

  const setFavouriteClub = async (club: string): Promise<void> => {
    const known = clubByName(club);
    if (!known) throw new ShopRuleError('Pick one of the clubs on the list');
    writeState((state) => ({ ...state, favouriteClub: known.name }));
  };

  const buyWear = async (pieceId: string): Promise<void> => {
    const piece = pricedPieceById(pieceId);
    if (!piece || piece.price === 0) throw new ShopRuleError('That piece isn’t for sale');
    writeState((state) => {
      if (state.ownedItemIds.includes(piece.id)) throw new ShopRuleError('You already own that');
      const balance = state.coinLedger.reduce((sum, delta) => sum + delta, STARTING_COINS);
      if (balance < piece.price) throw new InsufficientCoinsError(`Needs ${piece.price} coins`);
      return {
        ...state,
        coinLedger: [...state.coinLedger, -piece.price],
        ownedItemIds: [...state.ownedItemIds, piece.id],
      };
    });
  };

  return { getProfile, saveOutfit, setProfilePhoto, setFavouriteClub, buyWear };
};
