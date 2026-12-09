import { useState } from 'react';
import { Button } from './Button';
import { Card } from './Card';
import { cn } from '../../lib/cn';

export interface Flashcard {
  /** Irish side, shown first */
  irish: string;
  /** English side, revealed on request */
  english: string;
  /** Pronunciation guide shown under the Irish */
  hint?: string;
}

interface FlashcardsProps {
  cards: Flashcard[];
  /** Singular noun for the counter, e.g. "Phrase" or "Word" */
  noun: string;
  /** Called with the index of the card now showing */
  onIndexChange?: (index: number) => void;
  className?: string;
}

/** Self-test cards: read the Irish, try to recall the English, then reveal it. */
export function Flashcards({ cards, noun, onIndexChange, className }: FlashcardsProps) {
  const [index, setIndex] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const card = cards[index];
  if (!card) return null;

  const goTo = (next: number) => {
    const wrapped = (next + cards.length) % cards.length;
    setIndex(wrapped);
    setRevealed(false);
    onIndexChange?.(wrapped);
  };

  return (
    <Card
      as="section"
      aria-label={`${noun} flashcards`}
      padding="lg"
      className={cn('flex flex-col gap-4', className)}
    >
      <p className="text-sm text-muted" aria-live="polite">
        {noun} {index + 1} of {cards.length}
      </p>
      <p
        lang="ga"
        className="font-display text-3xl leading-tight font-bold text-balance sm:text-4xl"
      >
        {card.irish}
      </p>
      {card.hint && (
        <p className="text-muted">
          Say it: <span className="font-semibold text-ink">{card.hint}</span>
        </p>
      )}
      <div aria-live="polite">
        {revealed && (
          <p className="rounded-2xl bg-accent-soft px-4 py-3 text-xl font-semibold">
            {card.english}
          </p>
        )}
      </div>
      <div className="flex flex-wrap gap-3">
        <Button variant="secondary" aria-pressed={revealed} onClick={() => setRevealed(!revealed)}>
          {revealed ? 'Hide English' : 'Show English'}
        </Button>
        {cards.length > 1 && (
          <>
            <Button variant="ghost" onClick={() => goTo(index - 1)}>
              ← Previous
            </Button>
            <Button onClick={() => goTo(index + 1)}>Next {noun.toLowerCase()} →</Button>
          </>
        )}
      </div>
    </Card>
  );
}
