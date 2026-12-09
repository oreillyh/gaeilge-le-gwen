/**
 * Colour theme. The learner's explicit choice is saved on this device; until they
 * choose, the device's light/dark setting is followed (and tracked live).
 * index.html applies the same rule before first paint, using the same key.
 */
export const THEME_STORAGE_KEY = 'gaeilge-le-gwen.theme';

export type Theme = 'light' | 'dark';

const listeners = new Set<() => void>();
const darkQuery = (): MediaQueryList | null =>
  typeof window.matchMedia === 'function'
    ? window.matchMedia('(prefers-color-scheme: dark)')
    : null;

function savedTheme(): Theme | null {
  try {
    const value = localStorage.getItem(THEME_STORAGE_KEY);
    return value === 'light' || value === 'dark' ? value : null;
  } catch {
    return null;
  }
}

export function getTheme(): Theme {
  return savedTheme() ?? (darkQuery()?.matches ? 'dark' : 'light');
}

function apply() {
  document.documentElement.classList.toggle('dark', getTheme() === 'dark');
  listeners.forEach((listener) => listener());
}

export function setTheme(theme: Theme) {
  try {
    localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // Storage blocked: the choice lasts until the page reloads
  }
  apply();
}

export function subscribeToTheme(listener: () => void): () => void {
  listeners.add(listener);
  const query = darkQuery();
  // Follow the device setting while the learner has not chosen
  const onDeviceChange = () => {
    if (savedTheme() === null) apply();
  };
  const onStorage = (event: StorageEvent) => {
    if (event.key === THEME_STORAGE_KEY || event.key === null) apply();
  };
  query?.addEventListener('change', onDeviceChange);
  window.addEventListener('storage', onStorage);
  return () => {
    listeners.delete(listener);
    query?.removeEventListener('change', onDeviceChange);
    window.removeEventListener('storage', onStorage);
  };
}
