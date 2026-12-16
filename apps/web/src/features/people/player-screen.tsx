'use client';

import { Coins, Gift, MessageCircle, Swords, UserPlus } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Crest } from '@/components/crest';
import { Button } from '@/components/ui/button';
import { getAuthService } from '@/features/auth/get-auth-service';
import { PlayerCharacter } from '@/features/profile/player-avatar';
import { usePeopleAvailable, usePeopleMutation, usePlayerQuery } from '@/lib/data/people-queries';
import { queryKeys } from '@/lib/data/queries';
import { useHydratedQuery } from '@/lib/data/use-hydrated-query';
import { clubByName } from '@hunch/scoring';
import { CoinsModal, type CoinMove } from './coins-modal';
import { SharePageButton } from '@/features/share/share-page-button';
import { playerLink } from '@/features/share/share-links';
import { FanBaseTabs } from './fan-base';
import { FollowButton } from './follow-button';
import { InviteModal } from './invite-modal';
import { chatPath } from './player-link';
import { PresentModal } from './present-modal';
import { SafetyActions } from './safety-actions';
import { socialErrorMessage } from './social-copy';

const dayFormat = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'short',
  timeZone: 'Africa/Lagos',
});

/** Someone else's page: who they are, their fan base and what you can do together. */
export const PlayerScreen = ({ username }: { readonly username: string }) => {
  const router = useRouter();
  const isAvailable = usePeopleAvailable();
  const { data: player } = usePlayerQuery(username);
  const { data: session } = useHydratedQuery({
    queryKey: queryKeys.session,
    queryFn: () => getAuthService().getSession(),
  });
  const { mutate, isPending } = usePeopleMutation();
  const [coinMove, setCoinMove] = useState<CoinMove | null>(null);
  const [isGifting, setIsGifting] = useState(false);
  const [isInviting, setIsInviting] = useState(false);
  const isOwn = session?.username === username.toLowerCase();

  useEffect(() => {
    if (isOwn) router.replace('/profile');
  }, [isOwn, router]);

  if (!isAvailable || player === null) {
    return (
      <div className="mx-auto max-w-[760px] px-4 pt-8 sm:px-6">
        <p role="alert" className="font-semibold">
          {isAvailable ? `No player called @${username}.` : 'Profiles aren’t switched on yet.'}
        </p>
        <Button asChild className="mt-3">
          <Link href="/chat/friends">Search for someone</Link>
        </Button>
      </div>
    );
  }
  if (!player) return <div className="h-[28rem] animate-pulse bg-pitch" aria-busy="true" />;

  const club = clubByName(player.favouriteClub);
  const isFriend = player.isFollowing && player.followsYou;

  const challenge = () =>
    mutate((people) => people.challenge(player.username), {
      onSuccess: () => toast.success(`Challenge sent to @${player.username}`),
      onError: (error) => toast.error(socialErrorMessage(error)),
    });

  return (
    <>
      <section className="bg-pitch px-4 py-8 text-chalk sm:px-6">
        <div className="mx-auto grid max-w-[760px] grid-cols-[auto_minmax(0,1fr)] items-center gap-x-4 gap-y-4 sm:gap-x-6">
          <h1 className="col-span-2 font-hero text-3xl leading-none font-extrabold break-words italic sm:text-page">
            @{player.username}
          </h1>
          <PlayerCharacter
            name={player.name}
            club={player.favouriteClub}
            className="h-40 w-32 ring-4 ring-referee sm:h-52 sm:w-40"
          />
          <div className="grid min-w-0 gap-2">
            <p className="text-small">
              <b>{player.rank ? `#${player.rank} in ${player.division}` : player.division}</b>
              <span className="block opacity-80">{player.points} points this week</span>
            </p>
            <p className="text-small">
              <b className="tabular-nums">{player.fans.followers.length}</b> followers ·{' '}
              <b className="tabular-nums">{player.fans.following.length}</b> following
              {player.followsYou ? <span className="block">Follows you</span> : null}
            </p>
            {club ? (
              <p className="flex items-center gap-2 text-small">
                <Crest teamName={club.name} colour={club.colour} className="size-6 shrink-0" />
                <span className="min-w-0">
                  Supports <b>{club.name}</b>
                </span>
              </p>
            ) : null}
            {player.proUntil ? (
              <p className="text-small font-semibold">
                Pro until {dayFormat.format(new Date(player.proUntil))}
              </p>
            ) : null}
          </div>
        </div>
      </section>

      <div className="mx-auto grid max-w-[760px] grid-cols-[minmax(0,1fr)] gap-8 px-4 pt-5 pb-24 sm:px-6">
        {player.isBlocked ? (
          <p className="text-small text-mute">You’ve blocked @{player.username}.</p>
        ) : (
          <div className="grid gap-2">
            <div className="flex justify-end">
              <SharePageButton
                override={{
                  link: (origin) => playerLink(origin, player.username),
                  message: `Think you can beat @${player.username} on Hunch?`,
                }}
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <FollowButton player={player} className="min-h-12" />
              <Button asChild variant="contrast" className="min-h-12">
                <Link href={chatPath(player.username)}>
                  <MessageCircle aria-hidden="true" />
                  Message
                </Link>
              </Button>
            </div>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              <Button variant="ghost" onClick={() => setIsGifting(true)}>
                <Gift aria-hidden="true" />
                Gift
              </Button>
              <Button variant="ghost" onClick={() => setCoinMove('send')}>
                <Coins aria-hidden="true" />
                Send coins
              </Button>
              <Button variant="ghost" disabled={!isFriend} onClick={() => setIsInviting(true)}>
                <UserPlus aria-hidden="true" />
                Invite
              </Button>
              <Button variant="ghost" disabled={!isFriend || isPending} onClick={challenge}>
                <Swords aria-hidden="true" />
                Head-to-head
              </Button>
            </div>
            {isFriend ? (
              <Button
                variant="link"
                className="justify-self-start text-small"
                onClick={() => setCoinMove('request')}
              >
                Request coins
              </Button>
            ) : (
              <p className="text-caption text-mute">
                Invites, head-to-head and coin requests open up once you follow each other.
              </p>
            )}
          </div>
        )}

        <section aria-labelledby="last-prediction">
          <h2 id="last-prediction" className="mb-2 font-display text-heading font-bold">
            Last prediction
          </h2>
          {player.lastPrediction ? (
            <div className="rounded-xl border border-line bg-surface p-4">
              <b className="block font-display text-title">{player.lastPrediction.match}</b>
              <ul className="mt-1 text-small">
                {player.lastPrediction.lines.map((line) => (
                  <li key={line}>{line}</li>
                ))}
              </ul>
            </div>
          ) : (
            <p className="text-small text-mute">Nothing yet. Picks show once a match kicks off.</p>
          )}
        </section>

        {player.yourPresents.length ? (
          <section aria-labelledby="your-presents">
            <h2 id="your-presents" className="mb-2 font-display text-heading font-bold">
              From you
            </h2>
            <p className="text-small">{player.yourPresents.join(', ')}</p>
          </section>
        ) : null}

        <section aria-labelledby="fan-base">
          <h2 id="fan-base" className="mb-3 font-display text-heading font-bold">
            Fan base
          </h2>
          <FanBaseTabs fans={player.fans} />
        </section>

        <SafetyActions username={player.username} isBlocked={player.isBlocked} />
      </div>

      <CoinsModal username={player.username} move={coinMove} onClose={() => setCoinMove(null)} />
      <PresentModal username={player.username} open={isGifting} onClose={() => setIsGifting(false)} />
      <InviteModal
        username={player.username}
        name={player.name}
        open={isInviting}
        onClose={() => setIsInviting(false)}
      />
    </>
  );
};
