import { SocialError, type PeopleSource } from '../people';

const refuse = async (): Promise<never> => {
  throw new SocialError('unavailable');
};

/**
 * Profiles and direct messages have no tables on the server yet, so there's nothing to read
 * and nothing can be written. Screens check isAvailable and say so.
 */
export const unavailablePeople: PeopleSource = {
  isAvailable: false,
  search: async () => [],
  getPlayer: async () => null,
  getMyFans: async () => ({ friends: [], followers: [], following: [] }),
  listThreads: async () => [],
  getThread: async () => null,
  setFollowing: refuse,
  setBlocked: refuse,
  report: refuse,
  send: refuse,
  answerRequest: refuse,
  sendCoins: refuse,
  requestCoins: refuse,
  sendPresent: refuse,
  inviteToGroup: refuse,
  challenge: refuse,
  answer: refuse,
  subscribe: () => () => undefined,
};
