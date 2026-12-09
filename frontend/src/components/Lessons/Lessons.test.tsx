import { screen, within } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import { resetProgressCache } from '../../progress/progressStore';
import { renderApp } from '../../test/renderApp';

beforeEach(() => {
  localStorage.clear();
  resetProgressCache();
});

describe('Aiseanna page', () => {
  it('links each lesson to the topic that teaches it', async () => {
    await renderApp('/aiseanna');
    expect(screen.getByRole('link', { name: 'Start: Tá/Níl + feelings' })).toHaveAttribute(
      'href',
      '/topici/5',
    );
  });

  it('counts a lesson as done when its topic is learned', async () => {
    localStorage.setItem('gaeilge-le-gwen.progress.v1', JSON.stringify({ learnedTopicIds: [5] }));
    await renderApp('/aiseanna');
    const unit2 = screen.getByRole('region', { name: /Tá & Níl/ });
    expect(within(unit2).getByText('3 of 3 done')).toBeVisible();
    expect(within(unit2).getAllByRole('link', { name: /^Review/ })).toHaveLength(3);
    const unit1 = screen.getByRole('region', { name: /Dia duit/ });
    expect(within(unit1).getByText('0 of 3 done')).toBeVisible();
  });
});
