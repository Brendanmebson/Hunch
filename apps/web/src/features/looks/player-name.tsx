'use client';

import { YOU } from '@hunch/supabase';
import { cn } from '@/lib/cn';
import { useLooks } from './use-looks';

export const ProTag = ({ className }: { readonly className?: string }) => (
  <span
    className={cn(
      'ml-1 inline-block rounded-sm bg-referee px-1 align-[1px] font-sans text-micro leading-tight font-bold text-referee-ink',
      className,
    )}
  >
    PRO
  </span>
);

/** A player's name. The signed-in player's shows their name colour and PRO tag. */
export const PlayerName = ({ name }: { readonly name: string }) => {
  const looks = useLooks();
  if (name !== YOU) return <>{name}</>;
  return (
    <>
      <span
        className={looks.nameColour ? 'font-bold' : undefined}
        style={looks.nameColour ? { color: looks.nameColour } : undefined}
      >
        {name}
      </span>
      {looks.hasPro ? <ProTag /> : null}
    </>
  );
};
