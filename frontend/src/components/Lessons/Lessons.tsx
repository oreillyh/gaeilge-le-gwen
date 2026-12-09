import { Button } from '../ui/Button';
import { Card } from '../ui/Card';
import { PageHeader } from '../ui/PageHeader';

interface Lesson {
  id: number;
  title: string;
  completed: boolean;
}

interface Unit {
  id: number;
  title: string;
  lessons: Lesson[];
  checkpoint: string;
}

const units: Unit[] = [
  {
    id: 1,
    title: 'Dia duit — Meeting People',
    lessons: [
      { id: 1, title: 'Greetings + "Conas atá tú?"', completed: false },
      { id: 2, title: 'Names: "Is mise…" / "Cad is ainm duit?"', completed: false },
      { id: 3, title: 'Where from: "Is as … mé"', completed: false },
    ],
    checkpoint: '8-question quiz + 30s intro recording',
  },
  {
    id: 2,
    title: 'Tá & Níl — States and Location',
    lessons: [
      { id: 4, title: 'Tá/Níl + feelings', completed: false },
      { id: 5, title: '"Cá bhfuil…?" locations', completed: false },
      { id: 6, title: 'Short dialogue: meeting + how you are', completed: false },
    ],
    checkpoint: 'Role-play (audio prompts)',
  },
  {
    id: 3,
    title: 'Agam — Possession',
    lessons: [
      { id: 7, title: '"Tá … agam" (I have)', completed: false },
      { id: 8, title: 'Family basics', completed: false },
      { id: 9, title: '"An bhfuil … agat?" Q&A', completed: false },
    ],
    checkpoint: '"Tell me 5 things you have" recording',
  },
];

function Lessons() {
  return (
    <div className="flex flex-col gap-8">
      <PageHeader title="Aiseanna" description="Structured learning paths and resources" />

      <ol className="flex flex-col gap-6">
        {units.map((unit) => (
          <li key={unit.id}>
            <Card as="section" aria-labelledby={`unit-${unit.id}`} className="flex flex-col gap-4">
              <div className="flex flex-col gap-1">
                <p className="text-sm font-semibold text-accent-strong">Unit {unit.id}</p>
                <h2 id={`unit-${unit.id}`} className="font-display text-2xl font-bold">
                  {unit.title}
                </h2>
              </div>

              <ol className="flex flex-col gap-2">
                {unit.lessons.map((lesson) => (
                  <li
                    key={lesson.id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-bg p-3 pl-4"
                  >
                    <span className="flex items-center gap-3">
                      <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary-soft text-sm font-bold text-primary-strong">
                        L{lesson.id % 3 || 3}
                      </span>
                      <span>{lesson.title}</span>
                    </span>
                    <Button
                      variant={lesson.completed ? 'secondary' : 'primary'}
                      className="min-h-11"
                    >
                      {lesson.completed ? 'Review' : 'Start'}
                    </Button>
                  </li>
                ))}
              </ol>

              <p className="rounded-xl bg-accent-soft p-3 pl-4">
                <span className="font-semibold">Checkpoint:</span> {unit.checkpoint}
              </p>
            </Card>
          </li>
        ))}
      </ol>

      <Card className="bg-primary-soft shadow-none">
        <h2 className="font-display text-xl font-bold">Course Level: A0 → A1</h2>
        <p className="text-muted">Complete beginner to elementary Irish</p>
      </Card>
    </div>
  );
}

export default Lessons;
