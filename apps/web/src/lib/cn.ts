import { clsx, type ClassValue } from 'clsx';
import { extendTailwindMerge } from 'tailwind-merge';
import { fluidFontSize, fontSize, radius } from '@hunch/ui-tokens';

/**
 * tailwind-merge has to know the token names. Without this it reads
 * `text-small` as a colour and silently drops the real colour class next to it.
 */
const twMerge = extendTailwindMerge({
  extend: {
    theme: {
      text: [...Object.keys(fontSize), ...Object.keys(fluidFontSize)],
      radius: Object.keys(radius),
    },
  },
});

export const cn = (...inputs: ClassValue[]): string => twMerge(clsx(inputs));
