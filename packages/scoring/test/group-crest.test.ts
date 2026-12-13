/// <reference types="node" />
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { CREST_COLOURS, CREST_SHAPES, crestLetters, isGroupCrest } from '../src';

const sql = readFileSync(
  new URL('../../../supabase/migrations/20261215000000_group_perks.sql', import.meta.url),
  'utf8',
);

describe('group crest', () => {
  it('takes initials from the group name', () => {
    expect(['Estate Ballers', 'the 5 a side crew', '!!!'].map(crestLetters)).toEqual(['EB', 'T5A', 'H']);
  });

  it('accepts only known shapes and colours with short letters', () => {
    expect(isGroupCrest({ shape: 'shield', colour: '#0d5c3a', letters: 'EB' })).toBe(true);
    expect(isGroupCrest({ shape: 'star', colour: '#0d5c3a', letters: 'EB' })).toBe(false);
    expect(isGroupCrest({ shape: 'shield', colour: '#ffffff', letters: 'EB' })).toBe(false);
    expect(isGroupCrest({ shape: 'shield', colour: '#0d5c3a', letters: 'abcd' })).toBe(false);
  });

  it('matches what the database allows', () => {
    for (const value of [...CREST_SHAPES, ...CREST_COLOURS]) expect(sql).toContain(`'${value}'`);
  });
});
