import { courseSchema, type Course, type Topic } from './schema';

let coursePromise: Promise<Course> | undefined;

/** Loads the bundled course content once (as its own chunk) and checks it against the schema. */
export function loadCourse(): Promise<Course> {
  coursePromise ??= import('../data/all_topics.json').then((module) =>
    courseSchema.parse(module.default),
  );
  return coursePromise;
}

export async function loadTopic(topicId: number): Promise<Topic | undefined> {
  const course = await loadCourse();
  return course.topics.find((topic) => topic.topic_id === topicId);
}
