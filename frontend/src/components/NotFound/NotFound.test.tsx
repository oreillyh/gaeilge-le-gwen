import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { renderApp } from '../../test/renderApp';

describe('Not found page', () => {
  it('shows for an unknown address, with a way back', async () => {
    await renderApp('/no-such-page');
    expect(
      screen.getByRole('heading', { level: 1, name: 'Níor aimsíodh an leathanach' }),
    ).toBeVisible();
    expect(screen.getByRole('link', { name: 'Go to Topicí' })).toHaveAttribute('href', '/topici');
  });
});
