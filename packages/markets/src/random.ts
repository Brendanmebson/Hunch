/** Deterministic helpers so seed data and simulated picks come out the same every run. */

const MODULUS = 2147483647;
const MULTIPLIER = 16807;

export type RandomSource = () => number;

export const hashString = (text: string): number => {
  let hash = 7;
  for (const char of text) hash = (hash * 31 + char.charCodeAt(0)) % MODULUS;
  return hash || 1;
};

/** Park–Miller generator: returns numbers in (0, 1). */
export const seededRandom = (seed: number): RandomSource => {
  let state = seed % MODULUS || 1;
  return () => {
    state = (state * MULTIPLIER) % MODULUS;
    return state / MODULUS;
  };
};

/** Poisson sample with mean `rate` (Knuth's method). */
export const poisson = (rate: number, random: RandomSource): number => {
  const limit = Math.exp(-rate);
  let count = 0;
  let product = 1;
  do {
    count++;
    product *= random();
  } while (product > limit);
  return count - 1;
};

/** Index chosen in proportion to its weight, optionally skipping one index. */
export const weightedIndex = (weights: readonly number[], random: RandomSource, excluded = -1): number => {
  const total = weights.reduce((sum, weight, index) => sum + (index === excluded ? 0 : weight), 0);
  let remaining = random() * total;
  for (let index = 0; index < weights.length; index++) {
    if (index === excluded) continue;
    remaining -= weights[index] ?? 0;
    if (remaining <= 0) return index;
  }
  return weights.length - 1;
};
