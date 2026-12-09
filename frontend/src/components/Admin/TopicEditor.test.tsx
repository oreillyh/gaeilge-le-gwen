import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { mockApi, signIn } from '../../test/mockApi';
import { sampleCourse, sampleTopic } from '../../test/sampleTopic';
import { renderApp } from '../../test/renderApp';

beforeEach(() => signIn());
afterEach(() => {
  vi.unstubAllGlobals();
  sessionStorage.clear();
});

// The body the API receives: the topic without its id (the URL carries it)
const topicBody = Object.fromEntries(
  Object.entries(sampleTopic).filter(([key]) => key !== 'topic_id'),
);

describe('Topic editor', () => {
  it('loads a topic, saves the edited version and returns to the list', async () => {
    const api = mockApi({
      'GET /admin/topics': () => ({ body: sampleCourse }),
      'PUT /admin/topics/3': (body) => ({
        body: { success: true, topic: { ...(body as object), topic_id: 3 } },
      }),
    });
    await renderApp('/admin/topics/3/edit');
    const name = await screen.findByLabelText('Topic name (Irish)');
    expect(name).toHaveValue('Mise & tusa');

    await userEvent.clear(name);
    await userEvent.type(name, 'Mise agus tusa');
    await userEvent.click(screen.getByRole('button', { name: 'Save changes' }));

    expect(await screen.findByText('Saved "Mise agus tusa" (topic 3).')).toBeVisible();
    const put = api.calls.find((c) => c.method === 'PUT');
    expect(put?.body).toEqual({ ...topicBody, topic_name: 'Mise agus tusa' });
  });

  it('shows what is missing instead of saving an incomplete topic', async () => {
    const api = mockApi({});
    await renderApp('/admin/topics/new');
    await userEvent.click(await screen.findByRole('button', { name: 'Create topic' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Some fields need attention');
    expect(screen.getByLabelText('Topic name (Irish)')).toHaveAttribute('aria-invalid', 'true');
    expect(screen.getByText('Give the topic a name')).toBeVisible();
    expect(screen.getAllByText('Add the Irish')).toHaveLength(2);
    expect(api.calls).toHaveLength(0);
  });

  it('adds and removes list items', async () => {
    mockApi({});
    await renderApp('/admin/topics/new');
    const phrases = await screen.findByRole('region', { name: 'Core phrases' });
    expect(within(phrases).getByRole('button', { name: 'Remove phrase 1' })).toBeDisabled();
    await userEvent.click(within(phrases).getByRole('button', { name: 'Add phrase' }));
    expect(within(phrases).getByLabelText('Phrase 2 (Irish)')).toBeVisible();
    await userEvent.click(within(phrases).getByRole('button', { name: 'Remove phrase 2' }));
    expect(within(phrases).queryByLabelText('Phrase 2 (Irish)')).not.toBeInTheDocument();
  });

  it('previews the topic with the learner components', async () => {
    mockApi({ 'GET /admin/topics': () => ({ body: sampleCourse }) });
    await renderApp('/admin/topics/3/edit');
    await screen.findByLabelText('Topic name (Irish)');
    await userEvent.click(screen.getByRole('tab', { name: 'Preview' }));
    expect(screen.getByRole('heading', { level: 1, name: 'Mise & tusa' })).toBeVisible();
    expect(screen.getByRole('region', { name: 'Phrase flashcards' })).toHaveTextContent(
      'Is mise Gwen.',
    );
  });

  it('previews edits made since the page loaded', async () => {
    mockApi({ 'GET /admin/topics': () => ({ body: sampleCourse }) });
    await renderApp('/admin/topics/3/edit');
    const name = await screen.findByLabelText('Topic name (Irish)');
    await userEvent.clear(name);
    await userEvent.type(name, 'Mise agus tusa');
    await userEvent.click(screen.getByRole('tab', { name: 'Preview' }));
    expect(screen.getByRole('heading', { level: 1, name: 'Mise agus tusa' })).toBeVisible();
  });

  it('starts from an AI draft passed from the assistant', async () => {
    mockApi({
      'POST /admin/ai/generate-topic': () => ({
        body: { success: true, topic: { ...topicBody, topic_name: 'Na Séasúir' } },
      }),
    });
    await renderApp('/admin/ai');
    await userEvent.click(await screen.findByRole('radio', { name: 'Draft a topic' }));
    await userEvent.type(screen.getByLabelText('Describe the topic'), 'The seasons');
    await userEvent.click(screen.getByRole('button', { name: 'Draft topic' }));
    await userEvent.click(await screen.findByRole('button', { name: 'Review and edit' }));

    expect(await screen.findByLabelText('Topic name (Irish)')).toHaveValue('Na Séasúir');
    expect(
      screen.getByText('Drafted by the AI assistant. Check every line before saving.'),
    ).toBeVisible();
  });
});
