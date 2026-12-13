import { describe, expect, it } from 'vitest';
import { parsePhone } from './phone';

describe('phone numbers', () => {
  it('accepts international numbers however they are spaced', () => {
    expect(parsePhone('+234 801-234-5678')).toBe('+2348012345678');
  });

  it.each(['08012345678', '+0801234567', '+234', 'call me'])('rejects %s', (input) => {
    expect(parsePhone(input)).toBeNull();
  });
});
