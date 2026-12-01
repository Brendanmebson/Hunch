import { hashString, picksContradict, seededRandom, simulatePicks, type PlayerPicks } from '@hunch/markets';
import {
  FREE_PRIVATE_GROUP_LIMIT,
  GIFTS,
  isPickWindowOpen,
  STARTING_COINS,
  STATS_PACK_PRICE,
  stickersFrom,
} from '@hunch/scoring';
import type {
  ChatMessage,
  ChatMessageBody,
  Entitlements,
  Fixture,
  Group,
  GroupInvite,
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
  type HunchDataSource,
  type OwnMessageBody,
  type SavePicksResult,
  type Slip,
} from '../data-source';
import type { KeyValueStorage } from '../storage';
import { BANTER_REPLIES, GIFT_THANKS, makeInviteCode, seedGroupBanter } from './chat';
import { lagosDate, SEED_OUTCOMES, seedFixtures, SEED_TIME_ZONE } from './fixtures';
import { SEED_GROUPS, SEED_JOINABLE_GROUPS } from './groups';
import { SEED_SEASON_LEAGUES, seasonPicksProblem } from './season';
import { createSeedShop } from './shop';
import { parseSeedState, SEED_STATE_KEY, type SeedPlayerState } from './state';
import { seedDeepStats, seedFixtureStats } from './stats';

/** Share of a group's members who pick on any one match. */
const PICKING_SHARE = 0.85;
/** How long a demo friend takes to answer, as in the prototype. */
const REPLY_DELAY_MS = 1600;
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

export type SeedDataSourceOptions = {
  readonly storage: KeyValueStorage;
  /** The real clock. The matchday is placed on its date. */
  readonly now?: () => Date;
  /** Demo friends reply to chat after this long. Null turns replies off (tests). */
  readonly replyDelayMs?: number | null;
};

