import { screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { renderApp } from '../../test/renderApp';

describe('App shell', () => {
  it('marks the current section in the navigation', async () => {
    await renderApp('/aiseanna');
    // Desktop top bar and phone tab bar are both in the page; CSS shows one at a time
    const navs = screen.getAllByRole('navigation', { name: 'Main' });
    expect(navs).toHaveLength(2);
    for (const nav of navs) {
      expect(within(nav).getByRole('link', { name: /Aiseanna/ })).toHaveAttribute(
        'aria-current',
        'page',
      );
      expect(within(nav).getByRole('link', { name: /Topicí/ })).not.toHaveAttribute('aria-current');
    }
  });

  it('treats the home page as the Topics section', async () => {
    await renderApp('/');
    const [topBarNav] = screen.getAllByRole('navigation', { name: 'Main' });
    expect(within(topBarNav!).getByRole('link', { name: /Topicí/ })).toHaveAttribute(
      'aria-current',
      'page',
    );
  });

  it('offers a skip link to the main content', async () => {
    await renderApp('/topici');
    expect(screen.getByRole('link', { name: 'Skip to content' })).toHaveAttribute('href', '#main');
    expect(screen.getByRole('main')).toHaveAttribute('id', 'main');
  });
});
