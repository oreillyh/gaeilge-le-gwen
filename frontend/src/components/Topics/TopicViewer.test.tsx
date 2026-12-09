import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import { findTopic } from '../../content/topics';
import { resetProgressCache } from '../../progress/progressStore';
import { renderApp } from '../../test/renderApp';

beforeEach(() => {
  localStorage.clear();
  resetProgressCache();
});

const flashcards = (noun: string) => screen.getByRole('region', { name: `${noun} flashcards` });

describe('Topic page', () => {
  it('shows the topic with its first phrase on a flashcard and all phrases listed', async () => {
    const topic = findTopic(5)!;
    await renderApp('/topici/5');
    expect(screen.getByRole('heading', { level: 1, name: topic.topic_name })).toBeVisible();
    expect(within(flashcards('Phrase')).getByText(topic.core_phrases[0]!.irish)).toBeVisible();
    const list = screen.getByRole('list', { name: 'All phrases' });
    expect(within(list).getAllByRole('listitem')).toHaveLength(topic.core_phrases.length);
  });

  it('reveals the English on a flashcard and moves to the next card', async () => {
    const topic = findTopic(5)!;
    await renderApp('/topici/5');
    const card = flashcards('Phrase');
    expect(within(card).queryByText(topic.core_phrases[0]!.english)).not.toBeInTheDocument();

    await userEvent.click(within(card).getByRole('button', { name: 'Show English' }));
    expect(within(card).getByText(topic.core_phrases[0]!.english)).toBeVisible();
    expect(within(card).getByRole('button', { name: 'Hide English' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );

    await userEvent.click(within(card).getByRole('button', { name: 'Next phrase →' }));
    expect(within(card).getByText(topic.core_phrases[1]!.irish)).toBeVisible();
    expect(within(card).getByText(`Phrase 2 of ${topic.core_phrases.length}`)).toBeVisible();
    // A new card starts with the English hidden again
    expect(within(card).queryByText(topic.core_phrases[1]!.english)).not.toBeInTheDocument();
  });

  it('gives each section its own address', async () => {
    const topic = findTopic(5)!;
    await renderApp('/topici/5/focloir');
    expect(screen.getByRole('tab', { name: 'Vocabulary' })).toHaveAttribute(
      'aria-selected',
      'true',
    );
    expect(within(flashcards('Word')).getByText(topic.vocabulary[0]!.irish)).toBeVisible();
  });

  it('switches sections by tab', async () => {
    await renderApp('/topici/5');
    await userEvent.click(screen.getByRole('tab', { name: 'Grammar' }));
    expect(screen.getByRole('tab', { name: 'Grammar' })).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByRole('heading', { level: 2, name: 'Grammar Rule' })).toBeVisible();
  });

  it('falls back to the phrases for an unknown section address', async () => {
    await renderApp('/topici/5/nonsense');
    expect(screen.getByRole('tab', { name: 'Phrases' })).toHaveAttribute('aria-selected', 'true');
  });

  it('moves focus with the arrow keys and switches section with Enter', async () => {
    await renderApp('/topici/5');
    await userEvent.click(screen.getByRole('tab', { name: 'Phrases' }));
    await userEvent.keyboard('{ArrowRight}');
    const vocabulary = screen.getByRole('tab', { name: 'Vocabulary' });
    expect(vocabulary).toHaveFocus();
    expect(vocabulary).toHaveAttribute('aria-selected', 'false');
    await userEvent.keyboard('{Enter}');
    expect(vocabulary).toHaveAttribute('aria-selected', 'true');
  });

  it('marks Irish text as Irish for screen readers', async () => {
    const topic = findTopic(5)!;
    await renderApp('/topici/5');
    expect(screen.getByRole('heading', { level: 1, name: topic.topic_name })).toHaveAttribute(
      'lang',
      'ga',
    );
    expect(within(flashcards('Phrase')).getByText(topic.core_phrases[0]!.irish)).toHaveAttribute(
      'lang',
      'ga',
    );
  });

  it('links to the neighbouring topics by name', async () => {
    const [previous, next] = [findTopic(4)!, findTopic(6)!];
    await renderApp('/topici/5');
    const nav = screen.getByRole('navigation', { name: 'Topics' });
    expect(within(nav).getByRole('link', { name: `← ${previous.topic_name}` })).toHaveAttribute(
      'href',
      '/topici/4',
    );
    expect(within(nav).getByRole('link', { name: `${next.topic_name} →` })).toHaveAttribute(
      'href',
      '/topici/6',
    );
  });

  it('has no Next link on the last topic', async () => {
    await renderApp('/topici/20');
    const nav = screen.getByRole('navigation', { name: 'Topics' });
    expect(within(nav).queryByRole('link', { name: /→$/ })).not.toBeInTheDocument();
  });

  it('marks a topic as learned and remembers it', async () => {
    await renderApp('/topici/5');
    await userEvent.click(screen.getByRole('button', { name: 'Mark as learned' }));
    expect(screen.getByRole('button', { name: 'Learned' })).toHaveAttribute('aria-pressed', 'true');
    expect(JSON.parse(localStorage.getItem('gaeilge-le-gwen.progress.v1')!)).toEqual({
      learnedTopicIds: [5],
    });

    await userEvent.click(screen.getByRole('button', { name: 'Learned' }));
    expect(screen.getByRole('button', { name: 'Mark as learned' })).toHaveAttribute(
      'aria-pressed',
      'false',
    );
  });

  it('says so when the topic does not exist', async () => {
    await renderApp('/topici/9999');
    expect(screen.getByRole('heading', { level: 1, name: 'Topic not found' })).toBeVisible();
  });
});
