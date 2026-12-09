import courseData from '../data/all_topics.json';
import type { Course, Topic } from './schema';

/**
 * The course content, bundled with the app. Assigning it to Course makes
 * TypeScript check its shape at compile time; the full schema (lengths,
 * required text) is checked by content/topics.test.ts, which runs in every
 * build (npm run ci), so a malformed topic cannot be deployed. Zod therefore
 * stays out of the learner site's JavaScript.
 */
export const course: Course = courseData;

export function findTopic(topicId: number): Topic | undefined {
  return course.topics.find((topic) => topic.topic_id === topicId);
}
