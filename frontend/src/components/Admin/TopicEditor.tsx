import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useState, type ReactNode } from 'react';
import {
  useFieldArray,
  useForm,
  type Control,
  type FieldErrors,
  type UseFormRegister,
} from 'react-hook-form';
import { useLocation, useNavigate, useParams } from 'react-router';
import api, { ApiError, type TopicInput } from '../../services/api';
import {
  GrammarSection,
  PhrasesSection,
  PracticeSection,
  VocabularySection,
} from '../Topics/TopicSections';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';
import { DocumentTitle } from '../ui/DocumentTitle';
import { TextAreaField, TextField } from '../ui/Field';
import { PageHeader } from '../ui/PageHeader';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/Tabs';
import {
  emptyTopicForm,
  formToTopic,
  topicFormSchema,
  topicToForm,
  type TopicFormValues,
} from './topicForm';

interface SectionProps {
  control: Control<TopicFormValues>;
  register: UseFormRegister<TopicFormValues>;
  errors: FieldErrors<TopicFormValues>;
}

function FormSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <Card as="section" aria-label={title} className="flex flex-col gap-4">
      <h2 className="font-display text-xl font-bold">{title}</h2>
      {children}
    </Card>
  );
}

function PhraseFields({ control, register, errors }: SectionProps) {
  const { fields, append, remove } = useFieldArray({ control, name: 'core_phrases' });
  return (
    <FormSection title="Core phrases">
      <ol className="flex flex-col gap-3">
        {fields.map((field, i) => (
          <li
            key={field.id}
            className="grid gap-3 rounded-xl bg-bg p-3 md:grid-cols-[1fr_1fr_1fr_auto] md:items-start"
          >
            <TextField
              label={`Phrase ${i + 1} (Irish)`}
              lang="ga"
              {...register(`core_phrases.${i}.irish`)}
              error={errors.core_phrases?.[i]?.irish?.message}
            />
            <TextField
              label="English"
              {...register(`core_phrases.${i}.english`)}
              error={errors.core_phrases?.[i]?.english?.message}
            />
            <TextField label="Say it" {...register(`core_phrases.${i}.pronunciation_tip`)} />
            <Button
              aria-label={`Remove phrase ${i + 1}`}
              variant="ghost"
              className="md:mt-6"
              onClick={() => remove(i)}
              disabled={fields.length === 1}
            >
              Remove
            </Button>
          </li>
        ))}
      </ol>
      {errors.core_phrases?.root?.message && (
        <p className="font-semibold text-accent-strong">{errors.core_phrases.root.message}</p>
      )}
      <Button
        variant="secondary"
        className="self-start"
        onClick={() => append({ irish: '', english: '', pronunciation_tip: '' })}
      >
        Add phrase
      </Button>
    </FormSection>
  );
}

function VocabularyFields({ control, register, errors }: SectionProps) {
  const { fields, append, remove } = useFieldArray({ control, name: 'vocabulary' });
  return (
    <FormSection title="Vocabulary">
      <ol className="flex flex-col gap-3">
        {fields.map((field, i) => (
          <li
            key={field.id}
            className="grid gap-3 rounded-xl bg-bg p-3 md:grid-cols-[1fr_1fr_1fr_auto] md:items-start"
          >
            <TextField
              label={`Word ${i + 1} (Irish)`}
              lang="ga"
              {...register(`vocabulary.${i}.irish`)}
              error={errors.vocabulary?.[i]?.irish?.message}
            />
            <TextField
              label="English"
              {...register(`vocabulary.${i}.english`)}
              error={errors.vocabulary?.[i]?.english?.message}
            />
            <TextField label="Pronunciation" {...register(`vocabulary.${i}.pronunciation`)} />
            <Button
              aria-label={`Remove word ${i + 1}`}
              variant="ghost"
              className="md:mt-6"
              onClick={() => remove(i)}
              disabled={fields.length === 1}
            >
              Remove
            </Button>
          </li>
        ))}
      </ol>
      {errors.vocabulary?.root?.message && (
        <p className="font-semibold text-accent-strong">{errors.vocabulary.root.message}</p>
      )}
      <Button
        variant="secondary"
        className="self-start"
        onClick={() => append({ irish: '', english: '', pronunciation: '' })}
      >
        Add word
      </Button>
    </FormSection>
  );
}

