import { describe, expect, it } from 'vitest';
import courseData from '../data/all_topics.json';
import { courseSchema } from './schema';
import { course, findTopic } from './topics';

describe('course content', () => {
  it('matches the topic schema', () => {
    // Throws a ZodError naming the field if any topic is malformed. This test runs
    // in every build, which is what keeps bad content off the site.
    expect(() => courseSchema.parse(courseData)).not.toThrow();
  });

  it('has unique topic ids and an accurate total', () => {
    const ids = course.topics.map((topic) => topic.topic_id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(course.total_topics).toBe(course.topics.length);
  });

  it('gives every topic phrases and vocabulary to study', () => {
    for (const topic of course.topics) {
      expect(topic.core_phrases.length, `topic ${topic.topic_id} phrases`).toBeGreaterThan(0);
      expect(topic.vocabulary.length, `topic ${topic.topic_id} vocabulary`).toBeGreaterThan(0);
    }
  });

  it('finds a topic by id and returns undefined for an unknown id', () => {
    expect(findTopic(5)?.topic_id).toBe(5);
    expect(findTopic(9999)).toBeUndefined();
  });
});
