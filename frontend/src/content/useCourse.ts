import { use } from 'react';
import { loadCourse } from './topics';
import type { Course, Topic } from './schema';

/** Course content, read with React's use(): render inside <Suspense>. */
export function useCourse(): Course {
  return use(loadCourse());
}

/** Topics in course order (by id). */
export function useOrderedTopics(): Topic[] {
  const course = useCourse();
  return [...course.topics].sort((a, b) => a.topic_id - b.topic_id);
}
