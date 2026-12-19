import type { PlayerPicks } from '@hunch/markets';
import type {
  CalledIt,
  CalledItStreak,
  DivisionTier,
  DivisionZone,
  GameBoard,
  GameId,
  MissionRow,
  Outfit,
  PassReward,
  PassTrack,
  RewardRow,
  GroupCrest,
  TableRow,
  ScoringRules,
  SeasonPassView,
  HeadToHeadRecord,
  BrokenStreak,
} from '@hunch/scoring';
import type {
  ChatMessage,
  ChatMessageBody,
  DeepStats,
  Entitlements,
  Fixture,
  FixtureStats,
  Group,
  GroupInvite,
  MatchEvent,
  MatchGoal,
  Outcome,
  PickSet,
  SeasonLeague,
  GroupSeasonCall,
  GroupBallonDorCall,
  SeasonPicks,
} from '@hunch/types';
import type { PeopleSource } from './people';
import type { SeasonPicksProblem } from './seed/season';

export type SavePicksResult =
  | { readonly status: 'saved'; readonly fixtureId: string }
  | { readonly status: 'locked'; readonly fixtureId: string }
  | { readonly status: 'contradicts'; readonly fixtureId: string }
  | { readonly status: 'too_many'; readonly fixtureId: string }
  /** The week's slip would go over its pick limit. */
  | { readonly status: 'week_full'; readonly fixtureId: string }
  /** The week's slip would cover too few different matches. */
  | { readonly status: 'too_few_matches'; readonly fixtureId: string }
  | { readonly status: 'unknown_fixture'; readonly fixtureId: string };

/** A slip: the picks to save, per fixture. An empty pick set clears that fixture. */
export type Slip = Readonly<Record<string, PickSet>>;

export class InsufficientCoinsError extends Error {
  override readonly name = 'InsufficientCoinsError';
}

/** Raised when the player sends something they don't own, such as a sticker from a pack they haven't bought. */
export class NotOwnedError extends Error {
  override readonly name = 'NotOwnedError';
}

export type SaveSeasonPicksResult =
  | { readonly status: 'saved' }
  | { readonly status: 'closed' }
  | { readonly status: 'invalid'; readonly problem: SeasonPicksProblem };

export type CreateGroupResult =
  | { readonly status: 'created'; readonly group: Group }
  | { readonly status: 'limit_reached'; readonly limit: number }
  | { readonly status: 'invalid_name' };

export type JoinGroupResult =
  | { readonly status: 'joined'; readonly group: Group }
  | { readonly status: 'already_member'; readonly group: Group }
  | { readonly status: 'not_found' };

/** What a player can post themselves. Gifts go through sendGift because they cost coins. */
export type OwnMessageBody = Exclude<ChatMessageBody, { readonly kind: 'gift' | 'deleted' }>;

export const MAX_GROUP_NAME_LENGTH = 32;
/** The reactions a message can be given. The database allows the same six. */
export const CHAT_REACTIONS = ['👍', '❤️', '😂', '😮', '😢', '🔥'] as const;

export const MAX_MESSAGE_LENGTH = 280;
export const MAX_INVITE_CODE_LENGTH = 10;
/** A shared slip: one line per match, each a short summary. */
export const MAX_SLIP_LINES = 20;
export const MAX_SLIP_LINE_LENGTH = 200;

/**
 * Everything the apps read and write goes through this contract. The seed
 * implementation serves the prototype's sample data; the Supabase one reads the
 * synced tables. Switching between them is the NEXT_PUBLIC_HUNCH_DATA_SOURCE
 * setting. Later stages add chat, settlement history and the shop.
 */
