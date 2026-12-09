import { z } from 'zod';
import type { TopicInput } from '../../services/api';

const required = (message: string) => z.string().trim().min(1, message);
const optional = z.string().trim();
const textItem = z.object({ value: required('Write something, or remove this line') });

/** Form shape: string lists are { value } objects because useFieldArray needs objects. */
export const topicFormSchema = z.object({
  topic_name: required('Give the topic a name'),
  topic_desc: optional,
  core_phrases: z
    .array(
      z.object({
        irish: required('Add the Irish'),
        english: required('Add the English'),
        pronunciation_tip: optional,
      }),
    )
    .min(1, 'Add at least one phrase'),
  vocabulary: z
    .array(
      z.object({
        irish: required('Add the Irish'),
        english: required('Add the English'),
        pronunciation: optional,
      }),
    )
    .min(1, 'Add at least one word'),
  grammar_rule: z.object({
    title: required('Give the grammar rule a title'),
    explanation: optional,
    examples: z.array(textItem),
  }),
  pronunciation_notes: z.array(textItem),
  mini_task: z.object({
    instruction: optional,
    prompts: z.array(textItem),
  }),
});

export type TopicFormValues = z.infer<typeof topicFormSchema>;

const toItems = (values: string[]) => values.map((value) => ({ value }));
const fromItems = (items: { value: string }[]) => items.map((item) => item.value.trim());

export const emptyTopicForm: TopicFormValues = {
  topic_name: '',
  topic_desc: '',
  core_phrases: [{ irish: '', english: '', pronunciation_tip: '' }],
  vocabulary: [{ irish: '', english: '', pronunciation: '' }],
  grammar_rule: { title: '', explanation: '', examples: [] },
  pronunciation_notes: [],
  mini_task: { instruction: '', prompts: [] },
};

export function topicToForm(topic: TopicInput): TopicFormValues {
  return {
    topic_name: topic.topic_name,
    topic_desc: topic.topic_desc,
    core_phrases: topic.core_phrases.map((p) => ({ ...p })),
    vocabulary: topic.vocabulary.map((v) => ({ ...v })),
    grammar_rule: {
      title: topic.grammar_rule.title,
      explanation: topic.grammar_rule.explanation,
      examples: toItems(topic.grammar_rule.examples),
    },
    pronunciation_notes: toItems(topic.pronunciation_notes),
    mini_task: {
      instruction: topic.mini_task.instruction,
      prompts: toItems(topic.mini_task.prompts),
    },
  };
}

export function formToTopic(values: TopicFormValues): TopicInput {
  return {
    topic_name: values.topic_name.trim(),
    topic_desc: values.topic_desc.trim(),
    core_phrases: values.core_phrases.map((p) => ({
      irish: p.irish.trim(),
      english: p.english.trim(),
      pronunciation_tip: p.pronunciation_tip.trim(),
    })),
    vocabulary: values.vocabulary.map((v) => ({
      irish: v.irish.trim(),
      english: v.english.trim(),
      pronunciation: v.pronunciation.trim(),
    })),
    grammar_rule: {
      title: values.grammar_rule.title.trim(),
      explanation: values.grammar_rule.explanation.trim(),
      examples: fromItems(values.grammar_rule.examples),
    },
    pronunciation_notes: fromItems(values.pronunciation_notes),
    mini_task: {
      instruction: values.mini_task.instruction.trim(),
      prompts: fromItems(values.mini_task.prompts),
    },
  };
}
