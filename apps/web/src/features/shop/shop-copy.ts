import { InsufficientCoinsError, ShopRuleError } from '@hunch/supabase';
import { CheckoutError } from '@/lib/payments/start-purchase';

/** What to tell the player when a purchase or reward fails. */
export const shopErrorMessage = (error: unknown): string => {
  if (error instanceof InsufficientCoinsError) return 'Not enough coins for that yet.';
  if (error instanceof ShopRuleError || error instanceof CheckoutError) return error.message;
  return 'That didn’t go through. Check your connection and try again.';
};

const naira = new Intl.NumberFormat('en-NG', {
  style: 'currency',
  currency: 'NGN',
  maximumFractionDigits: 0,
});
export const formatNaira = (amount: number): string => naira.format(amount);

export const coinCount = new Intl.NumberFormat('en-NG');
