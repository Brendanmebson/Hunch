import { isGroupCrest, isRulePoints, type GroupCrest } from '@hunch/scoring';
import { parseSocialState, type SocialState } from './people-state';
import type { ChatMessage, ChatMessageBody, Group, LookSlot, PickSet, SeasonPicks } from '@hunch/types';

/** The player's own seed state, stored as JSON under one key like the prototype's "hunch-v2". */
export type SeedPlayerState = {
  readonly joinedGroupIds: readonly string[];
  readonly createdGroups: readonly Group[];
  /** Coin ledger deltas. The balance is STARTING_COINS plus their sum. */
  readonly coinLedger: readonly number[];
  readonly myPicks: Readonly<Record<string, PickSet>>;
  readonly seasonPicks: Readonly<Record<string, SeasonPicks>>;
  readonly ballonDorPick: string | null;
  /** Messages posted in this browser, per group. The morning's banter is generated, not stored. */
  readonly messages: Readonly<Record<string, readonly ChatMessage[]>>;
  /** Your reactions, by message id. Kept apart because the morning's banter isn't stored. */
  readonly reactions: Readonly<Record<string, string>>;
  readonly deepStatsFixtureIds: readonly string[];
  readonly ownedItemIds: readonly string[];
  readonly statsPacks: number;
  readonly streakShields: number;
  /** The streak that last broke, kept so it can be repaired for coins. */
  readonly brokenStreak: { readonly days: number; readonly brokenOn: string } | null;
  /** Double check-in helpers left: each one doubles the next daily check-in. */
  readonly doubleCheckIns: number;
  readonly isPro: boolean;
  readonly groupProGroupId: string | null;
  readonly equipped: Readonly<Partial<Record<LookSlot, string>>>;
  readonly groupPerks: Readonly<Record<string, readonly string[]>>;
  readonly streakDays: number;
  /** Lagos date (YYYY-MM-DD) of the last check-in. */
  readonly lastCheckInDate: string | null;
  readonly claimedRewardIds: readonly string[];
  /** The month (YYYY-MM) Pro's monthly coins were last paid. */
  readonly proGrantMonth: string | null;
  /** Every check-in ever, for season pass XP. Unlike the streak, it never resets. */
  readonly checkIns: number;
  /** Season pass rewards claimed: "free-3", "pro-10". */
  readonly passClaimIds: readonly string[];
  /** Set by the first coin pack or plan bought; the starter pack goes away then. */
  readonly hasPaid: boolean;
  /** The club the player supports, picked at sign-up. */
  readonly favouriteClub: string | null;
  /** What the character wears. Kept as stored and checked by parseOutfit on the way out. */
  readonly outfit: unknown;
  /** The player's own photo, a cropped square JPEG data URL. Null shows the character. */
  readonly photo: string | null;
  /** Whether pick reminders are on. */
  readonly reminders: boolean;
  /** Verified WhatsApp number for reminders, or null. */
  readonly whatsapp: string | null;
  /** A number waiting for its code. */
  readonly whatsappPending: string | null;
  /** Lagos date each fixture's picks were last saved, for missions. */
  readonly pickDates: Readonly<Record<string, string>>;
  /** Best score per day and mini game, keyed "YYYY-MM-DD|game". */
  readonly gamePlays: Readonly<Record<string, number>>;
  /** Custom scoring per group id: market type to points. */
  readonly groupScoring: Readonly<Record<string, Readonly<Record<string, number>>>>;
  /** Custom crest per group id. */
  readonly groupCrests: Readonly<Record<string, GroupCrest>>;
  /** Follows and direct messages. Null until the player changes something. */
  readonly social: SocialState | null;
};

export const SEED_STATE_KEY = 'hunch-seed-v1';

/**
 * The sample slips a new player starts with: finished matches to settle, a live one and
 * the matches still to play, so the Hunch Slips page shows every state.
 */
const STARTER_PICKS: Readonly<Record<string, PickSet>> = {
  'che-avl': { '1x2': 'H', 'ou1.5': 'O', btts: 'Y', any: 'H0' },
  'get-sev': { '1x2': 'D', btts: 'N' },
  'tor-laz': { '1x2': 'H', 'ou1.5': 'O' },
  'fre-wol': { '1x2': 'A', btts: 'Y' },
  'bvb-rbl': { '1x2': 'H', 'ou2.5': 'O' },
  'int-nap': { '1x2': 'A' },
};

