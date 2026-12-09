import { z } from 'zod';

// Mirrors the Pydantic Topic model in backend/claude_client.py, plus the topic_id the API assigns.
export const corePhraseSchema = z.object({
  irish: z.string().min(1),
  english: z.string().min(1),
  pronunciation_tip: z.string(),
});

export const vocabularyItemSchema = z.object({
  irish: z.string().min(1),
  english: z.string().min(1),
  pronunciation: z.string(),
});

export const grammarRuleSchema = z.object({
  title: z.string().min(1),
  explanation: z.string(),
  examples: z.array(z.string()),
});

export const miniTaskSchema = z.object({
  instruction: z.string(),
  prompts: z.array(z.string()),
});

export const topicSchema = z.object({
  topic_id: z.number().int().positive(),
  topic_name: z.string().min(1),
  topic_desc: z.string(),
  core_phrases: z.array(corePhraseSchema),
  vocabulary: z.array(vocabularyItemSchema),
  grammar_rule: grammarRuleSchema,
  pronunciation_notes: z.array(z.string()),
  mini_task: miniTaskSchema,
});

export const courseSchema = z.object({
  course_name: z.string(),
  total_topics: z.number().int().nonnegative(),
  topics: z.array(topicSchema),
});

export type CorePhrase = z.infer<typeof corePhraseSchema>;
export type VocabularyItem = z.infer<typeof vocabularyItemSchema>;
export type Topic = z.infer<typeof topicSchema>;
export type Course = z.infer<typeof courseSchema>;
