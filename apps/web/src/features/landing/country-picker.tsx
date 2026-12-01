'use client';

import { ChevronDown, Globe } from 'lucide-react';
import { useCountry } from '@/components/country-provider';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { COUNTRIES, COUNTRY_CODES, isCountryCode } from '@/lib/countries';

/** Sets the country used for prices and the sample group on the landing page. */
export const CountryPicker = () => {
  const { country, setCountry } = useCountry();
  const shortLabel = country.code === 'INTL' ? 'Intl' : country.code;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label={`Country: ${country.name}. Change country`}
        className="inline-flex min-h-11 items-center gap-1.5 rounded-lg px-3 text-small font-semibold text-ink transition-colors outline-none hover:bg-ink/5 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-focus data-[state=open]:bg-ink/5"
      >
        <Globe aria-hidden="true" className="size-4" />
        {shortLabel}
        <ChevronDown aria-hidden="true" className="size-3.5 text-mute" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="max-h-[min(70vh,28rem)] overflow-y-auto">
        <DropdownMenuLabel>Prices and sample group for</DropdownMenuLabel>
        <DropdownMenuRadioGroup
          value={country.code}
          onValueChange={(value) => {
            if (isCountryCode(value)) setCountry(value);
          }}
        >
          {COUNTRY_CODES.map((code) => (
            <DropdownMenuRadioItem key={code} value={code}>
              {COUNTRIES[code].name}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};