export type HunchDataSource = {
  /** Profiles, following and direct messages. */
  readonly people: PeopleSource;
  readonly listFixtures: () => Promise<readonly Fixture[]>;
  /** Every match of the week in every competition, including ones not offered for picks. For the Live page. */
  readonly listAllFixtures: () => Promise<readonly Fixture[]>;
  readonly getFixture: (fixtureId: string) => Promise<Fixture | null>;
  /** Full-time record, once a fixture has finished. */
  readonly getOutcome: (fixtureId: string) => Promise<Outcome | null>;
  /** Who scored and when, for a match that is live or finished. Null when the feed can't say. */
  readonly getMatchGoals: (fixtureId: string) => Promise<readonly MatchGoal[] | null>;
  /** Goals, cards and substitutions in order. Null when the feed can't say. */
  readonly getMatchEvents: (fixtureId: string) => Promise<readonly MatchEvent[] | null>;
  /** The time the server uses for the kick-off lock. */
  readonly now: () => Date;
  /** The groups the signed-in player belongs to, Global first. */
  readonly listGroups: () => Promise<readonly Group[]>;
  /** The coin balance: the sum of the player's coin ledger. Read only. */
  readonly getCoinBalance: () => Promise<number>;
  /** Every member's saved picks on a fixture in a group. The player appears as "You". */
  readonly listGroupPicks: (groupId: string, fixtureId: string) => Promise<readonly PlayerPicks[]>;
  /** The player's saved picks, per fixture. */
  readonly getMyPicks: () => Promise<Readonly<Record<string, PickSet>>>;
  /** Saves a slip. Each fixture is checked for kick-off and contradictions on its own. */
  readonly savePicks: (slip: Slip) => Promise<readonly SavePicksResult[]>;
  readonly getFixtureStats: (fixtureId: string) => Promise<FixtureStats | null>;
  /** Null unless the player has Pro or unlocked this fixture. */
  readonly getDeepStats: (fixtureId: string, groupId: string) => Promise<DeepStats | null>;
  readonly getEntitlements: () => Promise<Entitlements>;
  /** Unlocks deep stats on one fixture: uses a stats pack if the player has one, otherwise spends coins. */
  readonly unlockDeepStats: (fixtureId: string) => Promise<void>;

  readonly listSeasonLeagues: () => Promise<readonly SeasonLeague[]>;
  /** The player's season picks, per league. */
  readonly getSeasonPicks: () => Promise<Readonly<Record<string, SeasonPicks>>>;
  readonly saveSeasonPicks: (league: string, picks: SeasonPicks) => Promise<SaveSeasonPicksResult>;
  /** The group's predictions for each league that has closed. Empty while they can still change. */
  readonly getGroupSeasonCalls: (groupId: string) => Promise<readonly GroupSeasonCall[]>;
  /** The player's Ballon d'Or pick. */
  readonly getBallonDorPick: () => Promise<string | null>;
  /** Null takes the pick back. */
  readonly saveBallonDorPick: (player: string | null) => Promise<SaveSeasonPicksResult>;
  /** Null until predictions close, or if nobody in the group picked. */
  readonly getGroupBallonDorCall: (groupId: string) => Promise<GroupBallonDorCall | null>;

  readonly createGroup: (input: {
    readonly name: string;
    readonly hideUntilPick: boolean;
  }) => Promise<CreateGroupResult>;
  readonly joinGroup: (inviteCode: string) => Promise<JoinGroupResult>;
  /** Looks up a group from an invite link, whether or not the player is in it. */
  readonly findGroupByCode: (inviteCode: string) => Promise<GroupInvite | null>;

  /** A private group's chat, oldest first. */
  readonly listMessages: (groupId: string) => Promise<readonly ChatMessage[]>;
  readonly sendMessage: (groupId: string, body: OwnMessageBody, replyTo?: string) => Promise<ChatMessage>;
  /** Changes the words of your own text message. */
  readonly editMessage: (groupId: string, messageId: string, text: string) => Promise<ChatMessage>;
  /** Takes back your own text, sticker or slip. Gifts were paid for, so they stay. */
  readonly deleteMessage: (groupId: string, messageId: string) => Promise<ChatMessage>;
  /** Sets your reaction to a message, or clears it with null. */
  readonly reactToMessage: (groupId: string, messageId: string, emoji: string | null) => Promise<ChatMessage>;
  /** Sends a gift to a member. Costs coins; the friend doesn't receive them. */
  readonly sendGift: (groupId: string, recipient: string, giftId: string) => Promise<ChatMessage>;
  /** Calls back with every new message in a group, including the player's own. Returns an unsubscribe function. */
  readonly subscribeToMessages: (groupId: string, onMessage: (message: ChatMessage) => void) => () => void;

  /** Ways to earn coins and where each stands. The server works out every amount. */
  readonly getRewards: () => Promise<Rewards>;
  /** This week's division, called-it streak and called-it picks. */
  readonly getProgress: () => Promise<PlayerProgress>;
  /** A group's one-on-ones: this week's, the earlier ones and the table. Global is your division. */
  readonly getHeadToHead: (groupId: string) => Promise<GroupHeadToHead>;
  /** Current runs of right picks for a group's members, longest first. */
  readonly getGroupRuns: (groupId: string) => Promise<readonly PlayerRun[]>;
  /** The season pass: XP, tier and every reward on both tracks. */
  readonly getSeasonPass: () => Promise<SeasonPassView>;
  /** Claims one reached pass reward. The Pro track needs Pro. Returns what was given. */
  readonly claimPassReward: (track: PassTrack, tier: number) => Promise<PassReward>;
  /** Daily and weekly missions and side quests, with progress. Claimed through claimReward. */
  readonly getMissions: () => Promise<readonly MissionRow[]>;
  /**
   * Notes that a mini game was played today, keeping the day's best score. Returns the
   * coins this go earned: paid once per game per day, when the score reaches its target.
   */
  readonly recordGamePlay: (game: GameId, score: number) => Promise<number>;
  /** A group's leaderboard and recent scores for one mini game, this week or all time. */
  readonly getGameBoard: (groupId: string, game: GameId, range: GameRange) => Promise<GameBoard>;
  /** Pays a reward that is available. Returns the coins paid, including any surprise bonus. */
  readonly claimReward: (rewardId: string) => Promise<number>;
  /** The streak that broke recently and can still be won back for STREAK_REPAIR_PRICE coins, or null. */
  readonly getRepairableStreak: () => Promise<BrokenStreak | null>;
  /** Pays to win back the broken streak. Raises InsufficientCoinsError when short. Returns the restored streak. */
  readonly repairStreak: () => Promise<number>;
  /** Spends GAME_HINT_PRICE coins on one hint in a mini game. Raises InsufficientCoinsError when short. */
  readonly buyGameHint: (game: GameId) => Promise<void>;
  /** Buys a shop item with coins. Group perks need the private group they're for. */
  readonly buyItem: (itemId: string, groupId: string | null) => Promise<void>;
  /** Wears an owned look, or takes it off if it's already worn. */
  readonly toggleLook: (itemId: string) => Promise<void>;
  /** Completes a purchase straight away. Demo mode only: real payments are confirmed by the Paystack webhook. */
  readonly applyDemoPurchase: (purchase: DemoPurchase) => Promise<void>;

  /** The player's character and the club they support. */
  readonly getProfile: () => Promise<PlayerProfile>;
  /** Saves what the character wears. Raises NotOwnedError if a paid piece hasn't been bought. */
  readonly saveOutfit: (outfit: Outfit) => Promise<void>;
  /** Sets the player's photo from a cropped JPEG data URL, or removes it with null. */
  readonly setProfilePhoto: (photo: string | null) => Promise<void>;
  /**
   * The pictures chosen by people you share a private group with, by player name. The database
   * shows nobody else's, so strangers in Global don't see each other's uploads.
   */
  readonly getMemberPictures: () => Promise<Readonly<Record<string, string>>>;
  /**
   * The characters chosen by people you share a private group with, by player name. Anyone who
   * hasn't saved one, or whom the database won't show you, is missing and gets a made-up look.
   */
  readonly getMemberOutfits: () => Promise<Readonly<Record<string, Outfit>>>;
  /** Sets the club the player supports: one of CLUBS. */
  readonly setFavouriteClub: (club: string) => Promise<void>;
  /** Buys a paid piece of clothing with coins. It isn't worn until the outfit is saved. */
  readonly buyWear: (pieceId: string) => Promise<void>;
  /** A group's points and right picks over the last seven days of finished matches, best first. */
  readonly getWeekRecap: (groupId: string) => Promise<readonly RecapRow[]>;
  /** Whether the player gets an email before picks lock on matches they haven't called. */
  readonly getReminders: () => Promise<boolean>;
  readonly setReminders: (on: boolean) => Promise<void>;
  /** Lets reminders reach this phone as notifications. */
  readonly savePushSubscription: (keys: PushSubscriptionKeys) => Promise<void>;
  readonly removePushSubscription: (endpoint: string) => Promise<void>;
  /** The player's verified WhatsApp number in +234… form, or null. */
  readonly getWhatsApp: () => Promise<string | null>;
  /** Sends a code to a number. Nothing is sent there until the code is confirmed. */
  readonly startWhatsAppVerification: (phone: string) => Promise<CodeSendResult>;
  readonly confirmWhatsApp: (code: string) => Promise<CodeCheckResult>;
  readonly removeWhatsApp: () => Promise<void>;
  /** Every settled call the player has made, newest first where the store knows. Void calls are left out. */
  readonly getMyCalls: () => Promise<readonly SettledCall[]>;
  /** A private group's own points, and whether this player may change them. */
  readonly getGroupScoring: (groupId: string) => Promise<GroupScoring>;
  readonly setGroupScoring: (groupId: string, rules: ScoringRules) => Promise<void>;
  /** A private group's crest (the Custom group crest perk). */
  readonly getGroupCrest: (groupId: string) => Promise<GroupCrestState>;
  /** Null removes the crest. */
  readonly setGroupCrest: (groupId: string, crest: GroupCrest | null) => Promise<void>;
  /** The group's table over the whole season (the Season league perk). */
  readonly getSeasonTable: (groupId: string) => Promise<SeasonTable>;
  /** Points each player's season predictions have earned, by name. Empty until results are in. */
  readonly getGroupSeasonPoints: (groupId: string) => Promise<Readonly<Record<string, number>>>;
  /** Records something only the browser knows. Failures are ignored: measuring never gets in the way. */
  readonly trackEvent: (name: GrowthEvent) => Promise<void>;
};

