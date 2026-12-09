import { vi } from 'vitest';

type Handler = (body: unknown) => { status?: number; body: unknown };

export interface MockApi {
  fetch: ReturnType<typeof vi.fn>;
  /** Requests received, in order */
  calls: { method: string; path: string; body: unknown; auth: string | null }[];
}

/**
 * Replaces fetch with a fake admin API. Keys are "METHOD /path" (path after /api).
 * Unmatched requests get a 404.
 */
export function mockApi(routes: Record<string, Handler>): MockApi {
  const calls: MockApi['calls'] = [];
  const fetchMock = vi.fn(async (url: string, init: RequestInit = {}) => {
    const method = (init.method ?? 'GET').toUpperCase();
    const path = new URL(url).pathname.replace(/^\/api/, '');
    const body = typeof init.body === 'string' ? (JSON.parse(init.body) as unknown) : undefined;
    const auth = new Headers(init.headers).get('Authorization');
    calls.push({ method, path, body, auth });
    const handler = routes[`${method} ${path}`];
    const result = handler ? handler(body) : { status: 404, body: { error: 'Not found' } };
    const status = result.status ?? 200;
    return {
      ok: status >= 200 && status < 300,
      status,
      json: () => Promise.resolve(result.body),
    } as Response;
  });
  vi.stubGlobal('fetch', fetchMock);
  return { fetch: fetchMock, calls };
}

export const TOKEN_KEY = 'gaeilge-le-gwen.admin-token';

export function signIn(token = 'test-token') {
  sessionStorage.setItem(TOKEN_KEY, token);
}
