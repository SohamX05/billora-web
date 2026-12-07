/**
 * Fetch wrapper for the Express + MongoDB backend.
 * Set VITE_USE_MOCK_API=true only when running the UI standalone without a backend.
 */

export const USE_MOCK = import.meta.env.VITE_USE_MOCK_API === 'true';
const BASE = import.meta.env.VITE_API_BASE_URL ?? '';

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

export async function apiRequest<T>(path: string, options: RequestInit = {}): Promise<T> {
  const res = await fetch(`${BASE}/api${path}`, {
    headers: { 'Content-Type': 'application/json', ...(options.headers ?? {}) },
    credentials: 'include',
    ...options,
  });
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw new ApiError(body?.message ?? 'Something went wrong. Try again.', res.status);
  return body as T;
}

/** DEMO-ONLY: simulate network delay for mock responses. */
export const fakeDelay = (ms = 700) => new Promise((r) => setTimeout(r, ms));

/** DEMO-ONLY: random demo id like "DEMO-7F3K9Q". */
export const fakeId = (prefix: string) => `${prefix}-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
