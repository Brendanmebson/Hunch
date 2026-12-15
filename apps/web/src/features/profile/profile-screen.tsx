'use client';

import {
  badgesFor,
  clubByName,
  sameOutfit,
  toggleExtra,
  unownedPieces,
  type Outfit,
  type OutfitChoiceKey,
} from '@hunch/scoring';
import { YOU, type PlayerProfile } from '@hunch/supabase';
import { Shirt } from 'lucide-react';
import Link from 'next/link';
import { useId, useState, type ReactNode } from 'react';
import { toast } from 'sonner';
import { CoinIcon } from '@/components/coin-icon';
import { Crest } from '@/components/crest';
import { CalledItIcon, DivisionBadge, StreakIcon } from '@/components/progress-icons';
import { Button } from '@/components/ui/button';
import { getAuthService } from '@/features/auth/get-auth-service';
import { BadgeList } from '@/features/shop/shop-parts';
import { coinCount, shopErrorMessage } from '@/features/shop/shop-copy';
import { cn } from '@/lib/cn';
import { FanBaseTabs } from '@/features/people/fan-base';
import { PlayerSearch } from '@/features/people/player-search';
import { SafetyGuide } from '@/features/people/safety-guide';
import { useMyFansQuery, usePeopleAvailable } from '@/lib/data/people-queries';
import { AccuracyBreakdown } from './accuracy-breakdown';
import {
  queryKeys,
  useBuyWearMutation,
  useCoinBalanceQuery,
  useEntitlementsQuery,
  useMyPicksQuery,
  useProfileQuery,
  useProgressQuery,
  useRewardsQuery,
  useSaveOutfitMutation,
  useSeasonPassQuery,
  useSetFavouriteClubMutation,
} from '@/lib/data/queries';
import { AvatarFigure } from './avatar-figure';
import { ClubKitPreview } from './club-kit-preview';
import { ClubPicker } from './club-picker';
import { KitNumberField } from './kit-number-field';
import { PhotoPicker } from './photo-picker';
import { Wardrobe } from './wardrobe';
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
      <ProfileHero profile={profile} outfit={outfit} clubColour={clubColour} name={name} />
      <div className="mx-auto max-w-[1320px] px-4 pb-24 sm:px-6">
        <StatsSection />
        <FanBaseSection />
        <Section id="accuracy" title="Your accuracy">
          <AccuracyBreakdown hasPro={entitlements.isPro || entitlements.groupProGroupId !== null} />
        </Section>
        <AchievementsSection itemsOwned={entitlements.ownedItemIds.length} isPro={entitlements.isPro} />
        <Section
          id="wardrobe"
          title="Wardrobe"
          note="Tap anything to try it on. Paid pieces are bought when you save."
        >
          <div className="grid grid-cols-[minmax(0,1fr)] gap-4 sm:gap-6 lg:grid-cols-[18rem_minmax(0,1fr)] lg:items-start">
            <OutfitPreview
              saved={profile.outfit}
              outfit={outfit}
              clubColour={clubColour}
              clubName={profile.favouriteClub}
              ownedItemIds={entitlements.ownedItemIds}
              balance={balance}
              onReset={() => setDraft(null)}
              onSaved={() => setDraft(null)}
            />
            <div className="grid gap-5">
              <KitNumberField
                value={outfit.kitNumber}
                onChange={(kitNumber) => setDraft({ ...outfit, kitNumber })}
              />
              <Wardrobe
                outfit={outfit}
                ownedItemIds={entitlements.ownedItemIds}
                clubColour={clubColour}
                onTry={(key: OutfitChoiceKey, value: string) => setDraft({ ...outfit, [key]: value })}
                onToggleExtra={(id: string) =>
                  setDraft({ ...outfit, extras: toggleExtra(outfit.extras, id) })
                }
              />
            </div>
          </div>
        </Section>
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
};

const ProfileHero = ({ profile, outfit, clubColour, name }: HeroProps) => {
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
            <Button asChild variant="contrast" className="bg-referee text-referee-ink hover:bg-referee/90">
              <a href="#wardrobe">
                <Shirt aria-hidden="true" />
                Dress up
              </a>
            </Button>
            <PhotoPicker hasPhoto={profile.photo !== null} />
            <Button
              variant="ghost"
              className="border-chalk/40 text-chalk hover:bg-chalk/10"
              aria-expanded={isPickingClub}
              onClick={() => setIsPickingClub((open) => !open)}
            >
              {isPickingClub ? 'Close clubs' : club ? 'Change club' : 'Choose your club'}
            </Button>
          </div>

          {isPickingClub ? (
            <ClubPanel
              current={profile.favouriteClub}
              outfit={outfit}
              onPreview={setPreviewClub}
              onDone={() => {
                setIsPickingClub(false);
                setPreviewClub(null);
              }}
            />
          ) : null}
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
  readonly outfit: Outfit;
  /** Called with the club being looked at, so the big character can wear it before saving. */
  readonly onPreview: (club: string) => void;
  readonly onDone: () => void;
};

