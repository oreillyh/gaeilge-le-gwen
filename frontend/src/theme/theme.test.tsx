import { act, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import html from '../../index.html?raw';
import { renderApp } from '../test/renderApp';
import { THEME_STORAGE_KEY, getTheme } from './themeStore';

function mockDeviceDarkMode(dark: boolean) {
  const listeners = new Set<() => void>();
  const query = {
    matches: dark,
    addEventListener: (_: string, fn: () => void) => listeners.add(fn),
    removeEventListener: (_: string, fn: () => void) => listeners.delete(fn),
  };
  vi.stubGlobal('matchMedia', () => query);
  return {
    change(next: boolean) {
      query.matches = next;
      listeners.forEach((fn) => fn());
    },
  };
}

beforeEach(() => {
  localStorage.clear();
  document.documentElement.classList.remove('dark');
});
afterEach(() => vi.unstubAllGlobals());

const toggle = () => within(screen.getByRole('banner')).getByRole('button', { name: 'Dark mode' });

describe('dark mode', () => {
  it('follows the device setting until the learner chooses', async () => {
    const device = mockDeviceDarkMode(true);
    await renderApp('/topici');
    expect(getTheme()).toBe('dark');
    expect(toggle()).toHaveAttribute('aria-pressed', 'true');

    act(() => device.change(false));
    expect(document.documentElement).not.toHaveClass('dark');
    expect(toggle()).toHaveAttribute('aria-pressed', 'false');
  });

  it('switches with the header toggle and remembers the choice', async () => {
    const device = mockDeviceDarkMode(false);
    await renderApp('/topici');
    await userEvent.click(toggle());
    expect(document.documentElement).toHaveClass('dark');
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe('dark');

    // A saved choice wins over the device setting
    act(() => device.change(false));
    expect(document.documentElement).toHaveClass('dark');

    await userEvent.click(toggle());
    expect(document.documentElement).not.toHaveClass('dark');
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe('light');
  });

  it('is applied by index.html before the app loads, with the same storage key', () => {
    const script = html.slice(html.indexOf('<script>'), html.indexOf('</script>'));
    expect(script).toContain(`localStorage.getItem('${THEME_STORAGE_KEY}')`);
    expect(script).toContain("classList.toggle('dark'");
  });
});
