import { OTHER_SET, topicSets } from '../../content/topicSets';
import { useOrderedTopics } from '../../content/useCourse';
import type { Topic } from '../../content/schema';
import { useProgress } from '../../progress/useProgress';
import { ButtonLink } from '../ui/Button';
import { Card } from '../ui/Card';
import { LearnedBadge } from '../ui/LearnedBadge';
import { PageHeader } from '../ui/PageHeader';
import { DocumentTitle } from '../ui/DocumentTitle';
import { ProgressBar } from '../ui/ProgressBar';

interface TopicGroup {
  title: string;
  english: string;
  topics: Topic[];
}

function groupTopics(topics: Topic[]): TopicGroup[] {
  const byId = new Map(topics.map((topic) => [topic.topic_id, topic]));
  const placed = new Set<number>();
  const groups: TopicGroup[] = topicSets.map((set) => ({
    title: set.title,
    english: set.english,
    topics: set.topicIds.flatMap((id) => {
      const topic = byId.get(id);
      if (!topic) return [];
      placed.add(id);
      return [topic];
    }),
  }));
  const others = topics.filter((topic) => !placed.has(topic.topic_id));
  groups.push({ ...OTHER_SET, topics: others });
  return groups.filter((group) => group.topics.length > 0);
}

function Topics() {
  const topics = useOrderedTopics();
  const { isLearned } = useProgress();
  const learnedCount = topics.filter((topic) => isLearned(topic.topic_id)).length;

  return (
    <div className="flex flex-col gap-10">
      <DocumentTitle title="Topicí" />
      <PageHeader title="Topicí" description="Browse topics and practise by theme">
        <div className="mt-3 flex max-w-sm flex-col gap-2">
          <p className="text-sm text-muted">
            {learnedCount} of {topics.length} topics learned
          </p>
          <ProgressBar value={learnedCount} max={topics.length} label="Topics learned" />
        </div>
      </PageHeader>

      {groupTopics(topics).map((group) => {
        const headingId = `set-${group.title.replace(/\W+/g, '-').toLowerCase()}`;
        return (
          <section key={group.title} aria-labelledby={headingId} className="flex flex-col gap-4">
            <h2 id={headingId} className="font-display text-2xl font-bold">
              <span lang="ga">{group.title}</span>{' '}
              <span className="font-sans text-lg font-normal text-muted">· {group.english}</span>
            </h2>
            <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {group.topics.map((topic) => (
                <li key={topic.topic_id}>
                  <Card as="article" padding="sm" className="flex h-full flex-col gap-1 p-5">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm font-semibold text-muted">Topic {topic.topic_id}</p>
                      {isLearned(topic.topic_id) && <LearnedBadge />}
                    </div>
                    <h3 lang="ga" className="text-lg leading-snug font-semibold">
                      {topic.topic_name}
                    </h3>
                    <p className="text-muted">{topic.topic_desc}</p>
                    <p className="text-sm text-muted">
                      {topic.core_phrases.length} phrases · {topic.vocabulary.length} words
                    </p>
                    <ButtonLink
                      to={`/topici/${topic.topic_id}`}
                      variant={isLearned(topic.topic_id) ? 'secondary' : 'primary'}
                      className="mt-auto self-start"
                    >
                      <span lang="ga">
                        {isLearned(topic.topic_id) ? 'Athbhreithniú' : 'Tosaigh'}
                      </span>
                      <span className="sr-only">: {topic.topic_name}</span>
                    </ButtonLink>
                  </Card>
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}

export default Topics;
