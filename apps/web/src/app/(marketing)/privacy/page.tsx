import type { Metadata } from 'next';
import { ClosingCta, LegalPage, PRIVACY } from '@/features/landing';

export const metadata: Metadata = {
  title: 'Privacy policy',
  description: 'What Hunch collects, why, and the choices you have.',
};

const PrivacyPage = () => (
  <>
    <LegalPage
      title="Privacy policy"
      intro="What Hunch collects, why, and the choices you have."
      sections={PRIVACY}
    />
    <ClosingCta />
  </>
);

export default PrivacyPage;
