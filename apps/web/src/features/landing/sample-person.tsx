'use client';

import { useCountry } from '@/components/country-provider';
import { Avatar } from './avatar';
import { sampleNameFor, SAMPLE_PEOPLE, type SamplePerson } from './content';

/** A sample player's name, as the visitor's country would have it. */
export const PersonName = ({ who }: { readonly who: SamplePerson }) => {
  const { country } = useCountry();
  return <>{sampleNameFor(who, country.code)}</>;
};

export const PersonAvatar = ({
  who,
  className,
}: {
  readonly who: SamplePerson;
  readonly className: string;
}) => <Avatar avatar={SAMPLE_PEOPLE[who]} className={className} />;
