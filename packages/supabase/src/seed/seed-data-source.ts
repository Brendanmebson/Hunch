import {
  hashString,
  picksContradict,
  seededRandom,
  settlePicks,
  simulatePicks,
  hasTooManyPicks,
  marketMapFor,
  MAX_PICKS_PER_MATCH,
  type PlayerPicks,
} from '@hunch/markets';
import {
  calledItStreak,
  currentRuns,
  divisionName,
  buildHeadToHead,
  type HeadToHeadWeek,
  weekTotal,
  weeklyShuffle,
  DIVISION_SIZE,
  divisionWeek,
  rankDivision,
  scoreWeek,
  type DivisionTier,
  type WeekScore,
  FREE_PRIVATE_GROUP_LIMIT,
  GIFTS,
  isPickWindowOpen,
  FIRST_PICK_COINS,
  isGroupCrest,
  STARTING_COINS,
  GAME_HINT_PRICE,
  STATS_PACK_PRICE,
  stickersFrom,
  shopItemsIn,
  buildTable,
  containsLink,
  pickWeekOf,
  weekLoads,
} from '@hunch/scoring';
import type {
  ChatMessage,
  ChatMessageBody,
  Fixture,
  Group,
  GroupInvite,
  Outcome,
  PickSet,
} from '@hunch/types';
import {
  InsufficientCoinsError,
  MAX_GROUP_NAME_LENGTH,
  MAX_MESSAGE_LENGTH,
  MAX_SLIP_LINE_LENGTH,
  MAX_SLIP_LINES,
  NotOwnedError,
  YOU,
  type FixtureFeed,
  type GroupHeadToHead,
  type PlayerProgress,
  type HunchDataSource,
  type OwnMessageBody,
  type SavePicksResult,
  type Slip,
  ShopRuleError,
} from '../data-source';
import { SocialError } from '../people';
import type { KeyValueStorage } from '../storage';
import { BANTER_REPLIES, CHATTER, GIFT_THANKS, makeInviteCode, seedGroupBanter } from './chat';
import { lagosDate, SEED_OUTCOMES, seedFixtures, SEED_TIME_ZONE } from './fixtures';
import { GLOBAL_GROUP_ID, SEED_GROUPS, SEED_JOINABLE_GROUPS } from './groups';
import {
  isBallonDorContender,
  SEASON_CLOSES_AT,
  SEED_SEASON_LEAGUES,
  seasonPicksProblem,
  simulateBallonDorPick,
  simulateSeasonPicks,
  summariseBallonDorCalls,
  summariseSeasonCalls,
} from './season';
import { usernameOf } from './directory';
import { createSeedPeople } from './people';
import { createSeedProfile } from './profile';
import { seedGameBoard } from './games';
import { createSeedShop } from './shop';
import { parseSeedState, SEED_STATE_KEY, type SeedPlayerState } from './state';
import { seedDeepStats, seedFixtureStats } from './stats';

/** Share of a group's members who pick on any one match. */
const PICKING_SHARE = 0.85;
/** How long a demo friend takes to answer, as in the prototype. */
const REPLY_DELAY_MS = 1600;
const CHATTER_MS = 14_000;
const STICKER_SHARE = 0.3;
const SECOND_REPLY_SHARE = 0.4;
const GIFT_THANKS_DELAY_MS = 1500;

/**
 * The demo clock for the kick-off lock: noon in Lagos on the matchday. The
 * sample fixtures carry their own live and finished states, so a fixed clock
 * keeps the rest of the day pickable whenever the demo is opened.
 */
const matchdayNoon = (matchday: Date): Date => {
  const date = new Intl.DateTimeFormat('en-CA', { timeZone: SEED_TIME_ZONE }).format(matchday);
  return new Date(`${date}T12:00:00+01:00`);
};

/** The demo places the player mid-ladder, so both promotion and relegation are in play. */
const SEED_DIVISION_TIER: DivisionTier = 2;

/** Stored chat history per group, so local storage can't fill up. */
const MAX_STORED_MESSAGES = 200;

/** An invite preview: enough to decide to join, without the member list. */
const toInvite = (group: Group | undefined): GroupInvite | null =>
  group?.inviteCode
    ? {
        id: group.id,
        name: group.name,
        inviteCode: group.inviteCode,
        memberCount: group.memberNames.length + 1,
        hideUntilPick: group.hideUntilPick,
      }
    : null;

const pickFrom = <T>(items: readonly T[], random: () => number): T | undefined =>
  items[Math.floor(random() * items.length)];

const WEEK_MS = 7 * 24 * 60 * 60 * 1000;
const HEAD_TO_HEAD_WEEKS = 10;
/** The most a sample player totals in a past week. */
const PAST_WEEK_BEST = 14;

/**
 * Sample totals for the ten weeks before this one, newest first. They come from a seed, so the
 * head-to-head reads the same on every visit.
 */
