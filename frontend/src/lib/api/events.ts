import { API_URLS, request } from './http';
import type { Category } from './habit';

export interface ActivityEvent {
  id: string;
  userId: string;
  teamId: string | null;
  habitId: string | null;
  challengeId: string | null;
  activityType: Category;
  value: number;
  occurredOn: string;
  note: string | null;
  createdAt: string;
  publishedAt: string | null;
  currentStreak?: number | null;
  longestStreak?: number | null;
}

export interface Streak {
  habitId: string;
  currentStreak: number;
  longestStreak: number;
  lastCompletedOn: string;
}

export interface LogEventInput {
  habitId?: string;
  challengeId?: string;
  activityType: Category;
  value?: number;
  occurredOn?: string;
  note?: string;
  clientEventId?: string;
}

const base = API_URLS.event;

export const eventsApi = {
  log: (token: string, payload: LogEventInput) =>
    request<ActivityEvent>(base, '/events', {
      method: 'POST',
      token,
      body: JSON.stringify(payload),
    }),

  list: (token: string, params?: { habitId?: string; from?: string; to?: string; limit?: number }) => {
    const q = new URLSearchParams();
    if (params?.habitId) q.set('habitId', params.habitId);
    if (params?.from) q.set('from', params.from);
    if (params?.to) q.set('to', params.to);
    if (params?.limit) q.set('limit', String(params.limit));
    const qs = q.toString();
    return request<ActivityEvent[]>(base, `/events${qs ? `?${qs}` : ''}`, { token });
  },

  remove: (token: string, id: string) =>
    request<void>(base, `/events/${id}`, {
      method: 'DELETE',
      token,
    }),

  streaks: (token: string) => request<Streak[]>(base, '/streaks', { token }),
};
