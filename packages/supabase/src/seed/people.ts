import {
  hashString,
  marketMapFor,
  optionLabel,
  pickEntries,
  seededRandom,
  type PlayerPicks,
} from '@hunch/markets';
import {
  CLUBS,
  COIN_REQUESTS_PER_DAY,
  DAILY_COIN_SEND_LIMIT,
  DIVISIONS,
  divisionName,
  divisionWeek,
  FOLLOWS_PER_DAY,
  MAX_COIN_REQUEST,
  messageProblem,
  MIN_COIN_SEND,
  presentById,
  PRO_PRESENTS,
  STARTING_COINS,
  stickersFrom,
} from '@hunch/scoring';
import type {
  ChatStanding,
  DirectBody,
  DirectMessage,
  DirectThread,
  FanBase,
  Fixture,
  Group,
  LastPrediction,
  PlayerRow,
} from '@hunch/types';
import {
  InsufficientCoinsError,
  MAX_MESSAGE_LENGTH,
  NotOwnedError,
  YOU,
  type PlayerProgress,
} from '../data-source';
import { SocialError, type PeopleSource } from '../people';
import { BANTER_REPLIES } from './chat';
import { SEED_DIRECTORY, usernameOf, type SeedPlayer } from './directory';
import { lagosDate, SEED_TIME_ZONE } from './fixtures';
import { startingSocialState, type SocialState } from './people-state';
import type { SeedPlayerState } from './state';

type PeopleDeps = {
  readonly readState: () => SeedPlayerState;
  readonly writeState: (change: (state: SeedPlayerState) => SeedPlayerState) => void;
  readonly now: () => Date;
  /** The clock kick-offs are judged against. */
  readonly lockClock: () => Date;
  readonly loadFixtures: () => Promise<readonly Fixture[]>;
  readonly memberGroups: () => readonly Group[];
  readonly everyGroup: () => readonly Group[];
  readonly membersOn: (group: Group, fixture: Fixture) => readonly PlayerPicks[];
  readonly getProgress: () => Promise<PlayerProgress>;
  /** Null turns demo players' replies off (tests). */
  readonly replyDelayMs: number | null;
};

const DAY_MS = 24 * 60 * 60 * 1000;
const WEEK_DAYS = 7;
const MIN_SEARCH = 2;
const SEARCH_RESULTS = 20;
const MAX_REPORT_LENGTH = 200;
const MAX_STORED_DIRECT = 100;
/** How likely one sample player follows another: far likelier inside a group. */
const FOLLOW_SHARE_IN_GROUP = 0.6;
const FOLLOW_SHARE = 0.08;
const BEST_SAMPLE_POINTS = 14;
const DIVISION_PLACES = 20;

const without = (list: readonly string[], username: string) => list.filter((entry) => entry !== username);
const including = (list: readonly string[], username: string) =>
  list.includes(username) ? list : [...list, username];

const random = (seed: string) => seededRandom(hashString(seed))();

/** Who sample players follow among themselves. The same on every visit, so both lists agree. */
const sampleFollows = (from: SeedPlayer, to: SeedPlayer, groups: readonly Group[]): boolean => {
  if (from.username === to.username) return false;
  const together = groups.some(
    (group) =>
      group.kind === 'private' &&
      group.memberNames.includes(from.name) &&
      group.memberNames.includes(to.name),
  );
  return random(`follow|${from.username}|${to.username}`) < (together ? FOLLOW_SHARE_IN_GROUP : FOLLOW_SHARE);
};

