import type { DirectBody, DirectMessage } from '@hunch/types';

/** Who you follow, who follows you and your conversations. Players are usernames. */
export type SocialState = {
  readonly following: readonly string[];
  readonly followers: readonly string[];
  readonly blocked: readonly string[];
  /** Message requests you accepted. */
  readonly accepted: readonly string[];
  readonly threads: Readonly<Record<string, readonly DirectMessage[]>>;
  readonly reports: readonly { readonly username: string; readonly reason: string; readonly at: string }[];
  /** Present ids you've bought for each player, oldest first. */
  readonly presents: Readonly<Record<string, readonly string[]>>;
  readonly proUntil: Readonly<Record<string, string>>;
  /** Players who joined a group on your invite, by group id. */
  readonly addedMembers: Readonly<Record<string, readonly string[]>>;
  /** Today's totals, for the daily limits. */
  readonly daily: {
    readonly date: string;
    readonly coinsSent: number;
    readonly coinRequests: number;
    readonly follows: number;
  };
};

/**
 * The people side a new player starts with: a few friends, someone waiting for a follow
 * back, a coin request and a message request.
 */
export const startingSocialState = (date: string): SocialState => ({
  following: ['tobi', 'chidi', 'femi', 'ada'],
  followers: ['tobi', 'chidi', 'femi', 'dayo'],
  blocked: [],
  accepted: [],
  threads: {
    tobi: [
      {
        id: 'seed-dm-1',
        fromYou: false,
        sentAt: `${date}T08:10:00+01:00`,
        body: { kind: 'text', text: 'You don pick tonight’s games?' },
      },
    ],
    chidi: [
      {
        id: 'seed-dm-2',
        fromYou: false,
        sentAt: `${date}T08:40:00+01:00`,
        body: { kind: 'coin_request', amount: 50, status: 'pending' },
      },
    ],
    uche: [
      {
        id: 'seed-dm-3',
        fromYou: false,
        sentAt: `${date}T09:05:00+01:00`,
        body: { kind: 'text', text: 'Saw your name on the table. Fancy joining Church Ballers?' },
      },
    ],
  },
  reports: [],
  presents: {},
  proUntil: {},
  addedMembers: {},
  daily: { date, coinsSent: 0, coinRequests: 0, follows: 0 },
});

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);
const isString = (value: unknown): value is string => typeof value === 'string';
const strings = (value: unknown): string[] => (Array.isArray(value) ? value.filter(isString) : []);
const count = (value: unknown): number => (typeof value === 'number' && value >= 0 ? value : 0);

const isInviteStatus = (value: unknown): boolean =>
  value === 'pending' || value === 'accepted' || value === 'declined';

const isBody = (value: unknown): value is DirectBody => {
  if (!isRecord(value)) return false;
  switch (value.kind) {
    case 'text':
      return isString(value.text);
    case 'sticker':
      return isString(value.sticker);
    case 'coins':
      return typeof value.amount === 'number';
    case 'coin_request':
      return (
        typeof value.amount === 'number' &&
        (value.status === 'pending' || value.status === 'paid' || value.status === 'declined')
      );
    case 'present':
      return isString(value.present);
    case 'group_invite':
      return (
        isString(value.groupId) &&
        isString(value.groupName) &&
        isString(value.inviteCode) &&
        isInviteStatus(value.status)
      );
    case 'head_to_head':
      return isString(value.weekStart) && isInviteStatus(value.status);
    default:
      return false;
  }
};

const isMessage = (value: unknown): value is DirectMessage =>
  isRecord(value) &&
  isString(value.id) &&
  typeof value.fromYou === 'boolean' &&
  isString(value.sentAt) &&
  isBody(value.body);

const isReport = (value: unknown): value is SocialState['reports'][number] =>
  isRecord(value) && isString(value.username) && isString(value.reason) && isString(value.at);

const mapValues = <T>(value: unknown, parse: (entry: unknown) => T): Record<string, T> =>
  isRecord(value) ? Object.fromEntries(Object.entries(value).map(([key, entry]) => [key, parse(entry)])) : {};

/** Reads stored state field by field. Null means this player hasn't changed anything yet. */
export const parseSocialState = (value: unknown): SocialState | null => {
  if (!isRecord(value)) return null;
  const daily = isRecord(value.daily) ? value.daily : {};
  return {
    following: strings(value.following),
    followers: strings(value.followers),
    blocked: strings(value.blocked),
    accepted: strings(value.accepted),
    threads: mapValues(value.threads, (list) => (Array.isArray(list) ? list.filter(isMessage) : [])),
    reports: Array.isArray(value.reports) ? value.reports.filter(isReport) : [],
    presents: mapValues(value.presents, strings),
    proUntil: Object.fromEntries(
      Object.entries(isRecord(value.proUntil) ? value.proUntil : {}).filter(
        (entry): entry is [string, string] => isString(entry[1]),
      ),
    ),
    addedMembers: mapValues(value.addedMembers, strings),
    daily: {
      date: isString(daily.date) ? daily.date : '',
      coinsSent: count(daily.coinsSent),
      coinRequests: count(daily.coinRequests),
      follows: count(daily.follows),
    },
  };
};
