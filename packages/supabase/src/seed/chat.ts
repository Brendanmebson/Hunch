import { hashString, seededRandom } from '@hunch/markets';
import type { ChatMessage, Fixture, Group } from '@hunch/types';

const BANTER = [
  '{h} no go fit {a} today, mark my words',
  'Over 2.5 for {h} v {a} na free money',
  'Who still dey back {a}? Make I see una hands',
  'My slip don ready since morning. Una too slow',
  'If {h} lose this one I dey off football for one week',
  'Correct score 2–1, screenshot am',
  'Na {a} go carry the day, una go see',
  'Abeg who put NG on that game again',
];

export const BANTER_REPLIES = [
  'You don start again',
  'Make we see full time',
  'Na your slip go cast you',
  'That call na madness',
  'I dey with you on this one',
  'Screenshot this, we go remember at FT',
  'No be today you go learn',
  'Omo, I like am',
];

export const GIFT_THANKS = ['Omo thank you!', 'I go use am well', 'You sef try o', 'Ha! I no go forget this'];

const MORNING_TIMES = ['08:12', '08:40', '09:05', '09:31', '10:02', '10:47'];

/** The morning's banter in a private group, generated as the prototype did so it reads the same. */
export const seedGroupBanter = (
  group: Group,
  fixtures: readonly Fixture[],
  matchdayDate: string,
): ChatMessage[] => {
  const upcoming = fixtures.filter((fixture) => fixture.status.kind === 'scheduled');
  if (!group.memberNames.length || !upcoming.length) return [];
  const random = seededRandom(hashString(`chat${group.id}`));
  return MORNING_TIMES.map((time, index) => {
    const fixture = upcoming[Math.floor(random() * upcoming.length)] ?? upcoming[0];
    const line = BANTER[Math.floor(random() * BANTER.length)] ?? '';
    const author = group.memberNames[Math.floor(random() * group.memberNames.length)] ?? '';
    return {
      id: `seed-${group.id}-${index}`,
      groupId: group.id,
      author,
      sentAt: `${matchdayDate}T${time}:00+01:00`,
      body: {
        kind: 'text',
        text: line.replace('{h}', fixture?.home.name ?? '').replace('{a}', fixture?.away.name ?? ''),
      },
    };
  });
};

const CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

/** "Estate Ballers" → "EST-7KQ". Three letters from the name, three random characters without look-alikes. */
export const makeInviteCode = (name: string, seed: number): string => {
  const random = seededRandom(hashString(`${name}${seed}`));
  const prefix = name
    .replace(/[^a-z]/gi, '')
    .toUpperCase()
    .padEnd(3, 'X')
    .slice(0, 3);
  const suffix = Array.from(
    { length: 3 },
    () => CODE_ALPHABET[Math.floor(random() * CODE_ALPHABET.length)] ?? 'X',
  ).join('');
  return `${prefix}-${suffix}`;
};
