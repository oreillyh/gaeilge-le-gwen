import { beforeEach, describe, expect, it } from 'vitest';
import {
  PROGRESS_STORAGE_KEY,
  getProgress,
  resetProgressCache,
  setTopicLearned,
} from './progressStore';

beforeEach(() => {
  localStorage.clear();
  resetProgressCache();
});

describe('progress store', () => {
  it('starts empty', () => {
    expect(getProgress().learnedTopicIds).toEqual([]);
  });

  it('saves learned topics in order, without duplicates', () => {
    setTopicLearned(7, true);
    setTopicLearned(2, true);
    setTopicLearned(7, true);
    expect(getProgress().learnedTopicIds).toEqual([2, 7]);
    expect(JSON.parse(localStorage.getItem(PROGRESS_STORAGE_KEY)!)).toEqual({
      learnedTopicIds: [2, 7],
    });
    setTopicLearned(2, false);
    expect(getProgress().learnedTopicIds).toEqual([7]);
  });

  it('ignores corrupt saved data instead of breaking', () => {
    localStorage.setItem(PROGRESS_STORAGE_KEY, '{not json');
    expect(getProgress().learnedTopicIds).toEqual([]);
    resetProgressCache();
    localStorage.setItem(
      PROGRESS_STORAGE_KEY,
      JSON.stringify({ learnedTopicIds: [1, 'x', 2.5, 3] }),
    );
    expect(getProgress().learnedTopicIds).toEqual([1, 3]);
  });
});
