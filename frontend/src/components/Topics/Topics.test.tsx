import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { loadCourse } from '../../content/topics';
import { renderApp } from '../../test/renderApp';

describe('Topics page', () => {
  it('lists a Start button for every topic in the course content', async () => {
    renderApp('/topici');
    const course = await loadCourse();
    expect(screen.getAllByRole('button', { name: 'Tosaigh (Start)' })).toHaveLength(
      course.topics.length,
    );
  });

  it('opens a topic when its Start button is pressed', async () => {
    renderApp('/');
    const [firstStart] = screen.getAllByRole('button', { name: 'Tosaigh (Start)' });
    await userEvent.click(firstStart!);
    expect(
      await screen.findByRole('heading', { level: 1, name: 'Fuaimeanna & Litriú' }),
    ).toBeInTheDocument();
  });
});