/** The demo's people: profiles, following and direct messages, kept in this browser. */
export const createSeedPeople = ({
  readState,
  writeState,
  now,
  lockClock,
  loadFixtures,
  memberGroups,
  everyGroup,
  membersOn,
  getProgress,
  replyDelayMs,
}: PeopleDeps): PeopleSource => {
  const listeners = new Set<() => void>();
  let counter = 0;

  const social = (): SocialState => {
    const today = lagosDate(now());
    const state = readState().social ?? startingSocialState(today);
    return state.daily.date === today
      ? state
      : { ...state, daily: { date: today, coinsSent: 0, coinRequests: 0, follows: 0 } };
  };

  /** Writes a change to the people side, and any coin movement, in one go. */
  const change = (next: (state: SocialState) => SocialState, coins = 0) => {
    const updated = next(social());
    writeState((state) => {
      const balance = state.coinLedger.reduce((sum, delta) => sum + delta, STARTING_COINS);
      if (balance + coins < 0) throw new InsufficientCoinsError(`Needs ${-coins} coins`);
      return {
        ...state,
        social: updated,
        coinLedger: coins ? [...state.coinLedger, coins] : state.coinLedger,
      };
    });
    for (const listener of listeners) listener();
  };

  const later = (work: () => void) => {
    if (replyDelayMs !== null) setTimeout(work, replyDelayMs);
  };

  const find = (username: string): SeedPlayer => {
    const player = SEED_DIRECTORY.get(username.toLowerCase());
    if (!player) throw new SocialError('unknown_player');
    return player;
  };

  /** The same, refusing someone you've blocked. */
  const reachable = (username: string): SeedPlayer => {
    const player = find(username);
    if (social().blocked.includes(player.username)) throw new SocialError('blocked');
    return player;
  };

  const isFriend = (username: string) => {
    const { following, followers } = social();
    return following.includes(username) && followers.includes(username);
  };

  const friendOnly = (username: string): SeedPlayer => {
    const player = reachable(username);
    if (!isFriend(player.username)) throw new SocialError('friends_only');
    return player;
  };

  const threadOf = (username: string): readonly DirectMessage[] => social().threads[username] ?? [];

  const standingWith = (username: string): ChatStanding => {
    const { blocked, accepted } = social();
    if (blocked.includes(username)) return 'blocked';
    if (isFriend(username)) return 'friends';
    if (accepted.includes(username)) return 'open';
    const messages = threadOf(username);
    const yours = messages.some((message) => message.fromYou);
    const theirs = messages.some((message) => !message.fromYou);
    if (yours && theirs) return 'open';
    if (yours) return 'request_sent';
    return theirs ? 'request_received' : 'can_request';
  };

  const push = (username: string, fromYou: boolean, body: DirectBody, coins = 0) => {
    counter += 1;
    const message: DirectMessage = {
      id: `dm-${now().getTime()}-${counter}`,
      fromYou,
      sentAt: now().toISOString(),
      body,
    };
    change(
      (state) => ({
        ...state,
        threads: {
          ...state.threads,
          [username]: [...(state.threads[username] ?? []), message].slice(-MAX_STORED_DIRECT),
        },
      }),
      coins,
    );
  };

  const rewrite = (
    username: string,
    messageId: string,
    body: DirectBody,
    also: (state: SocialState) => SocialState = (state) => state,
    coins = 0,
  ) =>
    change(
      (state) =>
        also({
          ...state,
          threads: {
            ...state.threads,
            [username]: (state.threads[username] ?? []).map((message) =>
              message.id === messageId ? { ...message, body } : message,
            ),
          },
        }),
      coins,
    );

  /** A sample player's place this week: their line in your division, or one made from their name. */
  const standingOf = (player: SeedPlayer, progress: PlayerProgress) => {
    const row = progress.division.rows.find((entry) => entry.playerName === player.name);
    if (row) return { division: progress.division.name, rank: row.rank, points: row.total };
    const tier = DIVISIONS[hashString(`tier|${player.username}`) % DIVISIONS.length]?.tier ?? 1;
    return {
      division: divisionName(tier),
      rank: 1 + Math.floor(random(`rank|${player.username}`) * DIVISION_PLACES),
      points: Math.floor(random(`points|${player.username}`) * BEST_SAMPLE_POINTS),
    };
  };

  const rowOf = (player: SeedPlayer, progress: PlayerProgress): PlayerRow => {
    const { following, followers } = social();
    const { division, rank } = standingOf(player, progress);
    return {
      username: player.username,
      name: player.name,
      division,
      rank,
      isFollowing: following.includes(player.username),
      followsYou: followers.includes(player.username),
    };
  };

  const rowsFor = (usernames: readonly string[], progress: PlayerProgress): PlayerRow[] => {
    const { blocked } = social();
    return usernames
      .filter((username) => !blocked.includes(username))
      .flatMap((username) => {
        const player = SEED_DIRECTORY.get(username);
        return player ? [rowOf(player, progress)] : [];
      })
      .toSorted((a, b) => a.username.localeCompare(b.username));
  };

  const fansOf = (followers: readonly string[], following: readonly string[], progress: PlayerProgress) => ({
    friends: rowsFor(
      followers.filter((username) => following.includes(username)),
      progress,
    ),
    followers: rowsFor(followers, progress),
    following: rowsFor(following, progress),
  });

  /** Adds your own line to someone else's lists, so their counts include you. */
  const withYou = (fans: FanBase, username: string, progress: PlayerProgress): FanBase => {
    const { following, followers } = social();
    const you: PlayerRow = {
      username: YOU.toLowerCase(),
      name: YOU,
      division: progress.division.name,
      rank: progress.division.rows.find((row) => row.playerName === YOU)?.rank ?? 1,
      isFollowing: false,
      followsYou: false,
    };
    const youFollow = following.includes(username);
    const followsYou = followers.includes(username);
    return {
      friends: fans.friends,
      followers: youFollow ? [you, ...fans.followers] : fans.followers,
      following: followsYou ? [you, ...fans.following] : fans.following,
    };
  };

  const lastPredictionOf = async (player: SeedPlayer): Promise<LastPrediction | null> => {
    const group = everyGroup().find((candidate) => candidate.memberNames.includes(player.name));
    if (!group) return null;
    const started = (await loadFixtures())
      .filter(
        (fixture) =>
          fixture.status.kind !== 'scheduled' || Date.parse(fixture.kickoffAt) <= lockClock().getTime(),
      )
      .toSorted((a, b) => b.kickoffAt.localeCompare(a.kickoffAt));
    for (const fixture of started) {
      const picks = membersOn(group, fixture).find((entry) => entry.playerName === player.name)?.picks;
      const markets = marketMapFor(fixture);
      const lines = pickEntries(picks ?? {}).flatMap(([marketKey, optionKey]) => {
        const market = markets.get(marketKey);
        return market ? [`${market.name}: ${optionLabel(market, optionKey)}`] : [];
      });
      if (lines.length) return { match: `${fixture.home.name} v ${fixture.away.name}`, lines };
    }
    return null;
  };

  const weekStartAfter = (weekStart: string, days: number) =>
    new Date(Date.parse(`${weekStart}T00:00:00Z`) + days * DAY_MS).toISOString().slice(0, 10);

  const threadFor = (player: SeedPlayer, progress: PlayerProgress): DirectThread => ({
    player: rowOf(player, progress),
    standing: standingWith(player.username),
    messages: threadOf(player.username).map((message) => {
      const { body } = message;
      if (body.kind !== 'head_to_head') return message;
      const isOn = body.status === 'accepted' && body.weekStart === progress.division.weekStart;
      const yours = progress.division.rows.find((row) => row.playerName === YOU)?.total ?? 0;
      const score = isOn ? { yours, theirs: standingOf(player, progress).points } : null;
      return { ...message, body: { ...body, score } };
    }),
  });

  /** A friend says yes to an invite or pays a request, a moment later. */
  const acceptLater = (username: string, body: DirectBody) =>
    later(() => {
      const sent = threadOf(username).findLast(
        (message) => message.fromYou && message.body.kind === body.kind,
      );
      if (!sent || social().blocked.includes(username)) return;
      if (sent.body.kind === 'coin_request' && sent.body.status === 'pending')
        rewrite(username, sent.id, { ...sent.body, status: 'paid' }, undefined, sent.body.amount);
      if (sent.body.kind === 'head_to_head' && sent.body.status === 'pending')
        rewrite(username, sent.id, { ...sent.body, status: 'accepted' });
      if (sent.body.kind === 'group_invite' && sent.body.status === 'pending') {
        const { groupId } = sent.body;
        const name = find(username).name;
        rewrite(username, sent.id, { ...sent.body, status: 'accepted' }, (state) => ({
          ...state,
          addedMembers: {
            ...state.addedMembers,
            [groupId]: including(state.addedMembers[groupId] ?? [], name),
          },
        }));
      }
    });

  return {
    isAvailable: true,

    search: async (query) => {
      const words = query.trim().replace(/^@/, '').toLowerCase();
      if (words.length < MIN_SEARCH) return [];
      const progress = await getProgress();
      const matches = [...SEED_DIRECTORY.keys()]
        .filter((username) => username.includes(words))
        .toSorted((a, b) => Number(!a.startsWith(words)) - Number(!b.startsWith(words)) || a.localeCompare(b))
        .slice(0, SEARCH_RESULTS);
      const order = new Map(matches.map((username, index) => [username, index]));
      return rowsFor(matches, progress).toSorted(
        (a, b) => (order.get(a.username) ?? 0) - (order.get(b.username) ?? 0),
      );
    },

    getPlayer: async (username) => {
      const player = SEED_DIRECTORY.get(username.toLowerCase());
      if (!player) return null;
      const progress = await getProgress();
      const state = social();
      const groups = everyGroup();
      const others = [...SEED_DIRECTORY.values()];
      const followers = others.filter((other) => sampleFollows(other, player, groups)).map((p) => p.username);
      const following = others.filter((other) => sampleFollows(player, other, groups)).map((p) => p.username);
      const proUntil = state.proUntil[player.username];
      return {
        ...rowOf(player, progress),
        points: standingOf(player, progress).points,
        favouriteClub: CLUBS[hashString(`club|${player.username}`) % CLUBS.length]?.name ?? null,
        fans: withYou(fansOf(followers, following, progress), player.username, progress),
        lastPrediction: await lastPredictionOf(player),
        isBlocked: state.blocked.includes(player.username),
        proUntil: proUntil && Date.parse(proUntil) > now().getTime() ? proUntil : null,
        yourPresents: (state.presents[player.username] ?? [])
          .flatMap((id) => presentById(id)?.name ?? [])
          .toReversed(),
      };
    },

    getMyFans: async () => {
      const { followers, following } = social();
      return fansOf(followers, following, await getProgress());
    },

    setFollowing: async (username, following) => {
      const player = reachable(username);
      const state = social();
      if (following === state.following.includes(player.username)) return;
      if (following && state.daily.follows >= FOLLOWS_PER_DAY) throw new SocialError('follow_limit');
      change((current) => ({
        ...current,
        following: following
          ? including(current.following, player.username)
          : without(current.following, player.username),
        daily: { ...current.daily, follows: current.daily.follows + (following ? 1 : 0) },
      }));
      const sharesGroup = memberGroups().some(
        (group) => group.kind === 'private' && group.memberNames.includes(player.name),
      );
      if (following && sharesGroup)
        later(() => {
          const latest = social();
          if (latest.following.includes(player.username) && !latest.blocked.includes(player.username))
            change((current) => ({ ...current, followers: including(current.followers, player.username) }));
        });
    },

    setBlocked: async (username, blocked) => {
      const player = find(username);
      change((state) =>
        blocked
          ? {
              ...state,
              blocked: including(state.blocked, player.username),
              following: without(state.following, player.username),
              followers: without(state.followers, player.username),
              accepted: without(state.accepted, player.username),
            }
          : { ...state, blocked: without(state.blocked, player.username) },
      );
    },

    report: async (username, reason) => {
      const player = find(username);
      const trimmed = reason.trim();
      if (!trimmed || trimmed.length > MAX_REPORT_LENGTH) throw new SocialError('bad_message');
      change((state) => ({
        ...state,
        reports: [...state.reports, { username: player.username, reason: trimmed, at: now().toISOString() }],
      }));
    },

    listThreads: async () => {
      const progress = await getProgress();
      const { threads, blocked } = social();
      return Object.entries(threads)
        .filter(([username, messages]) => messages.length && !blocked.includes(username))
        .flatMap(([username]) => {
          const player = SEED_DIRECTORY.get(username);
          return player ? [threadFor(player, progress)] : [];
        })
        .toSorted((a, b) => (b.messages.at(-1)?.sentAt ?? '').localeCompare(a.messages.at(-1)?.sentAt ?? ''));
    },

    getThread: async (username) => {
      const player = SEED_DIRECTORY.get(username.toLowerCase());
      return player ? threadFor(player, await getProgress()) : null;
    },

    send: async (username, body) => {
      const player = reachable(username);
      const standing = standingWith(player.username);
      if (standing === 'request_sent') throw new SocialError('waiting_for_reply');
      if (standing === 'request_received') throw new SocialError('accept_first');
      if (body.kind === 'sticker') {
        if (standing === 'can_request') throw new SocialError('friends_only');
        if (!stickersFrom(readState().ownedItemIds).includes(body.sticker))
          throw new NotOwnedError('That sticker pack isn’t yours yet');
        push(player.username, true, body);
      } else {
        const problem = messageProblem({
          text: body.text,
          maxLength: MAX_MESSAGE_LENGTH,
          recent: threadOf(player.username)
            .filter((message) => message.fromYou)
            .map((message) => ({
              text: message.body.kind === 'text' ? message.body.text : null,
              sentAt: message.sentAt,
            })),
          now: now(),
        });
        if (problem === 'link' || problem === 'too_fast' || problem === 'repeat')
          throw new SocialError(problem);
        if (problem) throw new SocialError('bad_message');
        push(player.username, true, { kind: 'text', text: body.text.trim() });
      }
      // Friends answer. A stranger only does if they already follow you.
      if (isFriend(player.username) || social().followers.includes(player.username))
        later(() => {
          if (social().blocked.includes(player.username)) return;
          const text = BANTER_REPLIES[Math.floor(Math.random() * BANTER_REPLIES.length)] ?? 'Say less';
          push(player.username, false, { kind: 'text', text });
        });
    },

    answerRequest: async (username, accept) => {
      const player = find(username);
      change((state) => {
        if (accept) return { ...state, accepted: including(state.accepted, player.username) };
        const { [player.username]: _declined, ...threads } = state.threads;
        return { ...state, threads };
      });
    },

    sendCoins: async (username, amount) => {
      const player = reachable(username);
      if (!Number.isInteger(amount) || amount < MIN_COIN_SEND) throw new SocialError('bad_amount');
      if (social().daily.coinsSent + amount > DAILY_COIN_SEND_LIMIT) throw new SocialError('daily_limit');
      push(player.username, true, { kind: 'coins', amount }, -amount);
      change((state) => ({ ...state, daily: { ...state.daily, coinsSent: state.daily.coinsSent + amount } }));
    },

    requestCoins: async (username, amount) => {
      const player = friendOnly(username);
      if (!Number.isInteger(amount) || amount < MIN_COIN_SEND || amount > MAX_COIN_REQUEST)
        throw new SocialError('bad_amount');
      const isWaiting = threadOf(player.username).some(
        (message) =>
          message.fromYou && message.body.kind === 'coin_request' && message.body.status === 'pending',
      );
      if (isWaiting) throw new SocialError('already_asked');
      if (social().daily.coinRequests >= COIN_REQUESTS_PER_DAY) throw new SocialError('daily_limit');
      const body = { kind: 'coin_request', amount, status: 'pending' } as const;
      push(player.username, true, body);
      change((state) => ({
        ...state,
        daily: { ...state.daily, coinRequests: state.daily.coinRequests + 1 },
      }));
      acceptLater(player.username, body);
    },

    sendPresent: async (username, presentId) => {
      const player = reachable(username);
      const present = presentById(presentId);
      if (!present) throw new SocialError('unknown_player');
      const given = social().presents[player.username] ?? [];
      // Clothes and sticker packs are kept for good, so one each is enough.
      if ((present.kind === 'wear' || present.kind === 'stickers') && given.includes(present.id))
        throw new SocialError('already_given');
      push(player.username, true, { kind: 'present', present: present.id }, -present.price);
      const days = PRO_PRESENTS.find((pro) => pro.id === present.id)?.days;
      change((state) => {
        const from = Math.max(now().getTime(), Date.parse(state.proUntil[player.username] ?? '') || 0);
        return {
          ...state,
          presents: { ...state.presents, [player.username]: [...given, present.id] },
          proUntil: days
            ? { ...state.proUntil, [player.username]: new Date(from + days * DAY_MS).toISOString() }
            : state.proUntil,
        };
      });
    },

    inviteToGroup: async (username, groupId) => {
      const player = friendOnly(username);
      const group = memberGroups().find((candidate) => candidate.id === groupId);
      if (!group?.inviteCode) throw new SocialError('no_longer_open');
      if (group.memberNames.some((name) => usernameOf(name) === player.username))
        throw new SocialError('already_member');
      const isWaiting = threadOf(player.username).some(
        ({ fromYou, body }) =>
          fromYou && body.kind === 'group_invite' && body.groupId === groupId && body.status === 'pending',
      );
      if (isWaiting) throw new SocialError('already_asked');
      const body = {
        kind: 'group_invite',
        groupId,
        groupName: group.name,
        inviteCode: group.inviteCode,
        status: 'pending',
      } as const;
      push(player.username, true, body);
      acceptLater(player.username, body);
    },

    challenge: async (username) => {
      const player = friendOnly(username);
      const weekStart = weekStartAfter(divisionWeek(now(), SEED_TIME_ZONE).start, WEEK_DAYS);
      const isSet = threadOf(player.username).some(
        ({ body }) =>
          body.kind === 'head_to_head' && body.weekStart === weekStart && body.status !== 'declined',
      );
      if (isSet) throw new SocialError('already_asked');
      const body = { kind: 'head_to_head', weekStart, status: 'pending', score: null } as const;
      push(player.username, true, body);
      acceptLater(player.username, body);
    },

    answer: async (username, messageId, accept) => {
      const player = reachable(username);
      const message = threadOf(player.username).find((candidate) => candidate.id === messageId);
      const body = message?.body;
      if (!message || message.fromYou || !body || !('status' in body) || body.status !== 'pending')
        throw new SocialError('no_longer_open');
      // Answering one of their asks lets them into your messages.
      const letIn = (state: SocialState): SocialState =>
        accept ? { ...state, accepted: including(state.accepted, player.username) } : state;
      if (body.kind === 'coin_request') {
        if (!accept) return rewrite(player.username, messageId, { ...body, status: 'declined' });
        if (social().daily.coinsSent + body.amount > DAILY_COIN_SEND_LIMIT)
          throw new SocialError('daily_limit');
        return rewrite(
          player.username,
          messageId,
          { ...body, status: 'paid' },
          (state) =>
            letIn({ ...state, daily: { ...state.daily, coinsSent: state.daily.coinsSent + body.amount } }),
          -body.amount,
        );
      }
      if (body.kind === 'group_invite' && accept) {
        const { groupId } = body;
        if (!memberGroups().some((group) => group.id === groupId))
          writeState((state) => ({ ...state, joinedGroupIds: [...state.joinedGroupIds, groupId] }));
      }
      rewrite(player.username, messageId, { ...body, status: accept ? 'accepted' : 'declined' }, letIn);
    },

    subscribe: (onChange) => {
      listeners.add(onChange);
      return () => {
        listeners.delete(onChange);
      };
    },
  };
};
