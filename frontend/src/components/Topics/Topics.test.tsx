import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { loadCourse } from '../../content/topics';
import { renderApp } from '../../test/renderApp';

describe('Topics page', () => {
  it('lists a Start link for every topic in the course content', async () => {
    renderApp('/topici');
    const course = await loadCourse();
    expect(screen.getAllByRole('link', { name: /^Tosaigh/ })).toHaveLength(course.topics.length);
  });

  it('names the topic in each Start link for screen readers', () => {
    renderApp('/topici');
    expect(screen.getByRole('link', { name: 'Tosaigh: Tá / Níl / An bhfuil?' })).toHaveAttribute(
      'href',
      '/topici/5',
    );
  });

  it('opens a topic when its Start link is followed', async () => {
    renderApp('/');
    const [firstStart] = screen.getAllByRole('link', { name: /^Tosaigh/ });
    await userEvent.click(firstStart!);
    expect(
      await screen.findByRole('heading', { level: 1, name: 'Fuaimeanna & Litriú' }),
    ).toBeInTheDocument();
  });
});
