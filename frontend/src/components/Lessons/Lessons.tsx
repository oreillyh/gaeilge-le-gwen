import { units } from '../../content/lessons';
import { useOrderedTopics } from '../../content/useCourse';
import { useProgress } from '../../progress/useProgress';
import { ButtonLink } from '../ui/Button';
import { Card } from '../ui/Card';
import { PageHeader } from '../ui/PageHeader';
import { DocumentTitle } from '../ui/DocumentTitle';
import { ProgressBar } from '../ui/ProgressBar';

function Lessons() {
  const topics = useOrderedTopics();
  const { isLearned } = useProgress();
  const topicName = (topicId: number) =>
    topics.find((topic) => topic.topic_id === topicId)?.topic_name ?? `Topic ${topicId}`;

  return (
    <div className="flex flex-col gap-8">
      <DocumentTitle title="Aiseanna" />
      <PageHeader
        title="Aiseanna"
        description="A learning path through the topics. A lesson is done when its topic is learned."
      />

      <ol className="flex flex-col gap-6">
        {units.map((unit) => {
          const done = unit.lessons.filter((lesson) => isLearned(lesson.topicId)).length;
          return (
            <li key={unit.id}>
              <Card
                as="section"
                aria-labelledby={`unit-${unit.id}`}
                className="flex flex-col gap-4"
              >
                <div className="flex flex-col gap-1">
                  <p className="text-sm font-semibold text-accent-strong">Unit {unit.id}</p>
                  <h2 id={`unit-${unit.id}`} className="font-display text-2xl font-bold">
                    {unit.title}
                  </h2>
                  <div className="mt-1 flex max-w-xs items-center gap-3">
                    <ProgressBar
                      value={done}
                      max={unit.lessons.length}
                      label={`Unit ${unit.id} lessons done`}
                      className="flex-1"
                    />
                    <span className="text-sm text-muted">
                      {done} of {unit.lessons.length} done
                    </span>
                  </div>
                </div>

                <ol className="flex flex-col gap-2">
                  {unit.lessons.map((lesson, index) => {
                    const lessonDone = isLearned(lesson.topicId);
                    return (
                      <li
                        key={lesson.id}
                        className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-bg p-3 pl-4"
                      >
                        <span className="flex items-center gap-3">
                          <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary-soft text-sm font-bold text-primary-strong">
                            L{index + 1}
                          </span>
                          <span className="flex flex-col">
                            <span>{lesson.title}</span>
                            <span className="text-sm text-muted">
                              Topic: <span lang="ga">{topicName(lesson.topicId)}</span>
                              {lessonDone && ' · Done'}
                            </span>
                          </span>
                        </span>
                        <ButtonLink
                          to={`/topici/${lesson.topicId}`}
                          variant={lessonDone ? 'secondary' : 'primary'}
                          className="min-h-11"
                        >
                          {lessonDone ? 'Review' : 'Start'}
                          <span className="sr-only">: {lesson.title}</span>
                        </ButtonLink>
                      </li>
                    );
                  })}
                </ol>

                <p className="rounded-xl bg-accent-soft p-3 pl-4">
                  <span className="font-semibold">Checkpoint:</span> {unit.checkpoint}
                </p>
              </Card>
            </li>
          );
        })}
      </ol>

      <Card className="bg-primary-soft shadow-none">
        <h2 className="font-display text-xl font-bold">Course Level: A0 → A1</h2>
        <p className="text-muted">Complete beginner to elementary Irish</p>
      </Card>
    </div>
  );
}

export default Lessons;