const pastWeeks = (groupId: string, weekStart: string, names: readonly string[]): HeadToHeadWeek[] =>
  Array.from({ length: HEAD_TO_HEAD_WEEKS }, (_, index) => {
    const past = new Date(Date.parse(`${weekStart}T00:00:00Z`) - (index + 1) * WEEK_MS)
      .toISOString()
      .slice(0, 10);
    return {
      weekStart: past,
      players: weeklyShuffle(names, past).map((playerName) => ({
        playerName,
        total: Math.round(
          seededRandom(hashString(`h2h|${groupId}|${past}|${playerName}`))() * PAST_WEEK_BEST,
        ),
      })),
    };
  });

/** A group's head-to-head in the demo, from this week's totals and sample past weeks. */
const seedHeadToHead = (
  groupId: string,
  weekStart: string,
  names: readonly string[],
  totalOf: (playerName: string) => number,
): GroupHeadToHead =>
  buildHeadToHead(
    [
      {
        weekStart,
        players: weeklyShuffle(names, weekStart).map((playerName) => ({
          playerName,
          total: totalOf(playerName),
        })),
      },
      ...pastWeeks(groupId, weekStart, names),
    ],
    YOU,
  );

export type SeedDataSourceOptions = {
  readonly storage: KeyValueStorage;
  /** The real clock. The matchday is placed on its date. */
  readonly now?: () => Date;
  /** Demo friends reply to chat after this long. Null turns replies off (tests). */
  readonly replyDelayMs?: number | null;
  /**
   * Real fixtures, results and stats. Without it the sample matchday is used.
   * With it, kick-off locks follow the real clock instead of the demo's noon.
   */
  readonly fixtureFeed?: FixtureFeed;
  /** Rolls the surprise bonus on rewards, 0 up to (not including) 1. Tests pass a fixed number; 0 means no bonus. */
  readonly roll?: () => number;
};

/** A simulated player keeps to the same limit as everyone: the markets they're likeliest to pick. */
const capPicks = (fixture: Fixture, picks: PickSet): PickSet => {
  const markets = marketMapFor(fixture);
  const popularityOf = (marketKey: string) => markets.get(marketKey)?.popularity ?? 0;
  return Object.fromEntries(
    Object.entries(picks)
      .toSorted(([a], [b]) => popularityOf(b) - popularityOf(a))
      .slice(0, MAX_PICKS_PER_MATCH),
  );
};

