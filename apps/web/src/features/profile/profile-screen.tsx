'use client';

import { badgesFor, clubByName, type Outfit } from '@hunch/scoring';
import { YOU, type PlayerProfile } from '@hunch/supabase';
import { Shirt, X } from 'lucide-react';
import { Dialog } from 'radix-ui';
import { useId, useState, type ReactNode } from 'react';
import { toast } from 'sonner';
import { Crest } from '@/components/crest';
import { CalledItIcon, DivisionBadge, StreakIcon } from '@/components/progress-icons';
import { Button } from '@/components/ui/button';
import { getAuthService } from '@/features/auth/get-auth-service';
import { BadgeList } from '@/features/shop/shop-parts';
import { shopErrorMessage } from '@/features/shop/shop-copy';
import { cn } from '@/lib/cn';
import { FanBaseTabs } from '@/features/people/fan-base';
import { PlayerSearch } from '@/features/people/player-search';
import { SafetyGuide } from '@/features/people/safety-guide';
import { useMyFansQuery, usePeopleAvailable } from '@/lib/data/people-queries';
import { AccuracyBreakdown } from './accuracy-breakdown';
import {
  queryKeys,
  useCoinBalanceQuery,
  useEntitlementsQuery,
  useMyPicksQuery,
  useProfileQuery,
  useProgressQuery,
  useRewardsQuery,
  useSeasonPassQuery,
  useSaveOutfitMutation,
  useSetFavouriteClubMutation,
} from '@/lib/data/queries';
import { AvatarFigure } from './avatar-figure';
import { ClubKitPreview } from './club-kit-preview';
import { ClubPicker } from './club-picker';
import { DressUpEditor } from './dress-up-editor';
import { PhotoPicker } from './photo-picker';
import { useHydratedQuery } from '@/lib/data/use-hydrated-query';

/** Kit colour for players who haven't picked a club yet: Hunch's own pitch green. */
const NO_CLUB_COLOUR = '#0d5c3a';

const onError = (error: unknown) => toast.error(shopErrorMessage(error));

/** The player's page: their character, their club, how the season's going and what they've earned. */
export const ProfileScreen = () => {
  const { data: profile, isError, refetch } = useProfileQuery();
  const { data: entitlements } = useEntitlementsQuery();
  const { data: balance } = useCoinBalanceQuery();
  const { data: session } = useHydratedQuery({
    queryKey: queryKeys.session,
    queryFn: () => getAuthService().getSession(),
  });
  const [draft, setDraft] = useState<Outfit | null>(null);
  const [isDressingUp, setIsDressingUp] = useState(false);
  const closeDressUp = () => {
    setIsDressingUp(false);
    setDraft(null);
  };

  if (isError) {
    return (
      <div className="mx-auto max-w-[1320px] px-4 pt-8 sm:px-6">
        <p role="alert" className="font-semibold">
          Couldn’t load your profile.
        </p>
        <Button className="mt-3" onClick={() => void refetch()}>
          Try again
        </Button>
      </div>
    );
  }
  if (!profile || !entitlements || balance === undefined) {
    return <div className="h-[28rem] animate-pulse bg-pitch" aria-busy="true" />;
  }

  const club = clubByName(profile.favouriteClub);
  const clubColour = club?.colour ?? NO_CLUB_COLOUR;
  const outfit = draft ?? profile.outfit;
  const name = session?.username ? `@${session.username}` : (session?.displayName ?? 'You');

  return (
    <>
      <ProfileHero
        profile={profile}
        outfit={outfit}
        clubColour={clubColour}
        name={name}
        onDressUp={() => setIsDressingUp(true)}
      />
      <DressUpEditor
        open={isDressingUp}
        onClose={closeDressUp}
        saved={profile.outfit}
        outfit={outfit}
        onChange={setDraft}
        clubColour={clubColour}
        clubName={profile.favouriteClub}
        ownedItemIds={entitlements.ownedItemIds}
        balance={balance}
      />
      <div className="mx-auto max-w-[1320px] px-4 pb-24 sm:px-6">
        <StatsSection />
        <FanBaseSection />
        <Section id="accuracy" title="Your accuracy">
          <AccuracyBreakdown hasPro={entitlements.isPro || entitlements.groupProGroupId !== null} />
        </Section>
        <AchievementsSection itemsOwned={entitlements.ownedItemIds.length} isPro={entitlements.isPro} />
      </div>
    </>
  );
};

