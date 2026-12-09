/**
 * Learner progress, kept only on this device (localStorage). Nothing is sent
 * to a server. If storage is unavailable (e.g. blocked in private browsing),
 * progress lasts for the visit only.
 */
export const PROGRESS_STORAGE_KEY = 'gaeilge-le-gwen.progress.v1';

export interface Progress {
  learnedTopicIds: readonly number[];
}

const EMPTY: Progress = { learnedTopicIds: [] };
const listeners = new Set<() => void>();
let cached: Progress | undefined;
let memoryFallback: Progress = EMPTY;

function parse(raw: string | null): Progress {
  if (!raw) return EMPTY;
  try {
    const value: unknown = JSON.parse(raw);
    const ids = (value as { learnedTopicIds?: unknown }).learnedTopicIds;
    if (Array.isArray(ids)) {
      return { learnedTopicIds: ids.filter((id): id is number => Number.isInteger(id)) };
    }
  } catch {
    // Corrupt value: start again rather than break the page
  }
  return EMPTY;
}

function read(): Progress {
  try {
    return parse(localStorage.getItem(PROGRESS_STORAGE_KEY));
  } catch {
    return memoryFallback;
  }
}

function write(progress: Progress) {
  memoryFallback = progress;
  try {
    localStorage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Storage blocked or full: keep the in-memory copy
  }
  cached = progress;
  listeners.forEach((listener) => listener());
}

export function getProgress(): Progress {
  cached ??= read();
  return cached;
}

export function subscribeToProgress(listener: () => void): () => void {
  listeners.add(listener);
  // Another tab changed progress
  const onStorage = (event: StorageEvent) => {
    if (event.key === PROGRESS_STORAGE_KEY || event.key === null) {
      cached = read();
      listener();
    }
  };
  window.addEventListener('storage', onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener('storage', onStorage);
  };
}

export function setTopicLearned(topicId: number, learned: boolean) {
  const current = new Set(getProgress().learnedTopicIds);
  if (learned) current.add(topicId);
  else current.delete(topicId);
  write({ learnedTopicIds: [...current].sort((a, b) => a - b) });
}

/** For tests: forget the cached value so the next read comes from storage. */
export function resetProgressCache() {
  cached = undefined;
  memoryFallback = EMPTY;
}
