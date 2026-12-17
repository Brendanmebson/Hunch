'use client';

import type { MissionKind, MissionRow } from '@hunch/scoring';
import { Check, ChevronRight } from 'lucide-react';
import Link from 'next/link';
import { toast } from 'sonner';
import { CoinIcon } from '@/components/coin-icon';
import { PageHeader } from '@/components/page-header';
import { Button } from '@/components/ui/button';
import { GAMES } from '@/features/games/catalogue';
import { GameIcon } from '@/features/games/game-icon';
import { useRevealReward } from '@/features/rewards/reward-reveal-store';
import { shopErrorMessage } from '@/features/shop/shop-copy';
import { useClaimRewardMutation, useMissionsQuery } from '@/lib/data/queries';

const SECTIONS: readonly { readonly kind: MissionKind; readonly title: string; readonly note: string }[] = [
  { kind: 'daily', title: 'Today', note: 'New every day.' },
  { kind: 'weekly', title: 'This week', note: 'Resets on Monday.' },
  { kind: 'quest', title: 'Side quests', note: 'Once each.' },
];

const Mission = ({ mission }: { readonly mission: MissionRow }) => {
  const claim = useClaimRewardMutation();
  const reveal = useRevealReward();
  return (
    <li className="flex items-center gap-3 p-4">
      <div className="min-w-0 flex-1">
        <p className="font-semibold">{mission.title}</p>
        <p className="mt-0.5 flex items-center gap-1.5 text-caption text-mute tabular-nums">
          {mission.progress} of {mission.target} · <CoinIcon className="size-3.5" />
          {mission.coins}
        </p>
        <div aria-hidden="true" className="mt-2 h-1.5 overflow-hidden rounded-full bg-soft">
          <div
            className="h-full rounded-full bg-pick transition-[width] duration-500"
            style={{ width: `${(mission.progress / mission.target) * 100}%` }}
          />
        </div>
      </div>
      {mission.status === 'claimed' ? (
        <span className="flex items-center gap-1 text-small font-semibold text-mute">
          <Check aria-hidden="true" className="size-4" />
          Done
        </span>
      ) : mission.status === 'available' ? (
        <Button
          size="sm"
          disabled={claim.isPending}
          onClick={() =>
            claim.mutate(mission.claimId, {
              onSuccess: (coins) => reveal({ title: mission.title, base: mission.coins, total: coins }),
              onError: (error) => toast.error(shopErrorMessage(error)),
            })
          }
        >
          Claim
        </Button>
      ) : (
        <Button asChild size="sm" variant="ghost">
          <Link href={mission.href} aria-label={`Go: ${mission.title}`}>
            Go
          </Link>
        </Button>
      )}
    </li>
  );
};

/** Things to do between matches: daily and weekly missions, side quests and mini games. */
export const MissionsScreen = () => {
  const { data: missions, isError, refetch } = useMissionsQuery();

  return (
    <section className="mx-auto max-w-[1320px] px-4 pt-8 pb-24 sm:px-6">
      <PageHeader title="Missions">
        Small things to do between matches, for coins. Each game pays 2 coins a day when you reach its target.
      </PageHeader>

      {isError ? (
        <div className="rounded-xl border border-line bg-surface p-5">
          <p role="alert" className="font-semibold">
            Couldn’t load your missions.
          </p>
          <Button className="mt-3" onClick={() => void refetch()}>
            Try again
          </Button>
        </div>
      ) : !missions ? (
        <div className="h-96 animate-pulse rounded-xl bg-surface" aria-busy="true" />
      ) : (
        <div className="grid gap-8 lg:grid-cols-3 lg:items-start lg:gap-4">
          {SECTIONS.map((section) => (
            <div key={section.kind}>
              <h2 className="font-display text-heading font-bold">{section.title}</h2>
              <p className="mb-2 text-small text-mute">{section.note}</p>
              <ul className="divide-y divide-line rounded-xl border border-line bg-surface">
                {missions
                  .filter((mission) => mission.kind === section.kind)
                  .map((mission) => (
                    <Mission key={mission.claimId} mission={mission} />
                  ))}
              </ul>
            </div>
          ))}
        </div>
      )}

      <h2 id="games" className="mt-10 mb-2 scroll-mt-24 font-display text-heading font-bold">
        Mini games
      </h2>
      <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4 lg:gap-3">
        {GAMES.map((game) => (
          <li key={game.href}>
            <Link
              href={game.href}
              className="flex h-full items-center gap-3 rounded-xl border border-line bg-surface p-4 hover:border-ink/25"
            >
              <GameIcon game={game.id} className="size-14" />
              <span className="min-w-0 flex-1">
                <span className="block font-display text-title font-bold">{game.title}</span>
                <span className="block text-small text-mute">{game.note}</span>
              </span>
              <ChevronRight aria-hidden="true" className="size-4 text-mute" />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
};
