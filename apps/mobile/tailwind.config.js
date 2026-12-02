// NativeWind (Tailwind 3). Colours point at the shared token variables in
// @hunch/ui-tokens/native.css, so web and mobile use one palette.
const { fontSize, radius } = require('@hunch/ui-tokens/tailwind-native');

module.exports = {
  content: ['./app/**/*.{ts,tsx}', './src/**/*.{ts,tsx}'],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        canvas: 'var(--hunch-canvas)',
        surface: 'var(--hunch-surface)',
        soft: 'var(--hunch-soft)',
        ink: 'var(--hunch-ink)',
        mute: 'var(--hunch-mute)',
        line: 'var(--hunch-line)',
        pick: 'var(--hunch-pick)',
        'pick-ink': 'var(--hunch-pick-ink)',
        contrast: 'var(--hunch-contrast)',
        'contrast-ink': 'var(--hunch-contrast-ink)',
        danger: 'var(--hunch-danger)',
        pitch: 'var(--brand-pitch)',
        'pitch-deep': 'var(--brand-pitch-deep)',
        chalk: 'var(--brand-chalk)',
        referee: 'var(--brand-referee)',
        'referee-ink': 'var(--brand-referee-ink)',
      },
      fontSize,
      borderRadius: radius,
    },
  },
};
