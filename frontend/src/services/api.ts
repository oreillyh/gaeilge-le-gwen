import type { Course, Topic } from '../content/schema';

export const API_BASE: string = import.meta.env.VITE_API_URL ?? 'http://localhost:5001/api';

/** A topic as sent to the admin API; the server assigns topic_id on create. */
export type TopicInput = Omit<Topic, 'topic_id'> & { topic_id?: number };

export interface ApiError {
  error?: string;
}

export interface MutationResponse extends ApiError {
  success?: boolean;
  topic?: Topic;
}

export interface ChatResponse extends ApiError {
  response?: string;
  usage?: { prompt_tokens: number; completion_tokens: number; total_tokens: number };
}

export interface GenerateTopicResponse extends ApiError {
  success?: boolean;
  topic?: TopicInput;
}

class ApiService {
  private readonly baseUrl = API_BASE;

  private getAuthHeaders(): HeadersInit {
    const token = localStorage.getItem('admin_token');
    return {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` }),
    };
  }

  private async request<T>(path: string, init?: RequestInit): Promise<T> {
    const response = await fetch(`${this.baseUrl}${path}`, init);
    return (await response.json()) as T;
  }

  // Public endpoints
  getTopics() {
    return this.request<Course>('/topics');
  }

  getTopic(id: number) {
    return this.request<Topic & ApiError>(`/topics/${id}`);
  }

  // Admin endpoints
  adminGetTopics() {
    return this.request<Course & ApiError>('/admin/topics', { headers: this.getAuthHeaders() });
  }

  createTopic(topicData: TopicInput) {
    return this.request<MutationResponse>('/admin/topics', {
      method: 'POST',
      headers: this.getAuthHeaders(),
      body: JSON.stringify(topicData),
    });
  }

  updateTopic(id: number, topicData: Topic) {
    return this.request<MutationResponse>(`/admin/topics/${id}`, {
      method: 'PUT',
      headers: this.getAuthHeaders(),
      body: JSON.stringify(topicData),
    });
  }

  deleteTopic(id: number) {
    return this.request<MutationResponse>(`/admin/topics/${id}`, {
      method: 'DELETE',
      headers: this.getAuthHeaders(),
    });
  }

  // AI endpoints
  aiChat(message: string, context = '') {
    return this.request<ChatResponse>('/admin/ai/chat', {
      method: 'POST',
      headers: this.getAuthHeaders(),
      body: JSON.stringify({ message, context }),
    });
  }

  aiGenerateTopic(request: string) {
    return this.request<GenerateTopicResponse>('/admin/ai/generate-topic', {
      method: 'POST',
      headers: this.getAuthHeaders(),
      body: JSON.stringify({ request }),
    });
  }
}

const apiService = new ApiService();

export default apiService;