const ClubPanel = ({ current, outfit, onPreview, onDone }: ClubPanelProps) => {
  const setClub = useSetFavouriteClubMutation();
  const [choice, setChoice] = useState<string | null>(current);
  const save = () => {
    if (!choice) return;
    setClub.mutate(choice, {
      onSuccess: () => {
        toast.success(`You support ${choice}. Your club kit now wears their colours.`);
        onDone();
      },
      onError,
    });
  };
  return (
    <div className="mt-5 max-w-[36rem] rounded-xl bg-surface lg:max-w-none p-3.5 text-left text-ink shadow-card sm:p-4">
      <p className="font-display text-title font-bold">
        {current ? 'Change your club' : 'Who do you support?'}
      </p>
      <p className="mb-3 text-small text-mute">Your free club kit wears their colours.</p>
      <ClubKitPreview outfit={outfit} club={choice} />
      <ClubPicker
        value={choice}
        onChange={(club) => {
          setChoice(club);
          onPreview(club);
        }}
        disabled={setClub.isPending}
      />
      <Button
        className="mt-3 w-full"
        disabled={!choice || choice === current || setClub.isPending}
        onClick={save}
      >
        {setClub.isPending ? 'Saving…' : 'Save club'}
      </Button>
    </div>
  );
};

// Wardrobe preview and saving -------------------------------------------------------

type PreviewProps = {
  readonly saved: Outfit;
  readonly outfit: Outfit;
  readonly clubColour: string;
  readonly clubName: string | null;
  readonly ownedItemIds: readonly string[];
  readonly balance: number;
  readonly onReset: () => void;
  readonly onSaved: () => void;
};

const OutfitPreview = ({
  saved,
  outfit,
  clubColour,
  clubName,
  ownedItemIds,
  balance,
  onReset,
  onSaved,
}: PreviewProps) => {
  const buy = useBuyWearMutation();
  const save = useSaveOutfitMutation();
  const isBusy = buy.isPending || save.isPending;
  const isChanged = !sameOutfit(saved, outfit);
  const toBuy = unownedPieces(outfit, ownedItemIds);
  const cost = toBuy.reduce((sum, piece) => sum + piece.price, 0);
  const shortBy = cost - balance;

  const saveLook = async () => {
    try {
      if (toBuy.length) await buy.mutateAsync(toBuy.map((piece) => piece.id));
      await save.mutateAsync(outfit);
      toast.success(toBuy.length ? 'Bought and wearing it. Looking sharp.' : 'Look saved.');
      onSaved();
    } catch (error) {
      onError(error);
    }
  };

  return (
    <div className="sticky top-[calc(4.5rem+env(safe-area-inset-top))] z-10 flex items-center gap-3 rounded-xl border border-line bg-surface/95 p-2.5 shadow-card backdrop-blur-md sm:gap-4 sm:p-3 lg:top-24 lg:flex-col lg:items-stretch lg:bg-surface lg:p-4">
      <div className="w-20 shrink-0 overflow-hidden rounded-lg sm:w-28 lg:w-full">
        <AvatarFigure
          outfit={outfit}
          clubColour={clubColour}
          clubName={clubName}
          className="aspect-[4/5] w-full"
        />
      </div>
      <div className="min-w-0 flex-1" aria-live="polite">
        {toBuy.length ? (
          <>
            <p className="text-small font-bold">
              Trying on {toBuy.length === 1 ? '1 new piece' : `${toBuy.length} new pieces`}
            </p>
            <ul className="mt-1 text-caption text-mute">
              {toBuy.map((piece) => (
                <li key={piece.id} className="flex justify-between gap-2">
                  <span className="truncate">{piece.name}</span>
                  <span className="tabular-nums">{piece.price}</span>
                </li>
              ))}
            </ul>
          </>
        ) : (
          <p className="text-small text-mute">
            {isChanged ? 'New look, not saved yet.' : 'This is what friends see.'}
          </p>
        )}

        <div className="mt-3 grid gap-2">
          {shortBy > 0 ? (
            <Button asChild size="md" className="w-full">
              <Link href="/shop">Get {coinCount.format(shortBy)} more coins</Link>
            </Button>
          ) : (
            <Button className="w-full" disabled={!isChanged || isBusy} onClick={() => void saveLook()}>
              {isBusy ? (
                'Saving…'
              ) : toBuy.length ? (
                <>
                  Buy and wear · <CoinIcon className="size-5" />
                  <span className="tabular-nums">{coinCount.format(cost)}</span>
                </>
              ) : (
                'Save look'
              )}
            </Button>
          )}
          {isChanged ? (
            <Button variant="ghost" className="w-full" disabled={isBusy} onClick={onReset}>
              Undo changes
            </Button>
          ) : null}
        </div>
      </div>
    </div>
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
