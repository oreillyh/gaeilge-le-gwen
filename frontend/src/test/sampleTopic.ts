import type { Topic } from '../content/schema';

export const sampleTopic: Topic = {
  topic_id: 3,
  topic_name: 'Mise & tusa',
  topic_desc: 'Me & You',
  core_phrases: [
    { irish: 'Is mise Gwen.', english: 'I am Gwen.', pronunciation_tip: 'iss mish-eh' },
  ],
  vocabulary: [{ irish: 'ainm', english: 'name', pronunciation: 'an-im' }],
  grammar_rule: {
    title: 'Is mise',
    explanation: 'Use is mise to say who you are.',
    examples: ['Is mise Seán.'],
  },
  pronunciation_notes: ['mise rhymes with "wish a"'],
  mini_task: { instruction: 'Introduce yourself.', prompts: ['Say your name.'] },
};

export const sampleCourse = { course_name: 'Test', total_topics: 1, topics: [sampleTopic] };
