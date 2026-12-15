'use client';

import type { PlayerRow } from '@hunch/types';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { usePeopleMutation } from '@/lib/data/people-queries';
import { socialErrorMessage } from './social-copy';

export const FollowButton = ({
  player,
  className,
}: {
  readonly player: PlayerRow;
  readonly className?: string;
}) => {
  const { mutate, isPending } = usePeopleMutation();
  const { username, isFollowing, followsYou } = player;
  return (
    <Button
      size="sm"
      variant={isFollowing ? 'ghost' : 'primary'}
      className={className}
      disabled={isPending}
      aria-label={isFollowing ? `Unfollow ${username}` : `Follow ${username}`}
      onClick={() =>
        mutate((people) => people.setFollowing(username, !isFollowing), {
          onError: (error) => toast.error(socialErrorMessage(error)),
        })
      }
    >
      {isFollowing ? 'Following' : followsYou ? 'Follow back' : 'Follow'}
    </Button>
  );
};
