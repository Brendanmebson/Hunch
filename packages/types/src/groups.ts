export type GroupKind = 'global' | 'private';

export type Group = {
  readonly id: string;
  readonly name: string;
  readonly kind: GroupKind;
  readonly inviteCode: string | null;
  /** Hide the group's call on a match until the viewer has picked on it. */
  readonly hideUntilPick: boolean;
  readonly memberNames: readonly string[];
};

/** What an invite link shows someone who isn't in the group yet: no member names. */
export type GroupInvite = {
  readonly id: string;
  readonly name: string;
  readonly inviteCode: string;
  readonly memberCount: number;
  readonly hideUntilPick: boolean;
};