export const createSeedDataSource = ({
  storage,
  now = () => new Date(),
  replyDelayMs = REPLY_DELAY_MS,
  fixtureFeed,
  roll = Math.random,
}: SeedDataSourceOptions): HunchDataSource => {
  const readState = () => parseSeedState(storage.read(SEED_STATE_KEY));
  const writeState = (change: (state: SeedPlayerState) => SeedPlayerState) =>
    storage.write(SEED_STATE_KEY, JSON.stringify(change(readState())));

  // Fixtures and picks. With a feed, the last answers are kept so the synchronous parts (saving picks,
  // rewards, chat banter) see the same fixtures the screens do.
  let feedFixtures: readonly Fixture[] = [];
  const feedOutcomes = new Map<string, Outcome>();
  const rememberFixture = (fixture: Fixture | null): Fixture | null => {
    if (fixture) feedFixtures = [...feedFixtures.filter((known) => known.id !== fixture.id), fixture];
    return fixture;
  };
  const fixtures = (): readonly Fixture[] => (fixtureFeed ? feedFixtures : seedFixtures(now()));
  const findFixture = (fixtureId: string) => fixtures().find((fixture) => fixture.id === fixtureId) ?? null;
  const outcomeOf = (fixtureId: string): Outcome | null =>
    (fixtureFeed ? feedOutcomes.get(fixtureId) : SEED_OUTCOMES[fixtureId]) ?? null;
  const lockClock = () => (fixtureFeed ? now() : matchdayNoon(now()));

  /** Today's fixtures, fetched from the feed when there is one and remembered for the synchronous parts. */
  const loadFixtures = async (): Promise<readonly Fixture[]> => {
    if (!fixtureFeed) return fixtures();
    const listed = await fixtureFeed.listFixtures();
    // Keep fixtures opened on their own (squads included) that today's list doesn't cover.
    const listedIds = new Set(listed.map((fixture) => fixture.id));
    feedFixtures = [...feedFixtures.filter((known) => !listedIds.has(known.id)), ...listed];
    return listed;
  };

  /**
   * Finished fixtures with their results, oldest first. Loads both itself, so progress
   * and runs never see an empty day just because the fixture list hadn't loaded yet.
   */
  /** Unlocked by the Custom scoring perk, or by Group Pro on that group. */
  const scoringFor = (groupId: string) => {
    const state = readState();
    const isUnlocked =
      (state.groupPerks[groupId] ?? []).includes('gp-score') || state.groupProGroupId === groupId;
    return { isUnlocked, canEdit: isUnlocked, rules: isUnlocked ? (state.groupScoring[groupId] ?? {}) : {} };
  };

  /** A group perk is on if it was bought, or the player pays Group Pro for that group. */
  const hasPerk = (groupId: string, itemId: string): boolean => {
    const state = readState();
    return (state.groupPerks[groupId] ?? []).includes(itemId) || state.groupProGroupId === groupId;
  };

  const finishedWithOutcomes = async () =>
    (
      await Promise.all(
        (await loadFixtures())
          .filter((fixture) => fixture.status.kind === 'finished')
          .toSorted((a, b) => a.kickoffAt.localeCompare(b.kickoffAt))
          .map(async (fixture) => {
            const outcome = fixtureFeed ? await fixtureFeed.getOutcome(fixture.id) : outcomeOf(fixture.id);
            if (outcome && fixtureFeed) feedOutcomes.set(fixture.id, outcome);
            return outcome ? [{ fixture, outcome }] : [];
          }),
      )
    ).flat();

  // Coins
  const balance = () => readState().coinLedger.reduce((sum, delta) => sum + delta, STARTING_COINS);
  const spend = (price: number) => {
    if (balance() < price) throw new InsufficientCoinsError(`Needs ${price} coins`);
    writeState((state) => ({ ...state, coinLedger: [...state.coinLedger, -price] }));
  };

  // Groups
  /** Adds anyone who joined on your invite. */
  const withInvited = (group: Group): Group => {
    const added = readState().social?.addedMembers[group.id] ?? [];
    return added.length ? { ...group, memberNames: [...new Set([...group.memberNames, ...added])] } : group;
  };
  const memberGroups = (): Group[] => {
    const state = readState();
    const joined = SEED_JOINABLE_GROUPS.filter((group) => state.joinedGroupIds.includes(group.id));
    return [...SEED_GROUPS, ...joined, ...state.createdGroups].map(withInvited);
  };
  const shop = createSeedShop({
    readState,
    writeState,
    today: () => lagosDate(now()),
    fixtures,
    outcomeOf,
    memberGroups,
    dateOf: (moment) => lagosDate(new Date(moment)),
    roll,
  });
  const { entitlements } = shop;
  const everyGroup = (): Group[] => [...SEED_GROUPS, ...SEED_JOINABLE_GROUPS, ...readState().createdGroups];
  const normaliseCode = (code: string) => code.trim().toUpperCase();

  const simulatedCache = new Map<string, readonly PlayerPicks[]>();
  /** Each member's picks, seeded on group, fixture and name exactly as the prototype did. */
  const simulatedMembers = (group: Group, fixture: Fixture): readonly PlayerPicks[] => {
    const key = `${group.id}|${fixture.id}|${group.memberNames.length}`;
    const cached = simulatedCache.get(key);
    if (cached) return cached;
    const members = group.memberNames.flatMap((playerName): PlayerPicks[] => {
      const random = seededRandom(hashString(`${group.id}|${fixture.id}|${playerName}`));
      return random() < PICKING_SHARE
        ? [{ playerName, picks: capPicks(fixture, simulatePicks(fixture, random)) }]
        : [];
    });
    simulatedCache.set(key, members);
    return members;
  };

  /** Fixtures in a week whose slip would break the pick limit or cover too few matches. */
  const rejectedByWeek = (
    picksByFixture: Readonly<Record<string, PickSet>>,
    slipFixtureIds: readonly string[],
  ): Map<string, SavePicksResult> => {
    const kickoffs = Object.fromEntries(fixtures().map((fixture) => [fixture.id, fixture.kickoffAt]));
    const rejected = new Map<string, SavePicksResult>();
    for (const load of weekLoads(kickoffs, picksByFixture)) {
      if (!load.isOverLimit && !load.isTooNarrow) continue;
      for (const fixtureId of slipFixtureIds) {
        const kickoffAt = kickoffs[fixtureId];
        if (!kickoffAt || pickWeekOf(kickoffAt) !== load.week) continue;
        rejected.set(fixtureId, { status: load.isOverLimit ? 'week_full' : 'too_few_matches', fixtureId });
      }
    }
    return rejected;
  };

  const saveOne = (fixtureId: string, picks: PickSet): SavePicksResult => {
    const fixture = findFixture(fixtureId);
    if (!fixture) return { status: 'unknown_fixture', fixtureId };
    if (!isPickWindowOpen(fixture, lockClock())) return { status: 'locked', fixtureId };
    if (hasTooManyPicks(picks)) return { status: 'too_many', fixtureId };
    if (picksContradict(fixture, picks)) return { status: 'contradicts', fixtureId };
    writeState((state) => {
      const { [fixtureId]: _replaced, ...others } = state.myPicks;
      const next = {
        ...state,
        myPicks: Object.keys(picks).length ? { ...others, [fixtureId]: picks } : others,
        pickDates: { ...state.pickDates, [fixtureId]: lagosDate(now()) },
      };
      // The first pick a player saves pays a one-off bonus.
      if (!Object.keys(picks).length || state.claimedRewardIds.includes('first-pick'))
        return shop.withAutoCheckIn(next);
      return shop.withAutoCheckIn({
        ...next,
        coinLedger: [...next.coinLedger, FIRST_PICK_COINS],
        claimedRewardIds: [...next.claimedRewardIds, 'first-pick'],
      });
    });
    return { status: 'saved', fixtureId };
  };

  // Chat: an in-memory stand-in for Supabase Realtime.
  const listeners = new Map<string, Set<(message: ChatMessage) => void>>();
  let messageCounter = 0;
  const nextMessageId = () => `msg-${now().getTime()}-${(messageCounter += 1)}`;

  /** Adds a message to the stored history, keeping only the newest MAX_STORED_MESSAGES per group. */
  const withMessage = (state: SeedPlayerState, message: ChatMessage): SeedPlayerState => ({
    ...state,
    messages: {
      ...state.messages,
      [message.groupId]: [...(state.messages[message.groupId] ?? []), message].slice(-MAX_STORED_MESSAGES),
    },
  });

  const notify = (message: ChatMessage) => {
    for (const listener of listeners.get(message.groupId) ?? []) listener(message);
  };

  const newMessage = (
    groupId: string,
    author: string,
    body: ChatMessageBody,
    replyTo?: string,
  ): ChatMessage => ({
    id: nextMessageId(),
    groupId,
    author,
    sentAt: now().toISOString(),
    body,
    ...(replyTo ? { replyTo } : {}),
  });

  const post = (groupId: string, author: string, body: ChatMessageBody, replyTo?: string): ChatMessage => {
    const message = newMessage(groupId, author, body, replyTo);
    writeState((state) => withMessage(state, message));
    notify(message);
    return message;
  };

  const withReaction = (message: ChatMessage, emoji: string | undefined): ChatMessage =>
    emoji ? { ...message, reactions: { [YOU]: emoji } } : message;

  const chatHistory = (group: Group): ChatMessage[] => {
    const banter = seedGroupBanter(group, fixtures(), lagosDate(now()));
    const { messages, reactions } = readState();
    const blocked = readState().social?.blocked ?? [];
    return [...banter, ...(messages[group.id] ?? [])]
      .filter((message) => !blocked.includes(usernameOf(message.author)))
      .map((message) => withReaction(message, reactions[message.id]));
  };

  /** Rewrites one of your own stored messages and tells anyone watching. */
  const changeOwnMessage = (
    groupId: string,
    messageId: string,
    change: (message: ChatMessage) => ChatMessage,
  ): ChatMessage => {
    const stored = readState().messages[chatGroup(groupId).id] ?? [];
    const current = stored.find((message) => message.id === messageId);
    if (!current || current.author !== YOU) throw new Error('You can only change your own messages');
    const changed = change(current);
    writeState((state) => ({
      ...state,
      messages: {
        ...state.messages,
        [groupId]: stored.map((message) => (message.id === messageId ? changed : message)),
      },
    }));
    const message = withReaction(changed, readState().reactions[messageId]);
    notify(message);
    return message;
  };

  const everySticker = stickersFrom(shopItemsIn('chat').map((item) => item.id));

  const replyLater = (group: Group, lines: readonly string[], fromMember: string | null, delayMs: number) => {
    if (replyDelayMs === null || !group.memberNames.length) return;
    const random = seededRandom(hashString(`${group.id}${now().getTime()}${messageCounter}`));
    const author = fromMember ?? pickFrom(group.memberNames, random) ?? '';
    const text = pickFrom(lines, random) ?? '';
    setTimeout(() => post(group.id, author, { kind: 'text', text }), delayMs);
  };

  /** One message from someone in the group: usually words, sometimes a sticker. */
  const postFromMember = (group: Group, lines: readonly string[]) => {
    const author = pickFrom(group.memberNames, Math.random) ?? '';
    const body: ChatMessageBody =
      Math.random() < STICKER_SHARE
        ? { kind: 'sticker', sticker: pickFrom(everySticker, Math.random) ?? '' }
        : { kind: 'text', text: pickFrom(lines, Math.random) ?? '' };
    if (author) post(group.id, author, body);
  };

  /** Keeps a demo chat moving while someone is looking at it. */
  const startChatter = (groupId: string): (() => void) => {
    const group = memberGroups().find((candidate) => candidate.id === groupId);
    if (replyDelayMs === null || !group?.memberNames.length) return () => {};
    const timer = setInterval(() => postFromMember(group, CHATTER), CHATTER_MS);
    return () => clearInterval(timer);
  };

  const privateGroup = (groupId: string): Group => {
    const group = memberGroups().find((candidate) => candidate.id === groupId);
    if (!group || group.kind !== 'private') throw new Error('Chat is only for private groups you belong to');
    return group;
  };

  /** Global has its own chat; private groups have theirs. Gifts stay in private groups. */
  const chatGroup = (groupId: string): Group => {
    const group = memberGroups().find((candidate) => candidate.id === groupId);
    if (!group) throw new Error('Chat is only for groups you belong to');
    return group;
  };

  const checkOwnMessage = (body: OwnMessageBody) => {
    if (body.kind === 'text' && (!body.text.trim() || body.text.length > MAX_MESSAGE_LENGTH)) {
      throw new Error('Messages are 1 to 280 characters');
    }
    if (body.kind === 'text' && containsLink(body.text)) throw new SocialError('link');
    if (body.kind === 'sticker' && !stickersFrom(readState().ownedItemIds).includes(body.sticker)) {
      throw new NotOwnedError('That sticker pack isn’t yours yet');
    }
    if (
      body.kind === 'slip' &&
      (!body.lines.length ||
        body.lines.length > MAX_SLIP_LINES ||
        body.lines.some((line) => line.length > MAX_SLIP_LINE_LENGTH))
    ) {
      throw new Error('A shared slip has 1 to 20 short lines');
    }
  };

  const getProgress = async (): Promise<PlayerProgress> => {
    const finished = await finishedWithOutcomes();
    const global = memberGroups().find((group) => group.id === GLOBAL_GROUP_ID);
    const mine = readState().myPicks;
    const everyone = (fixtureId: string): readonly PlayerPicks[] => {
      const fixture = findFixture(fixtureId);
      if (!global || !fixture) return [];
      const picks = mine[fixtureId];
      const others = simulatedMembers(global, fixture);
      return picks && Object.keys(picks).length ? [...others, { playerName: YOU, picks }] : others;
    };

    const week = divisionWeek(now(), SEED_TIME_ZONE);
    const scores = scoreWeek(finished, everyone);
    const you: WeekScore = scores.find((score) => score.playerName === YOU) ?? {
      playerName: YOU,
      points: 0,
      right: 0,
      calledIt: [],
    };
    // The division: the player and 19 Global players, the same 19 all week.
    // The demo's generated handles can repeat; each player appears once.
    const names = [...new Set(global?.memberNames ?? [])];
    const rivals = weeklyShuffle(names, week.start)
      .slice(0, DIVISION_SIZE - 1)
      .map(
        (playerName) =>
          scores.find((score) => score.playerName === playerName) ?? {
            playerName,
            points: 0,
            right: 0,
            calledIt: [],
          },
      );
    const verdicts = finished.flatMap(({ fixture, outcome }) =>
      settlePicks(fixture, outcome, mine[fixture.id] ?? {}).picks.map((pick) => pick.verdict),
    );

    const rows = rankDivision([you, ...rivals], SEED_DIVISION_TIER);
    const headToHead = seedHeadToHead(
      GLOBAL_GROUP_ID,
      week.start,
      rows.map((row) => row.playerName),
      (name) => rows.find((row) => row.playerName === name)?.total ?? 0,
    );

    return {
      headToHead: headToHead.thisWeek,
      headToHeadHistory: headToHead.history,
      division: {
        tier: SEED_DIVISION_TIER,
        name: divisionName(SEED_DIVISION_TIER),
        weekStart: week.start,
        endsAt: week.endsAt,
        rows: rows.map((row) => ({
          playerName: row.playerName,
          rank: row.rank,
          points: row.points,
          right: row.right,
          calledIt: row.calledIt.length,
          total: row.total,
          zone: row.zone,
        })),
      },
      streak: calledItStreak(verdicts),
      calledIt: you.calledIt,
    };
  };

  const people = createSeedPeople({
    readState,
    writeState,
    now,
    lockClock,
    loadFixtures,
    memberGroups,
    everyGroup: () => everyGroup().map(withInvited),
    membersOn: simulatedMembers,
    getProgress,
    replyDelayMs,
  });

  return {
    people,
    now: lockClock,
    listFixtures: loadFixtures,
    listAllFixtures: async () => (fixtureFeed ? fixtureFeed.listAllFixtures() : fixtures()),
    getFixture: async (fixtureId) =>
      fixtureFeed ? rememberFixture(await fixtureFeed.getFixture(fixtureId)) : findFixture(fixtureId),
    // Only a real feed knows scorers by name; the sample matchday has none.
    getMatchGoals: async (fixtureId) => (fixtureFeed ? fixtureFeed.getMatchGoals(fixtureId) : null),
    getMatchEvents: async (fixtureId) => (fixtureFeed ? fixtureFeed.getMatchEvents(fixtureId) : null),
    getOutcome: async (fixtureId) => {
      if (!fixtureFeed) return outcomeOf(fixtureId);
      const outcome = await fixtureFeed.getOutcome(fixtureId);
      if (outcome) feedOutcomes.set(fixtureId, outcome);
      return outcome;
    },
    listGroups: async () => memberGroups(),
    getGroupScoring: async (groupId) => scoringFor(groupId),
    getGroupCrest: async (groupId) => {
      const isUnlocked = hasPerk(groupId, 'gp-crest');
      return {
        isUnlocked,
        canEdit: isUnlocked,
        crest: isUnlocked ? (readState().groupCrests[groupId] ?? null) : null,
      };
    },
    setGroupCrest: async (groupId, crest) => {
      if (!hasPerk(groupId, 'gp-crest')) throw new ShopRuleError('Unlock the group crest first');
      if (crest && !isGroupCrest(crest))
        throw new ShopRuleError('Pick a shape, a colour and up to three letters');
      writeState((state) => {
        const { [groupId]: _previous, ...others } = state.groupCrests;
        return { ...state, groupCrests: crest ? { ...others, [groupId]: crest } : others };
      });
    },
    // The demo's season never finishes, so predictions have earned nothing.
    getGroupSeasonPoints: async () => ({}),
    getSeasonTable: async (groupId) => {
      const group = memberGroups().find((candidate) => candidate.id === groupId);
      if (!group || !hasPerk(groupId, 'gp-league')) return { isUnlocked: false, rows: [] };
      // The demo only knows today's matches, so its season is what has finished so far.
      const finished = await finishedWithOutcomes();
      const mine = readState().myPicks;
      const rows = buildTable(
        finished,
        (fixtureId) => {
          const fixture = findFixture(fixtureId);
          if (!fixture) return [];
          const picks = mine[fixtureId];
          const members = simulatedMembers(group, fixture);
          return picks && Object.keys(picks).length ? [...members, { playerName: YOU, picks }] : members;
        },
        scoringFor(groupId).rules,
      );
      return { isUnlocked: true, rows };
    },
    setGroupScoring: async (groupId, rules) => {
      if (!scoringFor(groupId).canEdit) throw new ShopRuleError('Unlock custom scoring for this group first');
      writeState((state) => ({
        ...state,
        groupScoring: { ...state.groupScoring, [groupId]: { ...rules } },
      }));
    },
    getMyCalls: async () => {
      const mine = readState().myPicks;
      return (await finishedWithOutcomes()).flatMap(({ fixture, outcome }) =>
        settlePicks(fixture, outcome, mine[fixture.id] ?? {}).picks.flatMap((pick) =>
          pick.verdict === null ? [] : [{ marketKey: pick.marketKey, isRight: pick.verdict }],
        ),
      );
    },
    getWeekRecap: async (groupId) => {
      const group = memberGroups().find((candidate) => candidate.id === groupId);
      if (!group) return [];
      const finished = await finishedWithOutcomes();
      const mine = readState().myPicks;
      const rows = buildTable(
        finished,
        (fixtureId) => {
          const fixture = findFixture(fixtureId);
          if (!fixture) return [];
          const picks = mine[fixtureId];
          const members = simulatedMembers(group, fixture);
          return picks && Object.keys(picks).length ? [...members, { playerName: YOU, picks }] : members;
        },
        scoringFor(groupId).rules,
      );
      return rows.map(({ playerName, right, points }) => ({ playerName, right, points }));
    },
    getCoinBalance: async () => balance(),
    listGroupPicks: async (groupId, fixtureId) => {
      const group = memberGroups().find((candidate) => candidate.id === groupId);
      const fixture = findFixture(fixtureId);
      if (!group || !fixture) return [];
      const mine = readState().myPicks[fixtureId];
      const members = simulatedMembers(group, fixture);
      return mine && Object.keys(mine).length ? [...members, { playerName: YOU, picks: mine }] : members;
    },
    getMyPicks: async () => readState().myPicks,
    savePicks: async (slip: Slip) => {
      const entries = Object.entries(slip);
      // The week's limits apply to the slip as a whole, so check it before saving any match.
      const standing = Object.fromEntries(
        entries.filter(([fixtureId, picks]) => {
          const fixture = findFixture(fixtureId);
          return (
            fixture &&
            isPickWindowOpen(fixture, lockClock()) &&
            !hasTooManyPicks(picks) &&
            !picksContradict(fixture, picks)
          );
        }),
      );
      const weekRejections = rejectedByWeek(
        { ...readState().myPicks, ...standing },
        entries.map(([fixtureId]) => fixtureId),
      );
      return entries.map(([fixtureId, picks]) => weekRejections.get(fixtureId) ?? saveOne(fixtureId, picks));
    },
    getFixtureStats: async (fixtureId) => {
      if (fixtureFeed) return fixtureFeed.getFixtureStats(fixtureId);
      const fixture = findFixture(fixtureId);
      return fixture ? seedFixtureStats(fixture, fixtures()) : null;
    },
    getDeepStats: async (fixtureId, groupId) => {
      const fixture = findFixture(fixtureId);
      const { isPro, groupProGroupId, deepStatsFixtureIds } = entitlements();
      if (!fixture || !(isPro || groupProGroupId !== null || deepStatsFixtureIds.includes(fixtureId)))
        return null;
      return seedDeepStats(fixture, groupId);
    },
    getEntitlements: async () => entitlements(),
    unlockDeepStats: async (fixtureId) => {
      const state = readState();
      if (state.deepStatsFixtureIds.includes(fixtureId)) return;
      if (state.statsPacks > 0) {
        writeState((current) => ({
          ...current,
          statsPacks: current.statsPacks - 1,
          deepStatsFixtureIds: [...current.deepStatsFixtureIds, fixtureId],
        }));
        return;
      }
      if (balance() < STATS_PACK_PRICE) throw new InsufficientCoinsError('Not enough coins for a stats pack');
      spend(STATS_PACK_PRICE);
      writeState((current) => ({
        ...current,
        deepStatsFixtureIds: [...current.deepStatsFixtureIds, fixtureId],
      }));
    },

    listSeasonLeagues: async () => SEED_SEASON_LEAGUES,
    getSeasonPicks: async () => readState().seasonPicks,
    getGroupSeasonCalls: async (groupId) => {
      const group = memberGroups().find((candidate) => candidate.id === groupId);
      if (!group) return [];
      // A real date, like the deadline in saveSeasonPicks.
      const closed = SEED_SEASON_LEAGUES.filter((league) => Date.now() >= Date.parse(league.closesAt));
      return closed.map((league) => {
        const yours = readState().seasonPicks[league.league];
        const theirs = group.memberNames.map((name) =>
          simulateSeasonPicks(league, seededRandom(hashString(`${group.id}|${league.league}|${name}`))),
        );
        return summariseSeasonCalls(league.league, yours ? [...theirs, yours] : theirs);
      });
    },
    saveSeasonPicks: async (leagueName, picks) => {
      const league = SEED_SEASON_LEAGUES.find((candidate) => candidate.league === leagueName);
      if (!league) return { status: 'invalid', problem: 'unknown_club' };
      if (now().getTime() >= Date.parse(league.closesAt)) return { status: 'closed' };
      const problem = seasonPicksProblem(league, picks);
      if (problem) return { status: 'invalid', problem };
      writeState((state) => ({ ...state, seasonPicks: { ...state.seasonPicks, [leagueName]: picks } }));
      return { status: 'saved' };
    },

    getBallonDorPick: async () => readState().ballonDorPick,
    saveBallonDorPick: async (player) => {
      if (now().getTime() >= Date.parse(SEASON_CLOSES_AT)) return { status: 'closed' };
      if (!isBallonDorContender(player)) return { status: 'invalid', problem: 'unknown_player' };
      writeState((state) => ({ ...state, ballonDorPick: player }));
      return { status: 'saved' };
    },
    getGroupBallonDorCall: async (groupId) => {
      const group = memberGroups().find((candidate) => candidate.id === groupId);
      if (!group || Date.now() < Date.parse(SEASON_CLOSES_AT)) return null;
      const yours = readState().ballonDorPick;
      const theirs = group.memberNames.map((name) =>
        simulateBallonDorPick(seededRandom(hashString(`${group.id}|ballon-dor|${name}`))),
      );
      return summariseBallonDorCalls(yours ? [...theirs, yours] : theirs);
    },

    createGroup: async ({ name, hideUntilPick }) => {
      const trimmed = name.trim();
      if (!trimmed || trimmed.length > MAX_GROUP_NAME_LENGTH) return { status: 'invalid_name' };
      const state = readState();
      if (!state.isPro && state.createdGroups.length >= FREE_PRIVATE_GROUP_LIMIT) {
        return { status: 'limit_reached', limit: FREE_PRIVATE_GROUP_LIMIT };
      }
      const takenCodes = new Set(everyGroup().map((group) => group.inviteCode));
      let attempt = now().getTime();
      let inviteCode = makeInviteCode(trimmed, attempt);
      while (takenCodes.has(inviteCode)) inviteCode = makeInviteCode(trimmed, (attempt += 1));
      const group: Group = {
        id: `created-${now().getTime()}`,
        name: trimmed,
        kind: 'private',
        inviteCode,
        hideUntilPick,
        memberNames: [],
      };
      writeState((current) => ({ ...current, createdGroups: [...current.createdGroups, group] }));
      return { status: 'created', group };
    },
    joinGroup: async (inviteCode) => {
      const code = normaliseCode(inviteCode);
      const mine = memberGroups().find((group) => group.inviteCode === code);
      if (mine) return { status: 'already_member', group: mine };
      const joinable = SEED_JOINABLE_GROUPS.find((group) => group.inviteCode === code);
      if (!joinable) return { status: 'not_found' };
      writeState((state) => ({ ...state, joinedGroupIds: [...state.joinedGroupIds, joinable.id] }));
      return { status: 'joined', group: joinable };
    },
    findGroupByCode: async (inviteCode) =>
      toInvite(everyGroup().find((group) => group.inviteCode === normaliseCode(inviteCode))),

    listMessages: async (groupId) => chatHistory(chatGroup(groupId)),
    editMessage: async (groupId, messageId, text) =>
      changeOwnMessage(groupId, messageId, (message) => {
        if (message.body.kind !== 'text') throw new Error('Only words can be edited');
        checkOwnMessage({ kind: 'text', text });
        return { ...message, body: { kind: 'text', text: text.trim() }, editedAt: now().toISOString() };
      }),
    deleteMessage: async (groupId, messageId) =>
      changeOwnMessage(groupId, messageId, (message) => {
        if (message.body.kind === 'gift') throw new Error('Gifts stay in the chat');
        const { id, author, sentAt } = message;
        return { id, groupId, author, sentAt, body: { kind: 'deleted' } };
      }),
    reactToMessage: async (groupId, messageId, emoji) => {
      const message = chatHistory(chatGroup(groupId)).find((candidate) => candidate.id === messageId);
      if (!message) throw new Error('That message has gone');
      writeState((state) => {
        const { [messageId]: _previous, ...others } = state.reactions;
        return { ...state, reactions: emoji ? { ...others, [messageId]: emoji } : others };
      });
      const { reactions: _previous, ...plain } = message;
      const changed = withReaction(plain, emoji ?? undefined);
      notify(changed);
      return changed;
    },
    sendMessage: async (groupId, body, replyTo) => {
      const group = chatGroup(groupId);
      checkOwnMessage(body);
      const message = post(
        groupId,
        YOU,
        body.kind === 'text' ? { kind: 'text', text: body.text.trim() } : body,
        replyTo,
      );
      // Someone always answers; sometimes a second person piles in.
      if (replyDelayMs !== null) {
        setTimeout(() => postFromMember(group, BANTER_REPLIES), replyDelayMs);
        if (Math.random() < SECOND_REPLY_SHARE)
          setTimeout(() => postFromMember(group, BANTER_REPLIES), replyDelayMs * 3);
      }
      return message;
    },
    sendGift: async (groupId, recipient, giftId) => {
      const group = privateGroup(groupId);
      const gift = GIFTS.find((candidate) => candidate.id === giftId);
      if (!gift) throw new NotOwnedError('Unknown gift');
      if (!group.memberNames.includes(recipient)) throw new Error('Gifts go to members of this group');
      if (balance() < gift.price) throw new InsufficientCoinsError(`Needs ${gift.price} coins`);
      // The coins and the message are written together, so a failed write can't take coins without a gift.
      const message = newMessage(groupId, YOU, { kind: 'gift', gift: gift.name, recipient });
      writeState((state) =>
        withMessage({ ...state, coinLedger: [...state.coinLedger, -gift.price] }, message),
      );
      notify(message);
      replyLater(group, GIFT_THANKS, recipient, GIFT_THANKS_DELAY_MS);
      return message;
    },
    getRewards: shop.getRewards,
    getGroupRuns: async (groupId) => {
      const group = memberGroups().find((candidate) => candidate.id === groupId);
      if (!group) return [];
      const mine = readState().myPicks;
      const verdicts = new Map<string, (boolean | null)[]>();
      for (const { fixture, outcome } of await finishedWithOutcomes()) {
        const players = [
          ...simulatedMembers(group, fixture),
          { playerName: YOU, picks: mine[fixture.id] ?? {} },
        ];
        for (const { playerName, picks } of players) {
          const settled = settlePicks(fixture, outcome, picks).picks.map((pick) => pick.verdict);
          verdicts.set(playerName, [...(verdicts.get(playerName) ?? []), ...settled]);
        }
      }
      return [...currentRuns(verdicts)]
        .map(([playerName, run]) => ({ playerName, run }))
        .filter((entry) => entry.run > 0)
        .toSorted((a, b) => b.run - a.run || a.playerName.localeCompare(b.playerName));
    },
    getProgress,
    getHeadToHead: async (groupId) => {
      const group = memberGroups().find((candidate) => candidate.id === groupId);
      const week = divisionWeek(now(), SEED_TIME_ZONE);
      // Global is too big to pair off in one go, so it plays within your division.
      if (!group || group.kind === 'global') {
        const { division } = await getProgress();
        return seedHeadToHead(
          GLOBAL_GROUP_ID,
          week.start,
          division.rows.map((row) => row.playerName),
          (name) => division.rows.find((row) => row.playerName === name)?.total ?? 0,
        );
      }
      const mine = readState().myPicks;
      const scores = scoreWeek(await finishedWithOutcomes(), (fixtureId) => {
        const fixture = findFixture(fixtureId);
        if (!fixture) return [];
        return [...simulatedMembers(group, fixture), { playerName: YOU, picks: mine[fixtureId] ?? {} }];
      });
      return seedHeadToHead(group.id, week.start, [...new Set([YOU, ...group.memberNames])], (name) => {
        const score = scores.find((candidate) => candidate.playerName === name);
        return score ? weekTotal(score) : 0;
      });
    },
    claimReward: shop.claimReward,
    getRepairableStreak: shop.getRepairableStreak,
    repairStreak: shop.repairStreak,
    getMissions: shop.getMissions,
    recordGamePlay: shop.recordGamePlay,
    buyGameHint: async () => {
      spend(GAME_HINT_PRICE);
    },
    getGameBoard: async (groupId, game, range) => {
      const group = memberGroups().find((candidate) => candidate.id === groupId);
      if (!group) return { rows: [], history: [] };
      const { gamePlays } = readState();
      return seedGameBoard({ group, game, range, today: lagosDate(now()), gamePlays });
    },
    getSeasonPass: shop.getSeasonPass,
    claimPassReward: shop.claimPassReward,
    buyItem: shop.buyItem,
    toggleLook: shop.toggleLook,
    applyDemoPurchase: shop.applyDemoPurchase,
    ...createSeedProfile({ readState, writeState }),
    subscribeToMessages: (groupId, onMessage) => {
      const groupListeners = listeners.get(groupId) ?? new Set();
      groupListeners.add(onMessage);
      listeners.set(groupId, groupListeners);
      const stopChatter = startChatter(groupId);
      return () => {
        stopChatter();
        groupListeners.delete(onMessage);
        if (!groupListeners.size) listeners.delete(groupId);
      };
    },
  };
};
