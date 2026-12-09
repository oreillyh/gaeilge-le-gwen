import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import { loadCourse } from '../../content/topics';
import { resetProgressCache } from '../../progress/progressStore';
import { renderApp } from '../../test/renderApp';

beforeEach(() => {
  localStorage.clear();
  resetProgressCache();
});

describe('Topics page', () => {
  it('lists a Start link for every topic in the course content', async () => {
    await renderApp('/topici');
    const course = await loadCourse();
    expect(screen.getAllByRole('link', { name: /^Tosaigh/ })).toHaveLength(course.topics.length);
  });

  it('uses topic names from the content and names them in Start links', async () => {
    await renderApp('/topici');
    expect(screen.getByRole('link', { name: 'Tosaigh: Tá / Níl / An bhfuil?' })).toHaveAttribute(
      'href',
      '/topici/5',
    );
  });

  it('groups topics into sets', async () => {
    await renderApp('/topici');
    const coreSet = screen.getByRole('region', { name: /Croí-abairtí/ });
    expect(within(coreSet).getAllByRole('article')).toHaveLength(5);
  });

  it('opens a topic when its Start link is followed', async () => {
    await renderApp('/');
    const [firstStart] = screen.getAllByRole('link', { name: /^Tosaigh/ });
    await userEvent.click(firstStart!);
    expect(
      await screen.findByRole('heading', { level: 1, name: 'Fuaimeanna & Litriú' }),
    ).toBeInTheDocument();
  });

  it('shows learned topics and overall progress', async () => {
    localStorage.setItem(
      'gaeilge-le-gwen.progress.v1',
      JSON.stringify({ learnedTopicIds: [1, 5] }),
    );
    await renderApp('/topici');
    const course = await loadCourse();
    const main = screen.getByRole('main');
    expect(within(main).getByText(`2 of ${course.topics.length} topics learned`)).toBeVisible();
    expect(within(main).getAllByText('Learned')).toHaveLength(2);
    expect(
      screen.getByRole('link', { name: 'Athbhreithniú: Tá / Níl / An bhfuil?' }),
    ).toBeVisible();
  });
});
