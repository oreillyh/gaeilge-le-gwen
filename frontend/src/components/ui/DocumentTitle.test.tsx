import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import html from '../../../index.html?raw';
import { renderApp } from '../../test/renderApp';

describe('page titles', () => {
  it.each([
    ['/topici', 'Topicí · Gaeilge le Gwen'],
    ['/topici/5', 'Tá / Níl / An bhfuil? (Phrases) · Gaeilge le Gwen'],
    ['/topici/5/focloir', 'Tá / Níl / An bhfuil? (Vocabulary) · Gaeilge le Gwen'],
    ['/aiseanna', 'Aiseanna · Gaeilge le Gwen'],
    ['/no-such-page', 'Page not found · Gaeilge le Gwen'],
  ])('%s is titled "%s"', async (path, title) => {
    await renderApp(path);
    expect(document.title).toBe(title);
  });

  it('updates the title when the section changes', async () => {
    await renderApp('/topici/5');
    await userEvent.click(screen.getByRole('tab', { name: 'Grammar' }));
    expect(document.title).toBe('Tá / Níl / An bhfuil? (Grammar) · Gaeilge le Gwen');
  });
});

describe('index.html', () => {
  it('declares English as the page language (Irish passages carry lang="ga")', () => {
    expect(html).toContain('<html lang="en">');
  });

  it('links a favicon', () => {
    expect(html).toContain('<link rel="icon" href="/favicon.svg"');
  });
});
