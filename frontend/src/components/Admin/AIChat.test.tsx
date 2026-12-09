import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { mockApi, signIn } from '../../test/mockApi';
import { renderApp } from '../../test/renderApp';

beforeEach(() => signIn());
afterEach(() => {
  vi.unstubAllGlobals();
  sessionStorage.clear();
});

describe('AI assistant', () => {
  it('sends chat messages with the conversation so far and shows token usage', async () => {
    let n = 0;
    const api = mockApi({
      'POST /admin/ai/chat': () => ({
        body: {
          response: `Reply ${++n}`,
          usage: { prompt_tokens: 200, completion_tokens: 50, total_tokens: 250 },
        },
      }),
    });
    await renderApp('/admin/ai');
    const box = await screen.findByLabelText('Message');
    await userEvent.type(box, 'First question{Enter}');
    expect(await screen.findByText('Reply 1')).toBeVisible();
    expect(screen.getByText('200 tokens in · 50 out')).toBeVisible();

    await userEvent.type(box, 'Second question{Enter}');
    await screen.findByText('Reply 2');
    expect(api.calls[1]?.body).toEqual({
      message: 'Second question',
      context: 'Admin: First question\n\nAssistant: Reply 1',
    });
  });

  it('shows the server error when the AI call fails', async () => {
    mockApi({
      'POST /admin/ai/chat': () => ({ status: 502, body: { error: 'Amazon Ergo request failed' } }),
    });
    await renderApp('/admin/ai');
    await userEvent.type(await screen.findByLabelText('Message'), 'Hello{Enter}');
    expect(await screen.findByText('Amazon Ergo request failed')).toBeVisible();
  });
});
