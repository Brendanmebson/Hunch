import { InsufficientCoinsError, NotOwnedError, ShopRuleError } from '../data-source';

type PostgrestLikeError = { readonly message: string; readonly details?: string | null };

/** Turns the database's error codes (raised by the RPCs) into the app's own errors. */
export const toDomainError = (error: PostgrestLikeError): Error => {
  const code = error.message.trim();
  if (code === 'insufficient_coins') return new InsufficientCoinsError(error.details ?? 'Not enough coins');
  if (code === 'not_owned') return new NotOwnedError('You don’t own that');
  if (
    [
      'already_owned',
      'not_your_group',
      'reward_not_ready',
      'unknown_item',
      'unknown_gift',
      'not_in_group',
      'needs_pro',
      'starter_pack_used',
      'unknown_club',
      'invalid_outfit',
    ].includes(code)
  ) {
    return new ShopRuleError(SHOP_RULE_MESSAGES[code] ?? 'That isn’t allowed');
  }
  return new Error(error.message);
};

const SHOP_RULE_MESSAGES: Record<string, string> = {
  already_owned: 'You already own that',
  not_your_group: 'Group perks belong to one of your private groups',
  reward_not_ready: 'That reward isn’t ready to claim',
  unknown_item: 'That item isn’t in the shop',
  unknown_gift: 'Unknown gift',
  not_in_group: 'Gifts go to members of this group',
  needs_pro: 'The Pro track comes with Hunch Pro',
  starter_pack_used: 'The starter pack is for your first purchase only',
  unknown_club: 'Pick one of the clubs on the list',
  invalid_outfit: 'That outfit has something that isn’t in the wardrobe',
};

/** Throws the matching domain error when a query failed. */
export const orThrow = <T>(result: { readonly data: T; readonly error: PostgrestLikeError | null }): T => {
  if (result.error) throw toDomainError(result.error);
  return result.data;
};