type TextListName = 'grammar_rule.examples' | 'pronunciation_notes' | 'mini_task.prompts';

function TextListFields({
  control,
  register,
  errors,
  name,
  itemLabel,
  addLabel,
}: SectionProps & { name: TextListName; itemLabel: string; addLabel: string }) {
  const { fields, append, remove } = useFieldArray({ control, name });
  const listErrors =
    name === 'grammar_rule.examples'
      ? errors.grammar_rule?.examples
      : name === 'pronunciation_notes'
        ? errors.pronunciation_notes
        : errors.mini_task?.prompts;
  return (
    <div className="flex flex-col gap-2">
      <ol className="flex flex-col gap-2">
        {fields.map((field, i) => (
          <li key={field.id} className="flex items-start gap-2">
            <div className="flex-1">
              <TextField
                label={`${itemLabel} ${i + 1}`}
                {...register(`${name}.${i}.value`)}
                error={listErrors?.[i]?.value?.message}
              />
            </div>
            <Button
              aria-label={`Remove ${itemLabel.toLowerCase()} ${i + 1}`}
              variant="ghost"
              className="mt-6"
              onClick={() => remove(i)}
            >
              Remove
            </Button>
          </li>
        ))}
      </ol>
      <Button variant="secondary" className="self-start" onClick={() => append({ value: '' })}>
        {addLabel}
      </Button>
    </div>
  );
}

/**
 * Reads the form values in its own render. It mounts each time the Preview tab
 * opens, so it shows what is in the form at that moment (the editor itself does
 * not re-render on every keystroke).
 */
function TopicPreview({
  getValues,
  topicId,
}: {
  getValues: () => TopicFormValues;
  topicId: number;
}) {
  const topic = formToTopic(getValues());
  const previewTopic = { ...topic, topic_id: topicId };
  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        eyebrow={`Topic ${topicId || 'preview'}`}
        title={topic.topic_name || 'Untitled topic'}
        description={topic.topic_desc}
      />
      <Tabs defaultValue="phrases" className="flex flex-col">
        <TabsList aria-label="Preview sections">
          <TabsTrigger value="phrases">Phrases</TabsTrigger>
          <TabsTrigger value="vocabulary">Vocabulary</TabsTrigger>
          <TabsTrigger value="grammar">Grammar</TabsTrigger>
          <TabsTrigger value="task">Practice</TabsTrigger>
        </TabsList>
        <TabsContent value="phrases">
          <PhrasesSection topic={previewTopic} />
        </TabsContent>
        <TabsContent value="vocabulary">
          <VocabularySection topic={previewTopic} />
        </TabsContent>
        <TabsContent value="grammar">
          <GrammarSection topic={previewTopic} />
        </TabsContent>
        <TabsContent value="task">
          <PracticeSection topic={previewTopic} />
        </TabsContent>
      </Tabs>
    </div>
  );
}

