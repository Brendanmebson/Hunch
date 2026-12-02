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
type PlayerNameProps = {
  readonly name: string;
  /** On an always-dark band (the pitch-green headers), use the light shade of the name colour. */
  readonly onDark?: boolean;
};

export const PlayerName = ({ name, onDark = false }: PlayerNameProps) => {
  const looks = useLooks();
  if (name !== YOU) return <>{name}</>;
  const colour = onDark ? looks.nameColourOnDark : looks.nameColour;
  return (
    <>
      <span className={colour ? 'font-bold' : undefined} style={colour ? { color: colour } : undefined}>
        {name}
      </span>
      {looks.hasPro ? <ProTag /> : null}
    </>
  );
};
