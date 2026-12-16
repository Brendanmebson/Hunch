import type { Metadata } from 'next';
import { pageMetadata } from '@/features/share/page-metadata';
import { ClosingCta, LegalPage, TERMS } from '@/features/landing';

export const metadata: Metadata = pageMetadata({
  kind: 'terms',
  title: 'Terms of use',
  description: 'The rules of the game, in plain words.',
});

const TermsPage = () => (
  <>
    <LegalPage title="Terms of use" intro="The rules of the game, in plain words." sections={TERMS} />
    <ClosingCta />
  </>
);

export default TermsPage;