export const DEFAULT_STATE: SeedPlayerState = {
  joinedGroupIds: [],
  createdGroups: [],
  coinLedger: [],
  myPicks: STARTER_PICKS,
  seasonPicks: {},
  ballonDorPick: null,
  messages: {},
  reactions: {},
  deepStatsFixtureIds: [],
  ownedItemIds: [],
  statsPacks: 0,
  streakShields: 0,
  brokenStreak: null,
  doubleCheckIns: 0,
  isPro: false,
  groupProGroupId: null,
  equipped: {},
  groupPerks: {},
  // The prototype starts players on a two-day streak, so the streak bonus is one check-in away.
  streakDays: 2,
  lastCheckInDate: null,
  claimedRewardIds: [],
  proGrantMonth: null,
  checkIns: 2,
  passClaimIds: [],
  hasPaid: false,
  favouriteClub: null,
  outfit: null,
  photo: null,
  reminders: true,
  whatsapp: null,
  whatsappPending: null,
  groupScoring: {},
  groupCrests: {},
  pickDates: {},
  gamePlays: {},
  social: null,
};

type Guard<T> = (value: unknown) => value is T;

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null;
const isString = (value: unknown): value is string => typeof value === 'string';
const isNullableString = (value: unknown): value is string | null => value === null || isString(value);
const arrayOf =
  <T>(guard: Guard<T>): Guard<T[]> =>
  (value): value is T[] =>
    Array.isArray(value) && value.every(guard);
const recordOf =
  <T>(guard: Guard<T>): Guard<Record<string, T>> =>
  (value): value is Record<string, T> =>
    isRecord(value) && Object.values(value).every(guard);

const isStringArray = arrayOf(isString);
const isCount = (value: unknown): value is number =>
  typeof value === 'number' && Number.isInteger(value) && value >= 0;
const LOOK_SLOTS: readonly string[] = ['frame', 'name', 'crest', 'theme'];
const isEquipped = (value: unknown): value is Partial<Record<LookSlot, string>> =>
  isRecord(value) &&
  Object.entries(value).every(([slot, itemId]) => LOOK_SLOTS.includes(slot) && isString(itemId));
const isNumberArray = arrayOf((value): value is number => typeof value === 'number');
const isPickSet = recordOf(isString);

const isGroup = (value: unknown): value is Group =>
  isRecord(value) &&
  isString(value.id) &&
  isString(value.name) &&
  (value.kind === 'global' || value.kind === 'private') &&
  isNullableString(value.inviteCode) &&
  typeof value.hideUntilPick === 'boolean' &&
  isStringArray(value.memberNames);

type StoredSeasonPicks = Pick<SeasonPicks, 'winner' | 'topFour' | 'relegated'> & {
  readonly goldenBoot?: string | null;
  readonly topAssist?: string | null;
  readonly goldenGlove?: string | null;
};

const isOptionalName = (value: unknown): boolean => value === undefined || isNullableString(value);

/** The award picks are optional: picks saved before they existed named only a Golden Boot club. */
const isSeasonPicks = (value: unknown): value is StoredSeasonPicks =>
  isRecord(value) &&
  isNullableString(value.winner) &&
  isOptionalName(value.goldenBoot) &&
  isOptionalName(value.topAssist) &&
  isOptionalName(value.goldenGlove) &&
  isStringArray(value.topFour) &&
  isStringArray(value.relegated);

const parseSeasonPicks = (value: unknown): Readonly<Record<string, SeasonPicks>> => {
  if (!recordOf(isSeasonPicks)(value)) return {};
  return Object.fromEntries(
    Object.entries(value).map(([league, picks]) => [
      league,
      {
        winner: picks.winner,
        goldenBoot: picks.goldenBoot ?? null,
        topAssist: picks.topAssist ?? null,
        goldenGlove: picks.goldenGlove ?? null,
        topFour: picks.topFour,
        relegated: picks.relegated,
      },
    ]),
  );
};

const isMessageBody = (value: unknown): value is ChatMessageBody => {
  if (!isRecord(value)) return false;
  switch (value.kind) {
    case 'text':
      return isString(value.text);
    case 'sticker':
      return isString(value.sticker);
    case 'gift':
      return isString(value.gift) && isString(value.recipient);
    case 'slip':
      return isStringArray(value.lines);
    case 'deleted':
      return true;
    default:
      return false;
  }
};

const isMessage = (value: unknown): value is ChatMessage =>
  isRecord(value) &&
  isString(value.id) &&
  isString(value.groupId) &&
  isString(value.author) &&
  isString(value.sentAt) &&
  isMessageBody(value.body);

const field = <T>(
  parsed: Record<string, unknown>,
  key: keyof SeedPlayerState,
  guard: Guard<T>,
  fallback: T,
): T => {
  const value = parsed[key];
  return guard(value) ? value : fallback;
};

const parseReactions = (value: unknown): SeedPlayerState['reactions'] =>
  isRecord(value)
    ? Object.fromEntries(
        Object.entries(value).filter((entry): entry is [string, string] => isString(entry[1])),
      )
    : DEFAULT_STATE.reactions;

