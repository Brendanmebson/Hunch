/** A typed number as +<country><number>, or null if it isn't one. Spaces, dashes and brackets are ignored. */
export const parsePhone = (input: string): string | null => {
  const compact = input.replace(/[\s().-]/g, '');
  return /^\+[1-9]\d{7,14}$/.test(compact) ? compact : null;
};
