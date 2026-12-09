import { useCallback, useSyncExternalStore } from 'react';
import { getProgress, setTopicLearned, subscribeToProgress } from './progressStore';

export function useProgress() {
  const progress = useSyncExternalStore(subscribeToProgress, getProgress, getProgress);
  const isLearned = useCallback(
    (topicId: number) => progress.learnedTopicIds.includes(topicId),
    [progress],
  );
  return { learnedTopicIds: progress.learnedTopicIds, isLearned, setTopicLearned };
}
