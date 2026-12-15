'use client';

import { KIT_NUMBER_MAX, toKitNumber } from '@hunch/scoring';
import { useId } from 'react';
import { Input } from '@/components/ui/input';

type KitNumberFieldProps = {
  readonly value: number | null;
  readonly onChange: (value: number | null) => void;
  readonly disabled?: boolean;
  readonly className?: string;
};

/** The player's favourite number, 1 to 99. Anything else reads as empty. */
export const KitNumberField = ({ value, onChange, disabled = false, className }: KitNumberFieldProps) => {
  const id = useId();
  return (
    <div className={className}>
      <label htmlFor={id} className="text-small font-semibold">
        Favourite number
      </label>
      <Input
        id={id}
        type="text"
        inputMode="numeric"
        autoComplete="off"
        maxLength={2}
        placeholder={`1 to ${KIT_NUMBER_MAX}`}
        value={value === null ? '' : String(value)}
        disabled={disabled}
        onChange={(event) => onChange(toKitNumber(Number(event.target.value.replace(/\D/g, ''))))}
        className="mt-2 w-28 text-center font-display text-title font-bold tabular-nums"
      />
    </div>
  );
};