export type GameRange = 'week' | 'all';

/** `demoCode` is only set by the demo, which has no way to send a message. */
export type CodeSendResult =
  | { readonly status: 'sent'; readonly demoCode?: string }
  | { readonly status: 'too_soon' | 'too_many' | 'unavailable' | 'failed' };

export type CodeCheckResult = 'verified' | 'wrong' | 'expired';

export type GroupCrestState = {
  readonly crest: GroupCrest | null;
  readonly isUnlocked: boolean;
  readonly canEdit: boolean;
};

export type SeasonTable = { readonly isUnlocked: boolean; readonly rows: readonly TableRow[] };

export type GroupScoring = {
  /** Empty means standard points. */
  readonly rules: ScoringRules;
  /** The group has the Custom scoring perk, or Group Pro. */
  readonly isUnlocked: boolean;
  readonly canEdit: boolean;
};

export type SettledCall = { readonly marketKey: string; readonly isRight: boolean };

export type RecapRow = {
  readonly playerName: string;
  readonly right: number;
  readonly points: number;
};

export type GrowthEvent = 'invite_shared' | 'result_shared' | 'more_markets_opened';

/** Who the player is beyond their username: their character and their club. */
export type PlayerProfile = {
  readonly favouriteClub: string | null;
  readonly outfit: Outfit;
  /** The player's own photo as a cropped square JPEG data URL, or null to show the character. */
  readonly photo: string | null;
};

