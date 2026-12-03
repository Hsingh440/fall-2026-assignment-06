import type { Article, ArticleInput, Comment, CommentInput } from '../types';

const API_BASE_URL =
  import.meta.env.VITE_API_URL?.replace(/\/$/, '') || 'http://localhost:8080';

export class ApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...init?.headers,
    },
  });

  if (!response.ok) {
    let message = `Request failed (${response.status})`;
    const contentType = response.headers.get('content-type') ?? '';
    if (contentType.includes('application/json')) {
      try {
        const data = (await response.json()) as { error?: string };
        if (data?.error) {
          message = data.error;
        }
      } catch {
        // Fall back to default message if JSON parsing fails
      }
    } else if (response.statusText) {
      message = response.statusText;
    }
    throw new ApiError(message, response.status);
  }

  return (await response.json()) as T;
}

export function fetchArticles(titleContains?: string): Promise<Article[]> {
  const trimmed = titleContains?.trim();
  const query = trimmed
    ? `?title_contains=${encodeURIComponent(trimmed)}`
    : '';
  return request<Article[]>(`/articles${query}`);
}

export function fetchArticle(articleId: number): Promise<Article> {
  return request<Article>(`/articles/${articleId}`);
}

export function createArticle(input: ArticleInput): Promise<Article> {
  return request<Article>('/articles', {
    method: 'POST',
    body: JSON.stringify(input),
  });
}

export function updateArticle(
  articleId: number,
  input: ArticleInput,
): Promise<Article> {
  return request<Article>(`/articles/${articleId}`, {
    method: 'PUT',
    body: JSON.stringify(input),
  });
}

export function deleteArticle(articleId: number): Promise<Article> {
  return request<Article>(`/articles/${articleId}`, {
    method: 'DELETE',
  });
}

export function fetchComments(articleId: number): Promise<Comment[]> {
  return request<Comment[]>(`/articles/${articleId}/comments`);
}

export function createComment(
  articleId: number,
  input: CommentInput,
): Promise<Comment> {
  return request<Comment>(`/articles/${articleId}/comments`, {
    method: 'POST',
    body: JSON.stringify(input),
  });
}

export function updateComment(
  articleId: number,
  commentId: number,
  input: CommentInput,
): Promise<Comment> {
  return request<Comment>(`/articles/${articleId}/comments/${commentId}`, {
    method: 'PUT',
    body: JSON.stringify(input),
  });
}

export function deleteComment(
  articleId: number,
  commentId: number,
): Promise<Comment> {
  return request<Comment>(`/articles/${articleId}/comments/${commentId}`, {
    method: 'DELETE',
  });
}
