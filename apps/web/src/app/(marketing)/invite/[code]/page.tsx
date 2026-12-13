import type { Metadata } from 'next';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { cardImagePath, clip, inviteCard } from '@/features/share/share-links';

type InvitePageProps = {
  readonly params: Promise<{ code: string }>;
  readonly searchParams: Promise<{ g?: string | string[] }>;
};

const groupNameFrom = (value: string | string[] | undefined): string =>
  clip((Array.isArray(value) ? value[0] : value) ?? '', 32) || 'a group';

export const generateMetadata = async ({ searchParams }: InvitePageProps): Promise<Metadata> => {
  const card = inviteCard(groupNameFrom((await searchParams).g));
  return {
    title: card.headline,
    description: card.sub,
    robots: { index: false },
    openGraph: { title: card.headline, description: card.sub, images: [cardImagePath(card)] },
    twitter: { card: 'summary_large_image', images: [cardImagePath(card)] },
  };
};

/** Shared invite links open here, so the preview in WhatsApp shows the group. Joining happens inside the app. */
const InvitePage = async ({ params, searchParams }: InvitePageProps) => {
  const { code } = await params;
  const groupName = groupNameFrom((await searchParams).g);
  const upper = decodeURIComponent(code).toUpperCase();
  return (
    <section className="mx-auto max-w-[34rem] px-4 pt-16 pb-24 text-center sm:pt-24">
      <p className="text-small font-semibold text-mute">You’re invited to</p>
      <h1 className="mt-2 font-hero text-page leading-[1.02] font-extrabold break-words italic">
        {groupName}
      </h1>
      <p className="mt-4 text-body text-ink/75">
        Call every match with your group. No odds, no stakes. Make your first call and you both get coins.
      </p>
      <Button asChild size="lg" className="mt-6 rounded-full">
        <Link href={`/group/${encodeURIComponent(upper)}`}>Join the group</Link>
      </Button>
      <p className="mt-4 text-caption text-mute">
        Invite code <span className="font-semibold text-ink">{upper}</span>
      </p>
    </section>
  );
};

export default InvitePage;