/**
 * Where fixtures, results and match stats come from when they're real: the
 * football data API, through the web app's server routes. Picks, groups and
 * coins keep coming from the data source itself.
 */
export type FixtureFeed = {
  readonly listFixtures: () => Promise<readonly Fixture[]>;
  /** Every match of the week in every competition, not only the chosen ones. */
  readonly listAllFixtures: () => Promise<readonly Fixture[]>;
  readonly getFixture: (fixtureId: string) => Promise<Fixture | null>;
  readonly getOutcome: (fixtureId: string) => Promise<Outcome | null>;
  /** Who scored and when, for a match that is live or finished. Null when the feed can't say. */
  readonly getMatchGoals: (fixtureId: string) => Promise<readonly MatchGoal[] | null>;
  /** Goals, cards and substitutions in order. Null when the feed can't say. */
  readonly getMatchEvents: (fixtureId: string) => Promise<readonly MatchEvent[] | null>;
  readonly getFixtureStats: (fixtureId: string) => Promise<FixtureStats | null>;
};

export const YOU = 'You';

/** A purchase the demo completes on the spot. With payments on, Paystack's webhook does this on the server. */
export type DemoPurchase =
  | { readonly kind: 'coin_pack'; readonly packId: string }
  | { readonly kind: 'pro' }
  | { readonly kind: 'group_pro'; readonly groupId: string }
  | { readonly kind: 'cancel_pro' }
  | { readonly kind: 'cancel_group_pro' };

