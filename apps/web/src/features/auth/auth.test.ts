import { describe, expect, it } from 'vitest';
import { safeNextPath } from './next-path';
import { isCompleteCode, parseEmail, parseUsername } from './credentials';

describe('parseEmail', () => {
  it.each([
    ['ada@example.com', 'ada@example.com'],
    ['  Ada.Obi@Example.COM ', 'ada.obi@example.com'],
    ['tunde+hunch@mail.co.uk', 'tunde+hunch@mail.co.uk'],
  ])('reads %j as %s', (input, value) => {
    expect(parseEmail(input)).toEqual({ kind: 'valid', value });
  });

  it.each(['', '   ', 'ada', 'ada@', '@example.com', 'ada@example', 'ada obi@example.com'])(
    'rejects %j',
    (input) => {
      expect(parseEmail(input).kind).toBe('invalid');
    },
  );
});

describe('parseUsername', () => {
  it.each([
    ['naija_caller', 'naija_caller'],
    ['@Brendan', 'brendan'],
    ['  ada99 ', 'ada99'],
  ])('reads %j as %s', (input, value) => {
    expect(parseUsername(input)).toEqual({ kind: 'valid', value });
  });

  it.each(['', '@', 'ab', 'a'.repeat(21), 'ada obi', 'ada-obi', 'adé'])('rejects %j', (input) => {
    expect(parseUsername(input).kind).toBe('invalid');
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
    ['/today?league=Serie%20A', '/today?league=Serie%20A'],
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
