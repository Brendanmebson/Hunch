import {
  clubByName,
  outfitProblem,
  parseOutfit,
  pricedPieceById,
  STARTING_COINS,
  type Outfit,
} from '@hunch/scoring';
import {
  InsufficientCoinsError,
  NotOwnedError,
  ShopRuleError,
  type CodeCheckResult,
  type CodeSendResult,
  type PlayerProfile,
} from '../data-source';
import type { SeedPlayerState } from './state';

/** The demo sends no messages, so it takes this code. */
const DEMO_CODE = '123456';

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
    if (photo !== null && !photo.startsWith('data:image/jpeg;base64,'))
      throw new ShopRuleError('Pick a photo to use');
    writeState((state) => ({ ...state, photo }));
  };

  /** The demo's other players are made up, so none of them has chosen a picture. */
  const getMemberPictures = async (): Promise<Readonly<Record<string, string>>> => ({});

  /** The demo's other players are made up, so none of them has saved a character. */
  const getMemberOutfits = async (): Promise<Readonly<Record<string, Outfit>>> => ({});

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

  const getReminders = async (): Promise<boolean> => readState().reminders;

  const setReminders = async (on: boolean): Promise<void> => {
    writeState((state) => ({ ...state, reminders: on }));
  };

  const getWhatsApp = async (): Promise<string | null> => readState().whatsapp;

  const startWhatsAppVerification = async (phone: string): Promise<CodeSendResult> => {
    writeState((state) => ({ ...state, whatsappPending: phone }));
    return { status: 'sent', demoCode: DEMO_CODE };
  };

  const confirmWhatsApp = async (code: string): Promise<CodeCheckResult> => {
    const pending = readState().whatsappPending;
    if (!pending) return 'expired';
    if (code !== DEMO_CODE) return 'wrong';
    writeState((state) => ({ ...state, whatsapp: pending, whatsappPending: null }));
    return 'verified';
  };

  const removeWhatsApp = async (): Promise<void> => {
    writeState((state) => ({ ...state, whatsapp: null, whatsappPending: null }));
  };

  /** The demo has nobody to measure, so events go nowhere. */
  const trackEvent = async (): Promise<void> => undefined;

  return {
    getProfile,
    saveOutfit,
    setProfilePhoto,
    getMemberPictures,
    getMemberOutfits,
    setFavouriteClub,
    buyWear,
    getReminders,
    setReminders,
    // The demo has no server to send anything, so there is nothing to keep.
    savePushSubscription: async () => undefined,
    removePushSubscription: async () => undefined,
    getWhatsApp,
    startWhatsAppVerification,
    confirmWhatsApp,
    removeWhatsApp,
    trackEvent,
  };
};
