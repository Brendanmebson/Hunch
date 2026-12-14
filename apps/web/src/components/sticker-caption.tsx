'use client';

import { createContext, useContext } from 'react';

const Caption = createContext<string | null>(null);

/** Replaces the words drawn on the stickers inside it. Null leaves them as drawn. */
export const StickerCaption = Caption.Provider;

export const useStickerCaption = (drawn: string): string => useContext(Caption)?.toUpperCase() ?? drawn;
