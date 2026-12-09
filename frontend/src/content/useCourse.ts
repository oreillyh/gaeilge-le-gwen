import { course } from './topics';
import type { Course, Topic } from './schema';

export function useCourse(): Course {
  return course;
}

const orderedTopics = [...course.topics].sort((a, b) => a.topic_id - b.topic_id);

/** Topics in course order (by id). */
export function useOrderedTopics(): Topic[] {
  return orderedTopics;
}