// Hero ------------------------------------------------------------------------------

type HeroProps = {
  readonly profile: PlayerProfile;
  readonly outfit: Outfit;
  readonly clubColour: string;
  readonly name: string;
  readonly onDressUp: () => void;
};

const ProfileHero = ({ profile, outfit, clubColour, name, onDressUp }: HeroProps) => {
  const { data: progress } = useProgressQuery();
  const [isPickingClub, setIsPickingClub] = useState(false);
  const club = clubByName(profile.favouriteClub);
  /** The club being looked at in the picker. The big character wears it until it's saved or closed. */
  const [previewClub, setPreviewClub] = useState<string | null>(null);
  const shownClub = previewClub ?? profile.favouriteClub;

  return (
    <section className="bg-pitch px-4 py-8 text-chalk sm:px-6 sm:py-11">
      <div className="mx-auto grid max-w-[1320px] grid-cols-[minmax(0,1fr)] items-center gap-5 text-center md:grid-cols-[auto_minmax(0,1fr)] md:items-start md:gap-10 md:text-left">
        <div className="mx-auto w-44 overflow-hidden rounded-2xl shadow-card ring-4 ring-referee min-[400px]:w-52 sm:w-60 md:mx-0">
          <AvatarFigure
            outfit={outfit}
            clubColour={clubByName(shownClub)?.colour ?? clubColour}
            clubName={shownClub}
            className="aspect-[4/5] w-full"
            label={`${name}’s character`}
          />
        </div>

        <div className="min-w-0">
          <h1 className="font-hero text-page leading-none font-extrabold tracking-[-0.015em] break-words italic">
            {name}
          </h1>

          <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5 md:justify-start">
            {club ? (
              <span className="inline-flex items-center gap-2 rounded-full bg-pitch-night py-1.5 pr-4 pl-1.5">
                <Crest teamName={club.name} colour={club.colour} className="size-8" />
                <span className="text-small">
                  <span className="opacity-75">Supports </span>
                  <span className="font-bold">{club.name}</span>
                </span>
              </span>
            ) : null}
            {progress ? (
              <span className="inline-flex items-center gap-2 rounded-full bg-pitch-night py-1.5 pr-4 pl-2">
                <DivisionBadge tier={progress.division.tier} className="h-8 w-7" />
                <span className="text-small font-bold">{progress.division.name}</span>
              </span>
            ) : null}
          </div>

          <FanCounts />

          <div className="mt-5 flex flex-wrap justify-center gap-2 md:justify-start">
            <Button
              variant="contrast"
              className="bg-referee text-referee-ink hover:bg-referee/90"
              onClick={onDressUp}
            >
              <Shirt aria-hidden="true" />
              Dress up
            </Button>
            <PhotoPicker hasPhoto={profile.photo !== null} />
            <Button
              variant="ghost"
              className="border-chalk/40 text-chalk hover:bg-chalk/10"
              aria-haspopup="dialog"
              onClick={() => setIsPickingClub(true)}
            >
              {club ? 'Change club' : 'Choose your club'}
            </Button>
          </div>

          <Dialog.Root
            open={isPickingClub}
            onOpenChange={(open) => {
              setIsPickingClub(open);
              if (!open) setPreviewClub(null);
            }}
          >
            <Dialog.Portal>
              <Dialog.Overlay className="fixed inset-0 z-50 bg-pitch-night/55" />
              <Dialog.Content className="fixed inset-0 z-50 flex flex-col bg-surface text-ink shadow-float sm:inset-x-auto sm:top-1/2 sm:bottom-auto sm:left-1/2 sm:max-h-[85dvh] sm:w-[28rem] sm:-translate-1/2 sm:rounded-xl">
                <ClubPanel
                  current={profile.favouriteClub}
                  hasClub={club !== null}
                  outfit={outfit}
                  onPreview={setPreviewClub}
                  onDone={() => {
                    setIsPickingClub(false);
                    setPreviewClub(null);
                  }}
                />
              </Dialog.Content>
            </Dialog.Portal>
          </Dialog.Root>
        </div>
      </div>
    </section>
  );
};

/** Followers and following at a glance, tapping through to the lists. */
const FanCounts = () => {
  const { data: fans } = useMyFansQuery();
  if (!fans) return null;
  return (
    <a href="#fan-base" className="mt-3 inline-block text-small underline-offset-2 hover:underline">
      <b className="tabular-nums">{fans.followers.length}</b> followers ·{' '}
      <b className="tabular-nums">{fans.following.length}</b> following
    </a>
  );
};

