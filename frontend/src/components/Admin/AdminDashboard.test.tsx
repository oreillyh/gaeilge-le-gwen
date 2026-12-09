import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { mockApi, signIn } from '../../test/mockApi';
import { sampleTopic } from '../../test/sampleTopic';
import { renderApp } from '../../test/renderApp';

const second = {
  ...sampleTopic,
  topic_id: 4,
  topic_name: 'Uimhreacha & Am',
  topic_desc: 'Numbers & Time',
};
const course = { course_name: 'Test', total_topics: 2, topics: [second, sampleTopic] };

beforeEach(() => signIn());
afterEach(() => {
  vi.unstubAllGlobals();
  sessionStorage.clear();
});

describe('Admin dashboard', () => {
  it('lists topics in order and filters them by search', async () => {
    mockApi({ 'GET /admin/topics': () => ({ body: course }) });
    await renderApp('/admin');
    const list = await screen.findByRole('list', { name: 'Topics' });
    const names = within(list)
      .getAllByRole('heading')
      .map((h) => h.textContent);
    expect(names).toEqual(['Mise & tusa', 'Uimhreacha & Am']);

    await userEvent.type(screen.getByLabelText('Search topics'), 'numbers');
    expect(
      within(list)
        .getAllByRole('heading')
        .map((h) => h.textContent),
    ).toEqual(['Uimhreacha & Am']);
    expect(screen.getByText('1 of 2 topics')).toBeVisible();
  });

  it('deletes a topic only after confirming', async () => {
    const api = mockApi({
      'GET /admin/topics': () => ({ body: course }),
      'DELETE /admin/topics/3': () => ({ body: { success: true } }),
    });
    await renderApp('/admin');
    await userEvent.click(await screen.findByRole('button', { name: 'Delete Mise & tusa' }));

    const dialog = screen.getByRole('alertdialog', { name: 'Delete this topic?' });
    await userEvent.click(within(dialog).getByRole('button', { name: 'Cancel' }));
    expect(api.calls.some((c) => c.method === 'DELETE')).toBe(false);

    await userEvent.click(screen.getByRole('button', { name: 'Delete Mise & tusa' }));
    await userEvent.click(screen.getByRole('button', { name: 'Delete topic' }));
    expect(await screen.findByText('Deleted "Mise & tusa".')).toBeVisible();
    expect(screen.queryByRole('heading', { name: 'Mise & tusa' })).not.toBeInTheDocument();
  });

  it('links to the editor for each topic', async () => {
    mockApi({ 'GET /admin/topics': () => ({ body: course }) });
    await renderApp('/admin');
    expect(await screen.findByRole('link', { name: 'Edit Mise & tusa' })).toHaveAttribute(
      'href',
      '/admin/topics/3/edit',
    );
  });
});
