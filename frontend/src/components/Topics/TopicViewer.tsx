import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router';
import { loadTopic } from '../../content/topics';
import type { Topic } from '../../content/schema';
import { Button, ButtonLink } from '../ui/Button';
import { Card } from '../ui/Card';
import { Chip } from '../ui/Chip';
import { PageHeader } from '../ui/PageHeader';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/Tabs';

const LAST_TOPIC_ID = 20;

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

function TopicViewer() {
  const params = useParams<{ topicId: string }>();
  const topicId = Number.parseInt(params.topicId ?? '', 10);
  const [topicData, setTopicData] = useState<Topic | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    loadTopic(topicId)
      .then((topic) => {
        if (!active) return;
        setTopicData(topic ?? null);
        if (!topic) console.error('Topic not found');
      })
      .catch((error: unknown) => console.error('Error loading topic:', error))
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [topicId]);

  if (loading) {
    return <p className="text-muted">Loading topic...</p>;
  }

  if (!topicData) {
    return (
      <div className="flex flex-col gap-4">
        <BackLink />
        <p className="text-lg">Topic not found</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <BackLink />
      <PageHeader
        eyebrow={`Topic ${topicData.topic_id}`}
        title={topicData.topic_name}
        description={topicData.topic_desc}
      />

      <Tabs defaultValue="phrases" className="flex flex-col">
        <TabsList aria-label="Topic sections">
          <TabsTrigger value="phrases">Phrases</TabsTrigger>
          <TabsTrigger value="vocabulary">Vocabulary</TabsTrigger>
          <TabsTrigger value="grammar">Grammar</TabsTrigger>
          <TabsTrigger value="task">Practice</TabsTrigger>
        </TabsList>

        <TabsContent value="phrases">
          <SectionIntro title="Core Phrases" intro="Learn these essential phrases by heart." />
          <ul className="grid gap-4 md:grid-cols-2">
            {topicData.core_phrases.map((phrase, index) => (
              <li key={index}>
                <Card as="article" padding="sm" className="flex h-full flex-col gap-1 p-5">
                  <p lang="ga" className="font-display text-2xl leading-snug font-bold">
                    {phrase.irish}
                  </p>
                  <p>{phrase.english}</p>
                  {phrase.pronunciation_tip && (
                    <p className="text-sm text-muted">
                      Say it:{' '}
                      <span className="font-semibold text-ink">{phrase.pronunciation_tip}</span>
                    </p>
                  )}
                </Card>
              </li>
            ))}
          </ul>

          {topicData.pronunciation_notes.length > 0 && (
            <Card
              as="section"
              aria-labelledby="pronunciation-tips"
              className="mt-6 bg-primary-soft shadow-none"
            >
              <h3 id="pronunciation-tips" className="mb-2 font-display text-xl font-bold">
                Pronunciation Tips
              </h3>
              <ul className="list-disc space-y-1 pl-5">
                {topicData.pronunciation_notes.map((note, index) => (
                  <li key={index}>{note}</li>
                ))}
              </ul>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="vocabulary">
          <SectionIntro title="Vocabulary" intro="Key words to learn." />
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {topicData.vocabulary.map((word, index) => (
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
        </TabsContent>

        <TabsContent value="grammar">
          <SectionIntro title="Grammar Rule" />
          <Card className="flex flex-col gap-4">
            <h3 className="font-display text-xl font-bold">{topicData.grammar_rule.title}</h3>
            <p className="leading-relaxed">{topicData.grammar_rule.explanation}</p>
            <div>
              <h4 className="mb-2 font-semibold">Examples</h4>
              <ul className="flex flex-wrap gap-2">
                {topicData.grammar_rule.examples.map((example, index) => (
                  <li key={index}>
                    <Chip>{example}</Chip>
                  </li>
                ))}
              </ul>
            </div>
          </Card>
        </TabsContent>

        <TabsContent value="task">
          <SectionIntro title="Practice Task" />
          <Card className="flex flex-col gap-4">
            <p className="text-lg">{topicData.mini_task.instruction}</p>
            <ol className="flex flex-col gap-2">
              {topicData.mini_task.prompts.map((prompt, index) => (
                <li key={index} className="flex gap-3 rounded-xl bg-bg p-3">
                  <span className="font-semibold text-primary">{index + 1}.</span>
                  <span>{prompt}</span>
                </li>
              ))}
            </ol>
            <div className="flex flex-wrap gap-3">
              <Button variant="secondary">Record Response</Button>
              <Button variant="secondary">Write Response</Button>
            </div>
          </Card>
        </TabsContent>
      </Tabs>

      <nav aria-label="Topics" className="flex flex-wrap gap-3 border-t border-line pt-6">
        {topicId > 1 && (
          <ButtonLink to={`/topici/${topicId - 1}`} variant="secondary">
            ← Previous Topic
          </ButtonLink>
        )}
        <ButtonLink to="/topici" variant="ghost">
          All Topics
        </ButtonLink>
        {topicId < LAST_TOPIC_ID && (
          <ButtonLink to={`/topici/${topicId + 1}`} className="ml-auto">
            Next Topic →
          </ButtonLink>
        )}
      </nav>
    </div>
  );
}

export default TopicViewer;
