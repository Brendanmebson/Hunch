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
