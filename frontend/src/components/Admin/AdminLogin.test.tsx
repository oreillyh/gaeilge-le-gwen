import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { TOKEN_KEY, mockApi, signIn } from '../../test/mockApi';
import { sampleCourse } from '../../test/sampleTopic';
import { renderApp } from '../../test/renderApp';

afterEach(() => {
  vi.unstubAllGlobals();
  sessionStorage.clear();
});

describe('Admin login', () => {
  it('shows the server error when the password is rejected', async () => {
    const api = mockApi({
      'POST /admin/login': () => ({ status: 401, body: { error: 'Invalid password' } }),
    });
    await renderApp('/admin/login');
    await userEvent.type(await screen.findByLabelText('Password'), 'wrong');
    await userEvent.click(screen.getByRole('button', { name: 'Log in' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Invalid password');
    expect(api.calls[0]).toMatchObject({
      method: 'POST',
      path: '/admin/login',
      body: { password: 'wrong' },
    });
    expect(sessionStorage.getItem(TOKEN_KEY)).toBeNull();
  });

  it('keeps the token for this browser session and opens the dashboard', async () => {
    mockApi({
      'POST /admin/login': () => ({
        body: { success: true, token: 'signed-token', expires_in: 3600 },
      }),
      'GET /admin/topics': () => ({ body: sampleCourse }),
    });
    await renderApp('/admin/login');
    await userEvent.type(await screen.findByLabelText('Password'), 'right');
    await userEvent.click(screen.getByRole('button', { name: 'Log in' }));

    expect(await screen.findByRole('heading', { level: 1, name: 'Topics' })).toBeVisible();
    expect(sessionStorage.getItem(TOKEN_KEY)).toBe('signed-token');
    expect(localStorage.getItem(TOKEN_KEY)).toBeNull();
  });

  it('says so when the backend is not running', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Failed to fetch')));
    await renderApp('/admin/login');
    await userEvent.type(await screen.findByLabelText('Password'), 'x');
    await userEvent.click(screen.getByRole('button', { name: 'Log in' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Could not reach the admin server');
  });
});

describe('Admin access', () => {
  it('sends visitors without a session to the login page', async () => {
    mockApi({});
    await renderApp('/admin');
    expect(await screen.findByRole('heading', { name: 'Admin login' })).toBeVisible();
  });

  it('sends the token with requests and logs out when it expires', async () => {
    signIn('expired-token');
    const api = mockApi({
      'GET /admin/topics': () => ({ status: 401, body: { error: 'Your session has expired.' } }),
    });
    await renderApp('/admin');
    expect(await screen.findByRole('heading', { name: 'Admin login' })).toBeVisible();
    expect(api.calls[0]?.auth).toBe('Bearer expired-token');
    expect(sessionStorage.getItem(TOKEN_KEY)).toBeNull();
  });

  it('redirects old admin addresses', async () => {
    signIn();
    mockApi({ 'GET /admin/topics': () => ({ body: sampleCourse }) });
    await renderApp('/admin/dashboard');
    expect(await screen.findByRole('heading', { level: 1, name: 'Topics' })).toBeVisible();
  });
});
