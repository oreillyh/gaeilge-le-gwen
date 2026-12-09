import { useState } from 'react';
import type { Topic } from '../../content/schema';
import { cn } from '../../lib/cn';
import { Card } from '../ui/Card';
import { Chip } from '../ui/Chip';
import { Flashcards } from '../ui/Flashcards';

/** The four sections of a topic, shared by the topic page and the admin preview. */

function SectionIntro({ title, intro }: { title: string; intro?: string }) {
  return (
    <div className="mb-4 flex flex-col gap-1">
      <h2 className="font-display text-2xl font-bold">{title}</h2>
      {intro && <p className="text-muted">{intro}</p>}
    </div>
  );
}

export function PhrasesSection({ topic }: { topic: Topic }) {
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

export function VocabularySection({ topic }: { topic: Topic }) {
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

export function GrammarSection({ topic }: { topic: Topic }) {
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

export function PracticeSection({ topic }: { topic: Topic }) {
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