function TopicEditor() {
  const params = useParams<{ topicId: string }>();
  const topicId = params.topicId ? Number.parseInt(params.topicId, 10) : null;
  const isNew = topicId === null;
  const navigate = useNavigate();
  const location = useLocation();
  const draft = (location.state as { topicData?: TopicInput } | null)?.topicData;

  const [loading, setLoading] = useState(!isNew);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);

  const {
    control,
    register,
    handleSubmit,
    reset,
    getValues,
    formState: { errors, isSubmitting },
  } = useForm<TopicFormValues>({
    resolver: zodResolver(topicFormSchema),
    defaultValues: draft ? topicToForm(draft) : emptyTopicForm,
  });

  useEffect(() => {
    if (isNew) return;
    let active = true;
    api
      .getTopics()
      .then((course) => {
        if (!active) return;
        const topic = course.topics.find((t) => t.topic_id === topicId);
        if (topic) reset(topicToForm(topic));
        else setLoadError(`There is no topic ${topicId}.`);
      })
      .catch((error: unknown) => {
        if (active)
          setLoadError(error instanceof ApiError ? error.message : 'Could not load the topic.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [isNew, topicId, reset]);

  const onSubmit = async (values: TopicFormValues) => {
    setSaveError(null);
    try {
      const topic = formToTopic(values);
      const saved =
        topicId === null ? await api.createTopic(topic) : await api.updateTopic(topicId, topic);
      navigate('/admin', {
        state: { message: `Saved "${saved.topic.topic_name}" (topic ${saved.topic.topic_id}).` },
      });
    } catch (error) {
      if (error instanceof ApiError && error.details.length > 0) {
        const fields = error.details.map((d) => d.loc.join('.')).join(', ');
        setSaveError(`The server rejected the topic: check ${fields}.`);
      } else {
        setSaveError(error instanceof ApiError ? error.message : 'Saving failed.');
      }
    }
  };

  const errorCount = Object.keys(errors).length;
  const sectionProps = { control, register, errors };

  if (loading) return <p className="text-muted">Loading topic…</p>;
  if (loadError) {
    return (
      <p role="alert" className="rounded-xl bg-accent-soft px-4 py-3 font-semibold">
        {loadError}
      </p>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-6">
      <DocumentTitle title={isNew ? 'Admin: new topic' : `Admin: edit topic ${topicId}`} />
      <PageHeader
        titleLang="en"
        title={isNew ? 'New topic' : `Edit topic ${topicId}`}
        description={
          draft ? 'Drafted by the AI assistant. Check every line before saving.' : undefined
        }
      />

      {(errorCount > 0 || saveError) && (
        <div role="alert" className="rounded-xl bg-accent-soft px-4 py-3 font-semibold">
          {saveError ?? 'Some fields need attention. They are marked below.'}
        </div>
      )}

      <Tabs defaultValue="edit" className="flex flex-col">
        <TabsList aria-label="Editor views">
          <TabsTrigger value="edit">Edit</TabsTrigger>
          <TabsTrigger value="preview">Preview</TabsTrigger>
        </TabsList>

        <TabsContent
          value="edit"
          forceMount
          className="flex flex-col gap-6 data-[state=inactive]:hidden"
        >
          <FormSection title="Basics">
            <div className="grid gap-4 md:grid-cols-2">
              <TextField
                label="Topic name (Irish)"
                lang="ga"
                {...register('topic_name')}
                error={errors.topic_name?.message}
              />
              <TextField label="Description (English)" {...register('topic_desc')} />
            </div>
          </FormSection>

          <PhraseFields {...sectionProps} />
          <VocabularyFields {...sectionProps} />

          <FormSection title="Grammar rule">
            <TextField
              label="Title"
              {...register('grammar_rule.title')}
              error={errors.grammar_rule?.title?.message}
            />
            <TextAreaField label="Explanation" rows={4} {...register('grammar_rule.explanation')} />
            <TextListFields
              {...sectionProps}
              name="grammar_rule.examples"
              itemLabel="Example"
              addLabel="Add example"
            />
          </FormSection>

          <FormSection title="Pronunciation notes">
            <TextListFields
              {...sectionProps}
              name="pronunciation_notes"
              itemLabel="Note"
              addLabel="Add note"
            />
          </FormSection>

          <FormSection title="Practice task">
            <TextAreaField label="Instruction" rows={2} {...register('mini_task.instruction')} />
            <TextListFields
              {...sectionProps}
              name="mini_task.prompts"
              itemLabel="Prompt"
              addLabel="Add prompt"
            />
          </FormSection>
        </TabsContent>

        <TabsContent value="preview">
          <TopicPreview getValues={getValues} topicId={topicId ?? 0} />
        </TabsContent>
      </Tabs>

      <div className="sticky bottom-0 -mx-4 flex flex-wrap justify-end gap-3 border-t border-line bg-bg/95 px-4 py-4 backdrop-blur sm:-mx-6 sm:px-6">
        <Button variant="ghost" onClick={() => navigate('/admin')}>
          Cancel
        </Button>
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Saving…' : isNew ? 'Create topic' : 'Save changes'}
        </Button>
      </div>
    </form>
  );
}

export default TopicEditor;
