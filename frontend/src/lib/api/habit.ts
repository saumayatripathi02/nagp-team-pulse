import { API_URLS, request } from './http';

export const CATEGORIES = ['steps', 'hydration', 'meditation', 'exercise', 'sleep', 'nutrition', 'other'] as const;
export type Category = (typeof CATEGORIES)[number];
export type Visibility = 'private' | 'team';
export type Frequency = 'daily' | 'weekly';

export interface Habit {
  id: string;
  ownerId: string;
  teamId: string | null;
  title: string;
  description: string | null;
  category: Category;
  visibility: Visibility;
  frequency: Frequency;
  targetValue: number | null;
  unit: string | null;
  daysOfWeek: number[];
  isArchived: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateHabitInput {
  title: string;
  description?: string;
  category: Category;
  visibility: Visibility;
  frequency: Frequency;
  targetValue?: number;
  unit?: string;
  daysOfWeek?: number[];
}

const base = API_URLS.habit;

export const habitApi = {
  list: (token: string, params?: { category?: Category; visibility?: Visibility; archived?: boolean }) => {
    const q = new URLSearchParams();
    if (params?.category) q.set('category', params.category);
    if (params?.visibility) q.set('visibility', params.visibility);
    if (params?.archived) q.set('archived', 'true');
    const qs = q.toString();
    return request<Habit[]>(base, `/habits${qs ? `?${qs}` : ''}`, { token });
  },

  create: (token: string, payload: CreateHabitInput) =>
    request<Habit>(base, '/habits', {
      method: 'POST',
      token,
      body: JSON.stringify(payload),
    }),

  archive: (token: string, id: string) =>
    request<void>(base, `/habits/${id}`, {
      method: 'DELETE',
      token,
    }),
};
