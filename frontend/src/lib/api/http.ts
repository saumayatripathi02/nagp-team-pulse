export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
    public details?: unknown,
  ) {
    super(message);
  }
}

export const API_URLS = {
  identity: import.meta.env.VITE_IDENTITY_URL || 'http://localhost:4001',
  habit: import.meta.env.VITE_HABIT_URL || 'http://localhost:4002',
  challenge: import.meta.env.VITE_CHALLENGE_URL || 'http://localhost:4003',
  event: import.meta.env.VITE_EVENT_URL || 'http://localhost:4004',
  insight: import.meta.env.VITE_INSIGHT_URL || 'http://localhost:4005',
  notification: import.meta.env.VITE_NOTIFICATION_URL || 'http://localhost:4006',
  recommendation: import.meta.env.VITE_RECOMMENDATION_URL || 'http://localhost:4007',
};

let onUnauthorized: (() => void) | null = null;
export function setUnauthorizedHandler(fn: () => void) {
  onUnauthorized = fn;
}

export async function request<T>(
  baseUrl: string,
  path: string,
  options: RequestInit & { token?: string | null } = {},
): Promise<T> {
  const { token, headers, ...rest } = options;
  const res = await fetch(`${baseUrl}${path}`, {
    ...rest,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...headers,
    },
  });

  if (res.status === 204) return undefined as T;

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    if (res.status === 401 && token && onUnauthorized) onUnauthorized();
    throw new ApiError(res.status, data.error || `Request failed (${res.status})`, data.details);
  }
  return data as T;
}