export const createSeedDataSource = ({
  storage,
  now = () => new Date(),
  replyDelayMs = REPLY_DELAY_MS,
}: SeedDataSourceOptions): HunchDataSource => {
  const readState = () => parseSeedState(storage.read(SEED_STATE_KEY));
  const writeState = (change: (state: SeedPlayerState) => SeedPlayerState) =>
    storage.write(SEED_STATE_KEY, JSON.stringify(change(readState())));

  // Fixtures and picks
  const fixtures = () => seedFixtures(now());
  const findFixture = (fixtureId: string) => fixtures().find((fixture) => fixture.id === fixtureId) ?? null;
  const lockClock = () => matchdayNoon(now());

  // Coins
  const balance = () => readState().coinLedger.reduce((sum, delta) => sum + delta, STARTING_COINS);
  const spend = (price: number) => {
    if (balance() < price) throw new InsufficientCoinsError(`Needs ${price} coins`);
    writeState((state) => ({ ...state, coinLedger: [...state.coinLedger, -price] }));
  };

  // Groups
  const memberGroups = (): Group[] => {
    const state = readState();
    const joined = SEED_JOINABLE_GROUPS.filter((group) => state.joinedGroupIds.includes(group.id));
    return [...SEED_GROUPS, ...joined, ...state.createdGroups];
  };
  const shop = createSeedShop({
    readState,
    writeState,
    balance,
    today: () => lagosDate(now()),
    fixtures,
    outcomeOf: (fixtureId) => SEED_OUTCOMES[fixtureId] ?? null,
    memberGroups,
  });
  const { entitlements } = shop;
  const everyGroup = (): Group[] => [...SEED_GROUPS, ...SEED_JOINABLE_GROUPS, ...readState().createdGroups];
  const normaliseCode = (code: string) => code.trim().toUpperCase();

  const simulatedCache = new Map<string, readonly PlayerPicks[]>();
  /** Each member's picks, seeded on group, fixture and name exactly as the prototype did. */
  const simulatedMembers = (group: Group, fixture: Fixture): readonly PlayerPicks[] => {
    const key = `${group.id}|${fixture.id}`;
    const cached = simulatedCache.get(key);
    if (cached) return cached;
    const members = group.memberNames.flatMap((playerName): PlayerPicks[] => {
      const random = seededRandom(hashString(`${key}|${playerName}`));
      return random() < PICKING_SHARE ? [{ playerName, picks: simulatePicks(fixture, random) }] : [];
    });
    simulatedCache.set(key, members);
    return members;
  };

  const saveOne = (fixtureId: string, picks: PickSet): SavePicksResult => {
    const fixture = findFixture(fixtureId);
    if (!fixture) return { status: 'unknown_fixture', fixtureId };
    if (!isPickWindowOpen(fixture, lockClock())) return { status: 'locked', fixtureId };
    if (picksContradict(fixture, picks)) return { status: 'contradicts', fixtureId };
    writeState((state) => {
      const { [fixtureId]: _replaced, ...others } = state.myPicks;
      return { ...state, myPicks: Object.keys(picks).length ? { ...others, [fixtureId]: picks } : others };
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

  const newMessage = (groupId: string, author: string, body: ChatMessageBody): ChatMessage => ({
    id: nextMessageId(),
    groupId,
    author,
    sentAt: now().toISOString(),
    body,
  });

  const post = (groupId: string, author: string, body: ChatMessageBody): ChatMessage => {
    const message = newMessage(groupId, author, body);
    writeState((state) => withMessage(state, message));
    notify(message);
    return message;
  };

  const replyLater = (group: Group, lines: readonly string[], fromMember: string | null, delayMs: number) => {
    if (replyDelayMs === null || !group.memberNames.length) return;
    const random = seededRandom(hashString(`${group.id}${now().getTime()}${messageCounter}`));
    const author = fromMember ?? pickFrom(group.memberNames, random) ?? '';
    const text = pickFrom(lines, random) ?? '';
    setTimeout(() => post(group.id, author, { kind: 'text', text }), delayMs);
  };

  const privateGroup = (groupId: string): Group => {
    const group = memberGroups().find((candidate) => candidate.id === groupId);
    if (!group || group.kind !== 'private') throw new Error('Chat is only for private groups you belong to');
    return group;
  };

  const checkOwnMessage = (body: OwnMessageBody) => {
    if (body.kind === 'text' && (!body.text.trim() || body.text.length > MAX_MESSAGE_LENGTH)) {
      throw new Error('Messages are 1 to 280 characters');
    }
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

  return {
    now: lockClock,
    listFixtures: async () => fixtures(),
    getFixture: async (fixtureId) => findFixture(fixtureId),
    getOutcome: async (fixtureId) => SEED_OUTCOMES[fixtureId] ?? null,
    listGroups: async () => memberGroups(),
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
    savePicks: async (slip: Slip) =>
      Object.entries(slip).map(([fixtureId, picks]) => saveOne(fixtureId, picks)),
    getFixtureStats: async (fixtureId) => {
      const fixture = findFixture(fixtureId);
      return fixture ? seedFixtureStats(fixture, fixtures()) : null;
    },
    getDeepStats: async (fixtureId, groupId) => {
      const fixture = findFixture(fixtureId);
      const { isPro, groupProGroupId, deepStatsFixtureIds } = entitlements();
      if (!fixture || !(isPro || groupProGroupId !== null || deepStatsFixtureIds.includes(fixtureId))) return null;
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
    saveSeasonPicks: async (leagueName, picks) => {
      const league = SEED_SEASON_LEAGUES.find((candidate) => candidate.league === leagueName);
      if (!league) return { status: 'invalid', problem: 'unknown_club' };
      if (now().getTime() >= Date.parse(league.closesAt)) return { status: 'closed' };
      const problem = seasonPicksProblem(league, picks);
      if (problem) return { status: 'invalid', problem };
      writeState((state) => ({ ...state, seasonPicks: { ...state.seasonPicks, [leagueName]: picks } }));
      return { status: 'saved' };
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

    listMessages: async (groupId) => {
      const group = privateGroup(groupId);
      const banter = seedGroupBanter(group, fixtures(), lagosDate(now()));
      return [...banter, ...(readState().messages[groupId] ?? [])];
    },
    sendMessage: async (groupId, body) => {
      const group = privateGroup(groupId);
      checkOwnMessage(body);
      const message = post(
        groupId,
        YOU,
        body.kind === 'text' ? { kind: 'text', text: body.text.trim() } : body,
      );
      replyLater(group, BANTER_REPLIES, null, replyDelayMs ?? 0);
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
    claimReward: shop.claimReward,
    buyItem: shop.buyItem,
    toggleLook: shop.toggleLook,
    applyDemoPurchase: shop.applyDemoPurchase,
    subscribeToMessages: (groupId, onMessage) => {
      const groupListeners = listeners.get(groupId) ?? new Set();
      groupListeners.add(onMessage);
      listeners.set(groupId, groupListeners);
      return () => {
        groupListeners.delete(onMessage);
        if (!groupListeners.size) listeners.delete(groupId);
      };
    },
  };
};