type ClubPanelProps = {
  readonly current: string | null;
  readonly hasClub: boolean;
  readonly outfit: Outfit;
  /** Called with the club being looked at, so the big character can wear it before saving. */
  readonly onPreview: (club: string) => void;
  readonly onDone: () => void;
};

type KitWear = 'keep' | 'top' | 'full';

const KIT_WEAR_OPTIONS: readonly { readonly id: KitWear; readonly label: string }[] = [
  { id: 'keep', label: 'Keep my look' },
  { id: 'top', label: 'Jersey only' },
  { id: 'full', label: 'Full kit' },
];

/** The outfit with the club's jersey, and for the full kit its shorts, put on. */
const wearKit = (outfit: Outfit, wear: KitWear): Outfit => {
  if (wear === 'keep') return outfit;
  return wear === 'top' ? { ...outfit, top: 'top-club' } : { ...outfit, top: 'top-club', bottom: 'bot-club' };
};

const ClubPanel = ({ current, hasClub, outfit, onPreview, onDone }: ClubPanelProps) => {
  const setClub = useSetFavouriteClubMutation();
  const saveOutfit = useSaveOutfitMutation();
  const [choice, setChoice] = useState<string | null>(current);
  const [wear, setWear] = useState<KitWear>('keep');
  const isPending = setClub.isPending || saveOutfit.isPending;
  const finish = (club: string) => {
    toast.success(`You support ${club}. Your club kit now wears their colours.`);
    onDone();
  };
  const save = () => {
    if (!choice) return;
    setClub.mutate(choice, {
      onSuccess: () => {
        if (wear === 'keep') return finish(choice);
        saveOutfit.mutate(wearKit(outfit, wear), { onSuccess: () => finish(choice), onError });
      },
      onError,
    });
  };
  return (
    <>
      <header className="flex items-center gap-2 border-b border-line px-2 py-2 pt-[max(0.5rem,env(safe-area-inset-top))]">
        <Dialog.Close
          aria-label="Close"
          className="grid size-11 shrink-0 place-items-center rounded-full hover:bg-soft"
        >
          <X aria-hidden="true" className="size-5" />
        </Dialog.Close>
        <div className="min-w-0 flex-1 text-center">
          <Dialog.Title className="truncate font-display text-title font-bold">
            {hasClub ? 'Change your club' : 'Who do you support?'}
          </Dialog.Title>
          <Dialog.Description className="sr-only">Your free club kit wears their colours.</Dialog.Description>
        </div>
        <Button
          size="sm"
          disabled={!choice || (choice === current && wear === 'keep') || isPending}
          onClick={save}
        >
          {isPending ? 'Saving…' : 'Save'}
        </Button>
      </header>
      <div className="min-h-0 flex-1 overflow-y-auto p-4 pb-[max(1rem,env(safe-area-inset-bottom))] text-left">
        <ClubKitPreview outfit={wearKit(outfit, wear)} club={choice} />
        <div role="radiogroup" aria-label="Wear it now" className="mb-4 grid grid-cols-3 gap-1.5">
          {KIT_WEAR_OPTIONS.map((option) => (
            <button
              key={option.id}
              type="button"
              role="radio"
              aria-checked={wear === option.id}
              disabled={isPending}
              onClick={() => setWear(option.id)}
              className={cn(
                'min-h-11 rounded-lg border px-2 text-caption font-semibold transition-colors',
                wear === option.id
                  ? 'border-contrast bg-contrast text-contrast-ink'
                  : 'border-line bg-surface text-ink hover:border-pick',
              )}
            >
              {option.label}
            </button>
          ))}
        </div>
        <ClubPicker
          value={choice}
          onChange={(club) => {
            setChoice(club);
            onPreview(club);
          }}
          disabled={isPending}
        />
      </div>
    </>
  );
};

// Stats -----------------------------------------------------------------------------

