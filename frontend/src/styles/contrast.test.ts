import { describe, expect, it } from 'vitest';
import css from './theme.css?raw';

// Reads the colour tokens from theme.css (light in @theme, dark in :root.dark) and
// checks every text/background pair the components use against WCAG AA (4.5:1).

function tokens(block: string): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [, name, hex] of block.matchAll(/--color-([a-z-]+):\s*(#[0-9a-fA-F]{6})/g)) {
    out[name!] = hex!;
  }
  return out;
}

const light = tokens(css.slice(css.indexOf('@theme'), css.indexOf(':root.dark')));
const dark = {
  ...light,
  ...tokens(css.slice(css.indexOf(':root.dark'), css.indexOf('@layer base'))),
};

function luminance(hex: string) {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
}

function contrast(a: string, b: string) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi! + 0.05) / (lo! + 0.05);
}

// [text, background] pairs used in the components
const PAIRS: [string, string][] = [
  ['ink', 'bg'],
  ['ink', 'surface'],
  ['muted', 'bg'],
  ['muted', 'surface'],
  ['muted', 'primary-soft'],
  ['primary', 'bg'],
  ['primary', 'surface'],
  ['primary', 'primary-soft'],
  ['on-primary', 'primary'],
  ['on-primary', 'primary-strong'],
  ['on-primary', 'accent-strong'],
  ['on-primary', 'ink'],
  ['primary-strong', 'primary-soft'],
  ['ink', 'primary-soft'],
  ['ink', 'accent-soft'],
  ['accent-strong', 'bg'],
  ['accent-strong', 'surface'],
];

describe.each([
  ['light', light],
  ['dark', dark],
])('%s theme contrast', (_name, palette) => {
  it.each(PAIRS)('%s on %s meets WCAG AA', (text, background) => {
    const fg = palette[text];
    const bg = palette[background];
    expect(fg, `--color-${text}`).toBeDefined();
    expect(bg, `--color-${background}`).toBeDefined();
    expect(contrast(fg!, bg!)).toBeGreaterThanOrEqual(4.5);
  });
});
