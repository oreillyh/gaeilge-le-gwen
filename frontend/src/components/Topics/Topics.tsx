import { ButtonLink } from '../ui/Button';
import { Card } from '../ui/Card';
import { PageHeader } from '../ui/PageHeader';

interface TopicSummary {
  id: number;
  name: string;
  desc: string;
}

interface TopicSet {
  title: string;
  topics: TopicSummary[];
}

const topicSets: TopicSet[] = [
  {
    title: 'Bunús (Foundations)',
    topics: [
      { id: 1, name: 'Fuaimeanna & Litriú', desc: 'Sounds & Spelling' },
      { id: 2, name: 'Beannachtaí & Béasaíocht', desc: 'Greetings & Manners' },
      { id: 3, name: 'Mise & tusa', desc: 'Me & You' },
      { id: 4, name: 'Uimhreacha & Am', desc: 'Numbers & Time' },
    ],
  },
  {
    title: 'Croí-abairtí (Core Patterns)',
    topics: [
      { id: 5, name: 'Tá / Níl / An bhfuil?', desc: 'States & Location' },
      { id: 6, name: 'Is / Ní / An?', desc: 'Identity & Classification' },
      { id: 7, name: 'Agam/Agat/Aige…', desc: 'Possession' },
      { id: 8, name: 'Ba mhaith liom…', desc: 'Wants & Requests' },
      { id: 9, name: 'Is maith liom…', desc: 'Likes & Dislikes' },
    ],
  },
  {
    title: 'Gníomhartha (High-frequency verbs)',
    topics: [
      { id: 10, name: 'Briathra láithreacha', desc: 'Present tense' },
      { id: 11, name: 'Briathra neamhrialta', desc: 'Irregular verbs' },
      { id: 12, name: 'Ceisteanna', desc: 'Question words' },
    ],
  },
  {
    title: 'Saol laethúil (Daily Life)',
    topics: [
      { id: 13, name: 'Sa bhaile', desc: 'At Home' },
      { id: 14, name: 'Bia & deoch', desc: 'Food & Drink' },
      { id: 15, name: 'Ag siopadóireacht', desc: 'Shopping' },
      { id: 16, name: 'Aimsir', desc: 'Weather' },
      { id: 17, name: 'Taisteal simplí', desc: 'Simple Travel' },
    ],
  },
  {
    title: 'Time & Narrative Basics',
    topics: [
      { id: 18, name: 'Aimsir chaite', desc: 'Past Tense' },
      { id: 19, name: 'Aimsir fháistineach', desc: 'Future Tense' },
      { id: 20, name: 'Nascfhocail', desc: 'Connecting Words' },
    ],
  },
];

function Topics() {
  return (
    <div className="flex flex-col gap-10">
      <PageHeader title="Topicí" description="Browse topics and practise by theme" />

      {topicSets.map((set) => (
        <section
          key={set.title}
          aria-labelledby={`set-${set.topics[0]?.id}`}
          className="flex flex-col gap-4"
        >
          <h2 id={`set-${set.topics[0]?.id}`} className="font-display text-2xl font-bold">
            {set.title}
          </h2>
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {set.topics.map((topic) => (
              <li key={topic.id}>
                <Card as="article" padding="sm" className="flex h-full flex-col gap-1 p-5">
                  <p className="text-sm font-semibold text-muted">Topic {topic.id}</p>
                  <h3 lang="ga" className="text-lg leading-snug font-semibold">
                    {topic.name}
                  </h3>
                  <p className="text-muted">{topic.desc}</p>
                  <ButtonLink to={`/topici/${topic.id}`} className="mt-3 self-start">
                    <span lang="ga">Tosaigh</span>
                    <span className="sr-only">: {topic.name}</span>
                  </ButtonLink>
                </Card>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}

export default Topics;
