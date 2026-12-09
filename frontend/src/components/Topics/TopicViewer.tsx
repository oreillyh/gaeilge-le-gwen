import { useState } from 'react';
import { Link, Navigate, useNavigate, useParams } from 'react-router';
import { useOrderedTopics } from '../../content/useCourse';
import type { Topic } from '../../content/schema';
import { cn } from '../../lib/cn';
import { useProgress } from '../../progress/useProgress';
import { Button, ButtonLink } from '../ui/Button';
import { Card } from '../ui/Card';
import { Chip } from '../ui/Chip';
import { Flashcards } from '../ui/Flashcards';
import { LearnedBadge } from '../ui/LearnedBadge';
import { PageHeader } from '../ui/PageHeader';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/Tabs';

/** Section slugs used in the URL, e.g. /topici/5/focloir */
const SECTIONS = [
  { slug: 'abairti', label: 'Phrases' },
  { slug: 'focloir', label: 'Vocabulary' },
  { slug: 'gramadach', label: 'Grammar' },
  { slug: 'cleachtadh', label: 'Practice' },
] as const;

type SectionSlug = (typeof SECTIONS)[number]['slug'];
const DEFAULT_SECTION: SectionSlug = 'abairti';

function isSection(value: string | undefined): value is SectionSlug {
  return SECTIONS.some((section) => section.slug === value);
}

function SectionIntro({ title, intro }: { title: string; intro?: string }) {
  return (
    <div className="mb-4 flex flex-col gap-1">
      <h2 className="font-display text-2xl font-bold">{title}</h2>
      {intro && <p className="text-muted">{intro}</p>}
    </div>
  );
}

function BackLink() {
  return (
    <Link
      to="/topici"
      className="self-start rounded font-semibold text-primary underline-offset-4 hover:underline"
    >
      ← <span lang="ga">Topicí</span>
    </Link>
  );
}

function PhrasesSection({ topic }: { topic: Topic }) {
  const [current, setCurrent] = useState(0);
  return (
    <>
      <SectionIntro
        title="Core Phrases"
        intro="Read the Irish, say it aloud, then check the English."
      />
      <div className="grid gap-6 lg:grid-cols-[1.3fr_1fr]">
        <Flashcards
          noun="Phrase"
          onIndexChange={setCurrent}
          className="lg:sticky lg:top-24 lg:self-start"
          cards={topic.core_phrases.map((phrase) => ({
            irish: phrase.irish,
            english: phrase.english,
            hint: phrase.pronunciation_tip,
          }))}
        />
        <ul aria-label="All phrases" className="flex flex-col gap-3">
          {topic.core_phrases.map((phrase, index) => (
            <li key={index}>
              <Card
                padding="sm"
                className={cn('flex flex-col gap-0.5', index === current && 'ring-2 ring-primary')}
              >
                <p lang="ga" className="text-lg font-semibold">
                  {phrase.irish}
                </p>
                <p className="text-muted">{phrase.english}</p>
              </Card>
            </li>
          ))}
        </ul>
      </div>

      {topic.pronunciation_notes.length > 0 && (
        <Card
          as="section"
          aria-labelledby="pronunciation-tips"
          className="mt-6 bg-primary-soft shadow-none"
        >
          <h3 id="pronunciation-tips" className="mb-2 font-display text-xl font-bold">
            Pronunciation Tips
          </h3>
          <ul className="list-disc space-y-1 pl-5">
            {topic.pronunciation_notes.map((note, index) => (
              <li key={index}>{note}</li>
            ))}
          </ul>
        </Card>
      )}
    </>
  );
}

