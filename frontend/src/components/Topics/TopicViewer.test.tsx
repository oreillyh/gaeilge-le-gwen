import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { loadTopic } from '../../content/topics';
import { renderApp } from '../../test/renderApp';

describe('Topic page', () => {
  it('shows the topic and its core phrases', async () => {
    const topic = (await loadTopic(5))!;
    renderApp('/topici/5');
    expect(await screen.findByRole('heading', { level: 1, name: topic.topic_name })).toBeVisible();
    expect(screen.getByText(topic.core_phrases[0]!.irish)).toBeVisible();
  });

  it('switches to the vocabulary section', async () => {
    const topic = (await loadTopic(5))!;
    renderApp('/topici/5');
    await userEvent.click(await screen.findByRole('button', { name: /Vocabulary/ }));
    expect(screen.getByRole('heading', { level: 2, name: 'Vocabulary' })).toBeVisible();
    expect(screen.getByText(topic.vocabulary[0]!.irish)).toBeVisible();
  });

  it('says so when the topic does not exist', async () => {
    renderApp('/topici/9999');
    expect(await screen.findByText('Topic not found')).toBeVisible();
  });
});
