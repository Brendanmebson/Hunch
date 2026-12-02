import { SQUAD_SLOTS } from '@hunch/markets';
import type { SquadPlayer } from '@hunch/types';
import type { ApiSquad, ApiSquadPlayer } from './api-types';

type PositionGroup = 'Attacker' | 'Midfielder' | 'Defender';

/** Which squad groups can fill each slot position, best first. */
const GROUPS_FOR: Readonly<Record<string, readonly PositionGroup[]>> = {
  ST: ['Attacker', 'Midfielder'],
  AM: ['Midfielder', 'Attacker'],
  RW: ['Attacker', 'Midfielder'],
  LW: ['Attacker', 'Midfielder'],
  CM: ['Midfielder', 'Defender'],
  CB: ['Defender', 'Midfielder'],
};

const byShirt = (a: ApiSquadPlayer, b: ApiSquadPlayer): number =>
  (a.number ?? Number.MAX_SAFE_INTEGER) - (b.number ?? Number.MAX_SAFE_INTEGER) || a.id - b.id;

const toSquadPlayer = (player: ApiSquadPlayer): SquadPlayer => ({
  id: String(player.id),
  name: player.name,
  shirt: player.number === null ? null : String(player.number),
  photoUrl: player.photo || null,
});

/**
 * Fills the six slots from the registered squad. Each slot prefers the player
 * wearing its shirt number (9, 10, 7, 11, 8, 4) in a fitting position, then the
 * lowest number in that position. The squad, not the matchday lineup, is used so
 * a slot keeps the same player from first pick to settlement.
 */
export const pickSquadSlots = (squad: ApiSquad | null): readonly SquadPlayer[] | null => {
  if (!squad) return null;
  const outfield = squad.players.filter((player) => player.position !== 'Goalkeeper').toSorted(byShirt);
  const used = new Set<number>();
  const chosen: ApiSquadPlayer[] = [];

  for (const slot of SQUAD_SLOTS) {
    const groups = GROUPS_FOR[slot.position] ?? [];
    const free = outfield.filter((player) => !used.has(player.id));
    const pick =
      free.find(
        (player) => String(player.number) === slot.shirt && groups.some((group) => group === player.position),
      ) ??
      groups.map((group) => free.find((player) => player.position === group)).find(Boolean) ??
      free[0];
    if (!pick) return null;
    used.add(pick.id);
    chosen.push(pick);
  }
  return chosen.map(toSquadPlayer);
};