function VocabularySection({ topic }: { topic: Topic }) {
  return (
    <>
      <SectionIntro title="Vocabulary" intro="Key words to learn. Test yourself with the cards." />
      <div className="flex flex-col gap-6">
        <Flashcards
          noun="Word"
          cards={topic.vocabulary.map((word) => ({
            irish: word.irish,
            english: word.english,
            hint: word.pronunciation,
          }))}
        />
        <ul aria-label="All words" className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {topic.vocabulary.map((word, index) => (
            <li key={index}>
              <Card padding="sm" className="flex h-full flex-col gap-0.5">
                <p lang="ga" className="text-lg font-semibold">
                  {word.irish}
                </p>
                <p>{word.english}</p>
                {word.pronunciation && <p className="text-sm text-muted">{word.pronunciation}</p>}
              </Card>
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}

function GrammarSection({ topic }: { topic: Topic }) {
  return (
    <>
      <SectionIntro title="Grammar Rule" />
      <Card className="flex flex-col gap-4">
        <h3 className="font-display text-xl font-bold">{topic.grammar_rule.title}</h3>
        <p className="leading-relaxed">{topic.grammar_rule.explanation}</p>
        <div>
          <h4 className="mb-2 font-semibold">Examples</h4>
          <ul className="flex flex-wrap gap-2">
            {topic.grammar_rule.examples.map((example, index) => (
              <li key={index}>
                <Chip>{example}</Chip>
              </li>
            ))}
          </ul>
        </div>
      </Card>
    </>
  );
}

function PracticeSection({ topic }: { topic: Topic }) {
  return (
    <>
      <SectionIntro title="Practice Task" intro="Answer aloud or on paper." />
      <Card className="flex flex-col gap-4">
        <p className="text-lg">{topic.mini_task.instruction}</p>
        <ol className="flex flex-col gap-2">
          {topic.mini_task.prompts.map((prompt, index) => (
            <li key={index} className="flex gap-3 rounded-xl bg-bg p-3">
              <span className="font-semibold text-primary">{index + 1}.</span>
              <span>{prompt}</span>
            </li>
          ))}
        </ol>
      </Card>
    </>
  );
}

function TopicViewer() {
  const params = useParams<{ topicId: string; section?: string }>();
  const navigate = useNavigate();
  const topics = useOrderedTopics();
  const { isLearned, setTopicLearned } = useProgress();

  const topicId = Number.parseInt(params.topicId ?? '', 10);
  const position = topics.findIndex((topic) => topic.topic_id === topicId);
  const topic = topics[position];

  if (!topic) {
    return (
      <div className="flex flex-col gap-4">
        <BackLink />
        <h1 className="font-display text-3xl font-bold">Topic not found</h1>
        <p className="text-muted">There is no topic {params.topicId}. Pick one from the list.</p>
      </div>
    );
  }

  if (params.section !== undefined && !isSection(params.section)) {
    return <Navigate to={`/topici/${topic.topic_id}`} replace />;
  }

  const section: SectionSlug = params.section ?? DEFAULT_SECTION;
  const previous = topics[position - 1];
  const next = topics[position + 1];
  const learned = isLearned(topic.topic_id);

  const changeSection = (value: string) => {
    if (!isSection(value)) return;
    navigate(
      value === DEFAULT_SECTION
        ? `/topici/${topic.topic_id}`
        : `/topici/${topic.topic_id}/${value}`,
    );
  };

  return (
    // key: reset flashcards and highlights when moving to another topic
    <div key={topic.topic_id} className="flex flex-col gap-6">
      <BackLink />
      <PageHeader
        eyebrow={`Topic ${topic.topic_id}`}
        title={topic.topic_name}
        description={topic.topic_desc}
      >
        {learned && (
          <div className="mt-2">
            <LearnedBadge />
          </div>
        )}
      </PageHeader>

      <Tabs value={section} onValueChange={changeSection} className="flex flex-col">
        <TabsList aria-label="Topic sections">
          {SECTIONS.map(({ slug, label }) => (
            <TabsTrigger key={slug} value={slug}>
              {label}
            </TabsTrigger>
          ))}
        </TabsList>
        <TabsContent value="abairti">
          <PhrasesSection topic={topic} />
        </TabsContent>
        <TabsContent value="focloir">
          <VocabularySection topic={topic} />
        </TabsContent>
        <TabsContent value="gramadach">
          <GrammarSection topic={topic} />
        </TabsContent>
        <TabsContent value="cleachtadh">
          <PracticeSection topic={topic} />
        </TabsContent>
      </Tabs>

      <Card className="flex flex-wrap items-center justify-between gap-4 bg-primary-soft shadow-none">
        <p>
          {learned
            ? 'You have marked this topic as learned.'
            : 'Know these phrases and words? Mark the topic as learned.'}
        </p>
        <Button
          variant={learned ? 'secondary' : 'primary'}
          aria-pressed={learned}
          onClick={() => setTopicLearned(topic.topic_id, !learned)}
        >
          {learned ? 'Learned' : 'Mark as learned'}
        </Button>
      </Card>

      <nav aria-label="Topics" className="flex flex-wrap gap-3 border-t border-line pt-6">
        {previous && (
          <ButtonLink to={`/topici/${previous.topic_id}`} variant="secondary">
            ← <span lang="ga">{previous.topic_name}</span>
          </ButtonLink>
        )}
        <ButtonLink to="/topici" variant="ghost">
          All Topics
        </ButtonLink>
        {next && (
          <ButtonLink to={`/topici/${next.topic_id}`} className="ml-auto">
            <span lang="ga">{next.topic_name}</span> →
          </ButtonLink>
        )}
      </nav>
    </div>
  );
}

export default TopicViewer;
