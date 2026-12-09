import { describe, expect, it } from 'vitest';
import { loadCourse, loadTopic } from './topics';

describe('course content', () => {
  it('matches the topic schema', async () => {
    // loadCourse throws a ZodError naming the field if any topic is malformed
    const course = await loadCourse();
    expect(course.topics.length).toBeGreaterThan(0);
  });

  it('has unique topic ids and an accurate total', async () => {
    const course = await loadCourse();
    const ids = course.topics.map((topic) => topic.topic_id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(course.total_topics).toBe(course.topics.length);
  });

  it('gives every topic phrases and vocabulary to study', async () => {
    const course = await loadCourse();
    for (const topic of course.topics) {
      expect(topic.core_phrases.length, `topic ${topic.topic_id} phrases`).toBeGreaterThan(0);
      expect(topic.vocabulary.length, `topic ${topic.topic_id} vocabulary`).toBeGreaterThan(0);
    }
  });

  it('finds a topic by id and returns undefined for an unknown id', async () => {
    expect((await loadTopic(5))?.topic_id).toBe(5);
    expect(await loadTopic(9999)).toBeUndefined();
  });
});
