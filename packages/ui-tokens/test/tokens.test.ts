import { describe, expect, it } from 'vitest';
import { brand, buildTokensCss, contrastRatio, inkOn, theme } from '../src';

const AA_TEXT = 4.5;

describe('theme contrast', () => {
  it.each([
    ['ink on canvas', theme.ink, theme.canvas],
    ['ink on surface', theme.ink, theme.surface],
    ['ink on soft', theme.ink, theme.soft],
    ['mute on surface', theme.mute, theme.surface],
    ['mute on canvas', theme.mute, theme.canvas],
    ['pick ink on pick', theme.pickInk, theme.pick],
    ['contrast ink on contrast', theme.contrastInk, theme.contrast],
    ['danger on surface', theme.danger, theme.surface],
  ])('%s passes AA', (_pair, foreground, background) => {
    expect(contrastRatio(foreground, background)).toBeGreaterThanOrEqual(AA_TEXT);
  });
});

describe('brand contrast', () => {
  it('chalk on pitch and referee ink on yellow pass AA', () => {
    expect(contrastRatio(brand.chalk, brand.pitch)).toBeGreaterThanOrEqual(AA_TEXT);
    expect(contrastRatio(brand.refereeInk, brand.referee)).toBeGreaterThanOrEqual(AA_TEXT);
  });
});

describe('inkOn', () => {
  it('uses dark ink on light kits and white on dark kits', () => {
    expect(inkOn('#e0e0e0')).toBe('#10221a');
    expect(inkOn('#034694')).toBe('#ffffff');
  });
});

describe('buildTokensCss', () => {
  const css = buildTokensCss();

  it('defines the light theme and the shadcn aliases', () => {
    expect(css).toContain('--hunch-pick: #0d5c3a;');
    expect(css).toContain('--primary: #0d5c3a;');
    expect(css).toContain('--color-surface: var(--hunch-surface);');
  });

  it('is light only, whatever the system setting', () => {
    expect(css).toContain('color-scheme: light;');
    expect(css).not.toContain('prefers-color-scheme');
    expect(css).not.toContain('color-scheme: dark');
  });
});
