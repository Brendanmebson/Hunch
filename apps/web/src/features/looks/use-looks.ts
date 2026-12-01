'use client';

import { shopItemById } from '@hunch/scoring';
import type { LookSlot } from '@hunch/types';
import { useEntitlementsQuery } from '@/lib/data/queries';

export type Looks = {
  readonly hasPro: boolean;
  readonly nameColour: string | null;
  readonly frameColour: string | null;
  /** The chalk frame is a dashed white ring on a pitch-green avatar. */
  readonly isChalkFrame: boolean;
  readonly retroCrests: boolean;
  readonly slipColour: string | null;
};

const NO_LOOKS: Looks = {
  hasPro: false,
  nameColour: null,
  frameColour: null,
  isChalkFrame: false,
  retroCrests: false,
  slipColour: null,
};

/** The player's equipped looks and Pro status, as the rest of the app draws them. */
export const useLooks = (): Looks => {
  const { data: entitlements } = useEntitlementsQuery();
  if (!entitlements) return NO_LOOKS;
  const valueIn = (slot: LookSlot): string | null => {
    const item = shopItemById(entitlements.equipped[slot] ?? '');
    return item?.category === 'look' ? item.value : null;
  };
  return {
    hasPro: entitlements.isPro || entitlements.groupProGroupId !== null,
    nameColour: valueIn('name'),
    frameColour: valueIn('frame'),
    isChalkFrame: entitlements.equipped.frame === 'fr-chalk',
    retroCrests: valueIn('crest') === 'retro',
    slipColour: valueIn('theme'),
  };
};
