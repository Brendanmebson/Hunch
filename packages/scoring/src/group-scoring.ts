import type { MarketCategory } from '@hunch/types';

/**
 * A group's own weighting per type of market (the Custom scoring perk): what a pick of that type wins
 * and loses is multiplied by it. A type that isn't listed counts once. Zero means it doesn't score.
 */
export type ScoringRules = Readonly<Partial<Record<MarketCategory, number>>>;

export const MAX_RULE_POINTS = 3;

export const isRulePoints = (value: unknown): value is number =>
  typeof value === 'number' && Number.isInteger(value) && value >= 0 && value <= MAX_RULE_POINTS;
