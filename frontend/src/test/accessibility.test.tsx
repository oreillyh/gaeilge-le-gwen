import axe from 'axe-core';
import { describe, expect, it } from 'vitest';
import { renderApp } from './renderApp';

// Automated checks catch many but not all accessibility problems.
// Skipped because jsdom applies no CSS:
// - color-contrast: no styling to measure (the palette's contrast is checked separately)
// - landmark-unique: the desktop top bar and phone tab bar are both "Main" navigation, but
//   one of them is always display:none in a browser, so only one is ever exposed
async function violations(container: HTMLElement) {
  const results = await axe.run(container, {
    rules: { 'color-contrast': { enabled: false }, 'landmark-unique': { enabled: false } },
  });
  return results.violations.map((v) => `${v.id}: ${v.help} (${v.nodes.length})`);
}

describe('accessibility (axe)', () => {
  it.each([
    '/topici',
    '/topici/5',
    '/topici/5/focloir',
    '/topici/5/gramadach',
    '/topici/5/cleachtadh',
    '/aiseanna',
    '/teagmhail',
    '/no-such-page',
    '/admin/login',
  ])('%s has no detectable violations', async (path) => {
    const { container } = await renderApp(path);
    expect(await violations(container)).toEqual([]);
  });
});
