import type { SquadSlot } from '@hunch/types';

export type SquadSlotProfile = {
  readonly shirt: string;
  readonly position: string;
  /** Relative chance this player scores, used when simulating picks. */
  readonly scoringWeight: number;
  /** Relative chance this player is booked. */
  readonly bookingWeight: number;
};

/** The six players each side offers in player markets, shown by shirt number. */
export const SQUAD_SLOTS = [
  { shirt: '9', position: 'ST', scoringWeight: 0.34, bookingWeight: 0.08 },
  { shirt: '10', position: 'AM', scoringWeight: 0.2, bookingWeight: 0.1 },
  { shirt: '7', position: 'RW', scoringWeight: 0.17, bookingWeight: 0.1 },
  { shirt: '11', position: 'LW', scoringWeight: 0.15, bookingWeight: 0.1 },
  { shirt: '8', position: 'CM', scoringWeight: 0.09, bookingWeight: 0.3 },
  { shirt: '4', position: 'CB', scoringWeight: 0.05, bookingWeight: 0.32 },
] as const satisfies readonly SquadSlotProfile[];

export const SQUAD_SLOT_INDEXES = [0, 1, 2, 3, 4, 5] as const satisfies readonly SquadSlot[];
