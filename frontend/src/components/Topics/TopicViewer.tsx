import { Link, Navigate, useNavigate, useParams } from 'react-router';
import { useOrderedTopics } from '../../content/useCourse';
import { useProgress } from '../../progress/useProgress';
import { Button, ButtonLink } from '../ui/Button';
import { Card } from '../ui/Card';
import { DocumentTitle } from '../ui/DocumentTitle';
import { LearnedBadge } from '../ui/LearnedBadge';
import { PageHeader } from '../ui/PageHeader';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/Tabs';
import {
  GrammarSection,
  PhrasesSection,
  PracticeSection,
  VocabularySection,
} from './TopicSections';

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
        <DocumentTitle title="Topic not found" />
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
    const target =
      value === DEFAULT_SECTION
        ? `/topici/${topic.topic_id}`
        : `/topici/${topic.topic_id}/${value}`;
    // Radix can report one click twice (pointer-down and focus) before React re-renders,
    // so compare with the browser's current address rather than `section`; otherwise the
    // same address is added to the history twice and the back button seems to do nothing
    if (window.location.pathname === target) return;
    navigate(target);
  };

  return (
    // key: reset flashcards and highlights when moving to another topic
    <div key={topic.topic_id} className="flex flex-col gap-6">
      <DocumentTitle
        title={`${topic.topic_name} (${SECTIONS.find((s) => s.slug === section)?.label ?? 'Phrases'})`}
      />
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

      {/* Manual activation: arrow keys move focus, Enter or a click switches section.
          Each switch is a new address, so automatic activation would fill the history. */}
      <Tabs
        value={section}
        onValueChange={changeSection}
        activationMode="manual"
        className="flex flex-col"
      >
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
