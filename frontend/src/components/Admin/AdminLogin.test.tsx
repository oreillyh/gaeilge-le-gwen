import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { renderApp } from '../../test/renderApp';

function mockLoginResponse(body: unknown) {
  const fetchMock = vi.fn().mockResolvedValue({ json: () => Promise.resolve(body) });
  vi.stubGlobal('fetch', fetchMock);
  return fetchMock;
}

describe('Admin login', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    localStorage.clear();
  });

  it('shows an error when the password is rejected', async () => {
    const fetchMock = mockLoginResponse({ error: 'Invalid password' });
    await renderApp('/admin/login');
    await userEvent.type(screen.getByLabelText('Password'), 'wrong');
    await userEvent.click(screen.getByRole('button', { name: 'Login' }));

    expect(await screen.findByText('Invalid password')).toBeVisible();
    expect(fetchMock).toHaveBeenCalledWith(
      'http://localhost:5001/api/admin/login',
      expect.objectContaining({ method: 'POST', body: JSON.stringify({ password: 'wrong' }) }),
    );
  });

  it('stores the token and opens the dashboard when the password is accepted', async () => {
    mockLoginResponse({ success: true, token: 'test-token', topics: [] });
    await renderApp('/admin/login');
    await userEvent.type(screen.getByLabelText('Password'), 'right');
    await userEvent.click(screen.getByRole('button', { name: 'Login' }));

    expect(await screen.findByRole('heading', { name: 'Content Management' })).toBeVisible();
    expect(localStorage.getItem('admin_token')).toBe('test-token');
  });
});