const StatsSection = () => {
  const { data: progress } = useProgressQuery();
  const { data: myPicks } = useMyPicksQuery();
  const { data: rewards } = useRewardsQuery();
  if (!progress || !myPicks || !rewards) {
    return (
      <Section title="How you’re doing">
        <div className="h-28 animate-pulse rounded-xl bg-surface" aria-busy="true" />
      </Section>
    );
  }
  const you = progress.division.rows.find((row) => row.playerName === YOU);
  const matchesPicked = Object.values(myPicks).filter((picks) => Object.keys(picks).length).length;

  return (
    <Section title="How you’re doing">
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-3 lg:grid-cols-6">
        <Stat
          icon={<DivisionBadge tier={progress.division.tier} className="h-7 w-6" />}
          value={you ? `#${you.rank}` : '–'}
          label={`in ${progress.division.name}`}
          tone={you?.zone === 'promotion' ? 'good' : you?.zone === 'relegation' ? 'bad' : 'plain'}
        />
        <Stat value={you ? String(you.total) : '0'} label="Points this week" />
        <Stat
          icon={<StreakIcon className="size-6" />}
          value={String(progress.streak.current)}
          label={`Right in a row · best ${progress.streak.best}`}
        />
        <Stat
          icon={<CalledItIcon className="size-6" />}
          value={String(progress.calledIt.length)}
          label="Called it this week"
        />
        <Stat value={String(matchesPicked)} label="Matches picked" />
        <Stat value={String(rewards.streakDays)} label="Day check-in streak" />
      </div>
    </Section>
  );
};

type StatProps = {
  readonly value: string;
  readonly label: string;
  readonly icon?: ReactNode;
  readonly tone?: 'good' | 'bad' | 'plain';
};

const Stat = ({ value, label, icon, tone = 'plain' }: StatProps) => (
  <div className="flex min-w-0 flex-col rounded-xl border border-line bg-surface p-3.5 sm:p-4">
    <span className="flex h-7 items-center">{icon}</span>
    <span
      className={cn(
        'mt-2 font-display text-[1.875rem] leading-none font-bold tabular-nums sm:text-[2.25rem]',
        tone === 'good' && 'text-win',
        tone === 'bad' && 'text-danger',
      )}
    >
      {value}
    </span>
    <span className="mt-1.5 text-caption text-mute sm:text-small">{label}</span>
  </div>
);

// Fan base --------------------------------------------------------------------------

const FanBaseSection = () => {
  const isAvailable = usePeopleAvailable();
  const { data: fans } = useMyFansQuery();
  if (!isAvailable) return null;
  return (
    <Section id="fan-base" title="Fan base" note="Friends are people who follow each other.">
      <div className="grid max-w-[760px] grid-cols-[minmax(0,1fr)] gap-4">
        <PlayerSearch />
        {fans ? (
          <FanBaseTabs fans={fans} />
        ) : (
          <div className="h-28 animate-pulse rounded-xl bg-surface" aria-busy="true" />
        )}
        <SafetyGuide className="justify-self-start" />
      </div>
    </Section>
  );
};

// Achievements ----------------------------------------------------------------------

const AchievementsSection = ({
  itemsOwned,
  isPro,
}: {
  readonly itemsOwned: number;
  readonly isPro: boolean;
}) => {
  const { data: myPicks } = useMyPicksQuery();
  const { data: rewards } = useRewardsQuery();
  const { data: progress } = useProgressQuery();
  const { data: pass } = useSeasonPassQuery();
  if (!myPicks || !rewards) return null;
  const badges = badgesFor({
    matchesPicked: Object.values(myPicks).filter((picks) => Object.keys(picks).length).length,
    streakDays: rewards.streakDays,
    itemsOwned,
    bestRun: progress?.streak.best ?? 0,
    passTier: pass?.tier ?? 0,
    isPro,
  });
  const earned = badges.filter((badge) => badge.isEarned).length;
  return (
    <Section title="Achievements" note={`${earned} of ${badges.length} earned`}>
      <BadgeList badges={badges} />
    </Section>
  );
};

// Layout ----------------------------------------------------------------------------

type SectionProps = {
  readonly id?: string;
  readonly title: string;
  readonly note?: string;
  readonly children: ReactNode;
};

const Section = ({ id, title, note, children }: SectionProps) => {
  const headingId = useId();
  return (
    <section id={id} aria-labelledby={headingId} className="mt-10 scroll-mt-24">
      <h2 id={headingId} className="font-display text-heading font-bold">
        {title}
      </h2>
      {note ? <p className="mt-1 text-small text-mute">{note}</p> : null}
      <div className="mt-4">{children}</div>
    </section>
  );
};