export type Rewards = {
  readonly rows: readonly RewardRow[];
  readonly streakDays: number;
  /** Whether today's check-in is already in, so the streak's newest day is lit. */
  readonly checkedInToday: boolean;
};

/** One player's line in a division. Counts only: nobody sees anyone else's picks. */
export type DivisionStanding = {
  readonly playerName: string;
  readonly rank: number;
  readonly points: number;
  readonly right: number;
  readonly calledIt: number;
  /** Points plus the called-it bonus: what the division is ranked on. */
  readonly total: number;
  readonly zone: DivisionZone;
};

/** The player's week: their division, their run of right picks, and the picks they called. */
export type PlayerProgress = {
  readonly division: {
    readonly tier: DivisionTier;
    readonly name: string;
    /** Monday the week started, YYYY-MM-DD. */
    readonly weekStart: string;
    /** When promotion and relegation happen, ISO. */
    readonly endsAt: string;
    readonly rows: readonly DivisionStanding[];
  };
  readonly streak: CalledItStreak;
  readonly calledIt: readonly CalledIt[];
  /** This week's head-to-head: one opponent from the division, decided on weekly totals. */
  readonly headToHead: HeadToHeadMeeting;
  /** Earlier weeks' head-to-heads, newest first. */
  readonly headToHeadHistory: readonly HeadToHeadMeeting[];
};

/** One head-to-head: who you were paired with that week, and both weekly totals. */
export type HeadToHeadMeeting = {
  /** Monday the week started, YYYY-MM-DD. */
  readonly weekStart: string;
  /** Null when the division had an odd number of players and you drew the bye. */
  readonly opponent: string | null;
  readonly yourTotal: number;
  readonly theirTotal: number;
};

export type GroupHeadToHead = {
  readonly thisWeek: HeadToHeadMeeting;
  /** Earlier weeks, newest first. */
  readonly history: readonly HeadToHeadMeeting[];
  readonly table: readonly HeadToHeadRecord[];
};

/** A group member's current run of right picks. Counts only, like the division. */
export type PlayerRun = { readonly playerName: string; readonly run: number };

/** Raised when a shop action isn't allowed: already owned, wrong group, reward not ready. */
export class ShopRuleError extends Error {
  override readonly name = 'ShopRuleError';
}

/** What a browser hands over so a server can send it notifications. */
export type PushSubscriptionKeys = {
  readonly endpoint: string;
  readonly p256dh: string;
  readonly auth: string;
};
