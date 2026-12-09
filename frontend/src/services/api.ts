import type { Course, Topic } from '../content/schema';

export const API_BASE: string = import.meta.env.VITE_API_URL ?? 'http://localhost:5001/api';

/** sessionStorage key for the admin login token (cleared when the browser tab closes). */
export const TOKEN_STORAGE_KEY = 'gaeilge-le-gwen.admin-token';

/** Fired on window when the API rejects the token, so the app can log out. */
export const UNAUTHORIZED_EVENT = 'gaeilge-le-gwen:admin-unauthorized';

/** A topic as sent to the admin API; the server assigns topic_id on create. */
export type TopicInput = Omit<Topic, 'topic_id'> & { topic_id?: number };

export interface ValidationDetail {
  loc: (string | number)[];
  msg: string;
}

export class ApiError extends Error {
  readonly status: number;
  readonly details: ValidationDetail[];

  constructor(status: number, message: string, details: ValidationDetail[] = []) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.details = details;
  }
}

export interface LoginResponse {
  success: true;
  token: string;
  expires_in: number;
}

export interface ChatResponse {
  response: string;
  usage: { prompt_tokens: number; completion_tokens: number; total_tokens: number };
}

export function getStoredToken(): string | null {
  try {
    return sessionStorage.getItem(TOKEN_STORAGE_KEY);
  } catch {
    return null;
  }
}

async function request<T>(path: string, init: RequestInit = {}, auth = true): Promise<T> {
  const headers = new Headers(init.headers);
  if (init.body !== undefined) headers.set('Content-Type', 'application/json');
  const token = auth ? getStoredToken() : null;
  if (token) headers.set('Authorization', `Bearer ${token}`);

  let response: Response;
  try {
    response = await fetch(`${API_BASE}${path}`, { ...init, headers });
  } catch {
    throw new ApiError(0, 'Could not reach the admin server. Is the backend running?');
  }

  const body = (await response.json().catch(() => ({}))) as {
    error?: string;
    details?: ValidationDetail[];
  };

  if (!response.ok) {
    if (response.status === 401 && auth) {
      window.dispatchEvent(new Event(UNAUTHORIZED_EVENT));
    }
    throw new ApiError(
      response.status,
      body.error ?? `Request failed (${response.status})`,
      body.details,
    );
  }
  return body as T;
}

const json = (value: unknown) => JSON.stringify(value);

const api = {
  login: (password: string) =>
    request<LoginResponse>('/admin/login', { method: 'POST', body: json({ password }) }, false),

  getTopics: () => request<Course>('/admin/topics'),

  createTopic: (topic: TopicInput) =>
    request<{ topic: Topic }>('/admin/topics', { method: 'POST', body: json(topic) }),

  updateTopic: (id: number, topic: TopicInput) =>
    request<{ topic: Topic }>(`/admin/topics/${id}`, { method: 'PUT', body: json(topic) }),

  deleteTopic: (id: number) => request<unknown>(`/admin/topics/${id}`, { method: 'DELETE' }),

  aiChat: (message: string, context = '') =>
    request<ChatResponse>('/admin/ai/chat', { method: 'POST', body: json({ message, context }) }),

  aiGenerateTopic: (topicRequest: string) =>
    request<{ topic: TopicInput }>('/admin/ai/generate-topic', {
      method: 'POST',
      body: json({ request: topicRequest }),
    }),
};

export default api;
