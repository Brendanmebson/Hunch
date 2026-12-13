import type { MarketCategory } from '@hunch/types';

/**
 * A group's own points per type of market (the Custom scoring perk). A type that isn't listed keeps
 * the standard points. Zero means that type doesn't score in the group.
 */
export type ScoringRules = Readonly<Partial<Record<MarketCategory, number>>>;

export const MAX_RULE_POINTS = 10;

export const isRulePoints = (value: unknown): value is number =>
  typeof value === 'number' && Number.isInteger(value) && value >= 0 && value <= MAX_RULE_POINTS;
