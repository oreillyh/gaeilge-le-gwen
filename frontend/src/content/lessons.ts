/**
 * Aiseanna learning path (from COURSE_DESIGN.md). Each lesson links to the
 * topic that teaches it; a lesson counts as done when that topic is learned.
 */
export interface LessonDefinition {
  id: number;
  title: string;
  topicId: number;
}

export interface UnitDefinition {
  id: number;
  title: string;
  lessons: LessonDefinition[];
  checkpoint: string;
}

export const units: UnitDefinition[] = [
  {
    id: 1,
    title: 'Dia duit — Meeting People',
    lessons: [
      { id: 1, title: 'Greetings + "Conas atá tú?"', topicId: 2 },
      { id: 2, title: 'Names: "Is mise…" / "Cad is ainm duit?"', topicId: 3 },
      { id: 3, title: 'Where from: "Is as … mé"', topicId: 3 },
    ],
    checkpoint: '8-question quiz + 30s intro recording',
  },
  {
    id: 2,
    title: 'Tá & Níl — States and Location',
    lessons: [
      { id: 4, title: 'Tá/Níl + feelings', topicId: 5 },
      { id: 5, title: '"Cá bhfuil…?" locations', topicId: 5 },
      { id: 6, title: 'Short dialogue: meeting + how you are', topicId: 5 },
    ],
    checkpoint: 'Role-play (audio prompts)',
  },
  {
    id: 3,
    title: 'Agam — Possession',
    lessons: [
      { id: 7, title: '"Tá … agam" (I have)', topicId: 7 },
      { id: 8, title: 'Family basics', topicId: 7 },
      { id: 9, title: '"An bhfuil … agat?" Q&A', topicId: 7 },
    ],
    checkpoint: '"Tell me 5 things you have" recording',
  },
];
