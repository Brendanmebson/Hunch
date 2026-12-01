import { describe, expect, it } from 'vitest';
import { safeNextPath } from './next-path';
import { formatPhoneNumber, isCompleteCode, parsePhoneNumber } from './phone';

describe('parsePhoneNumber', () => {
  it.each([
    ['0803 123 4567', '+2348031234567'],
    ['08031234567', '+2348031234567'],
    ['+234 803 123 4567', '+2348031234567'],
    ['2348031234567', '+2348031234567'],
    ['00234-803-123-4567', '+2348031234567'],
    ['(0803) 123-4567', '+2348031234567'],
    ['+44 7700 900123', '+447700900123'],
  ])('reads %s as %s', (input, e164) => {
    expect(parsePhoneNumber(input)).toEqual({ kind: 'valid', e164 });
  });

  it.each(['', '   ', '0803', 'call me', '+0 123 456 789', '0803123456789012'])('rejects %j', (input) => {
    expect(parsePhoneNumber(input).kind).toBe('invalid');
  });
});

describe('formatPhoneNumber', () => {
  it('groups Nigerian numbers and leaves others alone', () => {
    expect(formatPhoneNumber('+2348031234567')).toBe('+234 803 123 4567');
    expect(formatPhoneNumber('+447700900123')).toBe('+447700900123');
  });
});

describe('isCompleteCode', () => {
  it('needs exactly six digits', () => {
    expect(isCompleteCode('123456')).toBe(true);
    expect(isCompleteCode('12345')).toBe(false);
    expect(isCompleteCode('12345a')).toBe(false);
  });
});

describe('safeNextPath', () => {
  it.each([
    ['/match/che-avl', '/match/che-avl'],
    ['/today?league=NPFL', '/today?league=NPFL'],
    [null, '/today'],
    ['', '/today'],
    ['https://evil.example', '/today'],
    ['//evil.example', '/today'],
    ['/\\evil.example', '/today'],
    ['/login?next=/today', '/today'],
    ['/auth/callback', '/today'],
    ['/\t/evil.example', '/today'],
    ['/\n/evil.example', '/today'],
    ['/\r//evil.example', '/today'],
    ['/%09/evil.example', '/%09/evil.example'],
    ['/match/che-avl#calls', '/match/che-avl#calls'],
  ])('%j → %s', (next, expected) => {
    expect(safeNextPath(next)).toBe(expected);
  });
});
