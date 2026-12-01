import { seededRandom } from '@hunch/markets';
import type { Group } from '@hunch/types';

const HANDLE_PREFIXES = [
  'kelz',
  'tobi',
  'ada',
  'chuks',
  'dami',
  'femi',
  'zee',
  'ola',
  'ike',
  'bola',
  'sola',
  'nonso',
  'tayo',
  'uche',
  'kemi',
  'jide',
];
const GLOBAL_PLAYER_COUNT = 60;

/** The Global group's sample players, generated exactly as the prototype did (seed 99). */
const buildGlobalHandles = (): string[] => {
  const random = seededRandom(99);
  return Array.from({ length: GLOBAL_PLAYER_COUNT }, (_, index) => {
    const prefix = HANDLE_PREFIXES[Math.floor(random() * HANDLE_PREFIXES.length)] ?? 'fan';
    const number = 10 + Math.floor(random() * 89);
    return `${prefix}_${number}${index % 3 ? '' : 'fc'}`;
  });
};

export const GLOBAL_GROUP_ID = 'global';

/** Groups the demo player starts in. */
export const SEED_GROUPS: readonly Group[] = [
  {
    id: GLOBAL_GROUP_ID,
    name: 'Global',
    kind: 'global',
    inviteCode: null,
    hideUntilPick: false,
    memberNames: buildGlobalHandles(),
  },
  {
    id: 'bab',
    name: 'Babcock Boys',
    kind: 'private',
    inviteCode: 'BAB-4K2',
    hideUntilPick: true,
    memberNames: ['Tobi', 'Chidi', 'Dayo', 'Emeka', 'Kunle', 'Ifeanyi', 'Seun'],
  },
  {
    id: 'off',
    name: 'Office 5-a-side',
    kind: 'private',
    inviteCode: 'OFF-9QX',
    hideUntilPick: false,
    memberNames: ['Femi', 'Ada', 'Tunde', 'Bolu', 'Nnamdi'],
  },
];

/** Groups that exist but the demo player hasn't joined. Try code CHU-3MD. */
export const SEED_JOINABLE_GROUPS: readonly Group[] = [
  {
    id: 'chu',
    name: 'Church Ballers',
    kind: 'private',
    inviteCode: 'CHU-3MD',
    hideUntilPick: false,
    memberNames: ['Uche', 'Segun', 'Obinna', 'Tayo', 'Kelechi', 'Damola'],
  },
];