const parseBrokenStreak = (value: unknown): SeedPlayerState['brokenStreak'] =>
  isRecord(value) && isCount(value.days) && isString(value.brokenOn)
    ? { days: value.days, brokenOn: value.brokenOn }
    : null;

/** Keeps each group's readable messages; one bad entry doesn't cost the rest of the history. */
const parseMessages = (value: unknown): SeedPlayerState['messages'] => {
  if (!isRecord(value)) return DEFAULT_STATE.messages;
  return Object.fromEntries(
    Object.entries(value).map(([groupId, list]) => [
      groupId,
      Array.isArray(list) ? list.filter(isMessage) : [],
    ]),
  );
};

/** Reads stored state, falling back to defaults field by field for anything missing or malformed. */
export const parseSeedState = (raw: string | null): SeedPlayerState => {
  if (!raw) return DEFAULT_STATE;
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return DEFAULT_STATE;
  }
  if (!isRecord(parsed)) return DEFAULT_STATE;
  return {
    joinedGroupIds: field(parsed, 'joinedGroupIds', isStringArray, DEFAULT_STATE.joinedGroupIds),
    createdGroups: field(parsed, 'createdGroups', arrayOf(isGroup), DEFAULT_STATE.createdGroups),
    coinLedger: field(parsed, 'coinLedger', isNumberArray, DEFAULT_STATE.coinLedger),
    myPicks: field(parsed, 'myPicks', recordOf(isPickSet), DEFAULT_STATE.myPicks),
    seasonPicks: parseSeasonPicks(parsed.seasonPicks),
    ballonDorPick: field(parsed, 'ballonDorPick', isNullableString, DEFAULT_STATE.ballonDorPick),
    messages: parseMessages(parsed.messages),
    reactions: parseReactions(parsed.reactions),
    deepStatsFixtureIds: field(
      parsed,
      'deepStatsFixtureIds',
      isStringArray,
      DEFAULT_STATE.deepStatsFixtureIds,
    ),
    ownedItemIds: field(parsed, 'ownedItemIds', isStringArray, DEFAULT_STATE.ownedItemIds),
    statsPacks: field(parsed, 'statsPacks', isCount, DEFAULT_STATE.statsPacks),
    streakShields: field(parsed, 'streakShields', isCount, DEFAULT_STATE.streakShields),
    brokenStreak: parseBrokenStreak(parsed.brokenStreak),
    doubleCheckIns: field(parsed, 'doubleCheckIns', isCount, DEFAULT_STATE.doubleCheckIns),
    isPro: parsed.isPro === true,
    groupProGroupId: field(parsed, 'groupProGroupId', isNullableString, DEFAULT_STATE.groupProGroupId),
    equipped: field(parsed, 'equipped', isEquipped, DEFAULT_STATE.equipped),
    groupPerks: field(parsed, 'groupPerks', recordOf(isStringArray), DEFAULT_STATE.groupPerks),
    streakDays: field(parsed, 'streakDays', isCount, DEFAULT_STATE.streakDays),
    lastCheckInDate: field(parsed, 'lastCheckInDate', isNullableString, DEFAULT_STATE.lastCheckInDate),
    claimedRewardIds: field(parsed, 'claimedRewardIds', isStringArray, DEFAULT_STATE.claimedRewardIds),
    proGrantMonth: field(parsed, 'proGrantMonth', isNullableString, DEFAULT_STATE.proGrantMonth),
    checkIns: field(parsed, 'checkIns', isCount, DEFAULT_STATE.checkIns),
    passClaimIds: field(parsed, 'passClaimIds', isStringArray, DEFAULT_STATE.passClaimIds),
    hasPaid: parsed.hasPaid === true,
    favouriteClub: field(parsed, 'favouriteClub', isNullableString, DEFAULT_STATE.favouriteClub),
    outfit: parsed.outfit ?? null,
    photo: field(parsed, 'photo', isNullableString, DEFAULT_STATE.photo),
    reminders: parsed.reminders !== false,
    whatsapp: field(parsed, 'whatsapp', isNullableString, DEFAULT_STATE.whatsapp),
    whatsappPending: field(parsed, 'whatsappPending', isNullableString, DEFAULT_STATE.whatsappPending),
    pickDates: field(parsed, 'pickDates', recordOf(isString), DEFAULT_STATE.pickDates),
    gamePlays: field(parsed, 'gamePlays', recordOf(isCount), DEFAULT_STATE.gamePlays),
    groupCrests: field(parsed, 'groupCrests', recordOf(isGroupCrest), DEFAULT_STATE.groupCrests),
    groupScoring: field(parsed, 'groupScoring', recordOf(recordOf(isRulePoints)), DEFAULT_STATE.groupScoring),
    social: parseSocialState(parsed.social),
  };
};
