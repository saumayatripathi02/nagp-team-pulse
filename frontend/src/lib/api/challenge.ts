import { API_URLS, request } from './http';
import type { Category } from './habit';

export const CHALLENGE_STATUSES = ['upcoming', 'active', 'completed', 'cancelled'] as const;
export type ChallengeStatus = (typeof CHALLENGE_STATUSES)[number];
export type ChallengeMetric = 'count' | 'minutes' | 'steps';
export type ChallengeScope = 'company' | 'team';

export interface Challenge {
  id: string;
  title: string;
  description: string | null;
  activityType: Category;
  metric: ChallengeMetric;
  targetValue: number | null;
  scope: ChallengeScope;
  teamId: string | null;
  startDate: string;
  endDate: string;
  status: ChallengeStatus;
  createdBy: string;
  participantCount: number;
  joined: boolean;
}

export interface LeaderboardEntry {
  rank: number;
  userId: string;
  displayName: string;
  teamId: string | null;
  score: number;
}

export interface UserBadge {
  id: string;
  code: string;
  name: string;
  description: string | null;
  awardedAt: string;
}

export interface CreateChallengeInput {
  title: string;
  description?: string;
  activityType: Category;
  metric: ChallengeMetric;
  targetValue?: number;
  scope: ChallengeScope;
  startDate: string;
  endDate: string;
}

const base = API_URLS.challenge;

export const challengeApi = {
  list: (
    token: string,
    params?: { status?: ChallengeStatus; activityType?: Category; from?: string; to?: string },
  ) => {
    const q = new URLSearchParams();
    if (params?.status) q.set('status', params.status);
    if (params?.activityType) q.set('activityType', params.activityType);
    if (params?.from) q.set('from', params.from);
    if (params?.to) q.set('to', params.to);
    const qs = q.toString();
    return request<Challenge[]>(base, `/challenges${qs ? `?${qs}` : ''}`, { token });
  },

  get: (token: string, id: string) => request<Challenge>(base, `/challenges/${id}`, { token }),

  create: (token: string, payload: CreateChallengeInput) =>
    request<Challenge>(base, '/challenges', {
      method: 'POST',
      token,
      body: JSON.stringify(payload),
    }),

  join: (token: string, id: string) =>
    request<Challenge>(base, `/challenges/${id}/join`, { method: 'POST', token }),

  leave: (token: string, id: string) =>
    request<void>(base, `/challenges/${id}/join`, { method: 'DELETE', token }),

  leaderboard: (token: string, id: string) =>
    request<LeaderboardEntry[]>(base, `/challenges/${id}/leaderboard`, { token }),

  myBadges: (token: string) => request<UserBadge[]>(base, '/users/me/badges', { token }),
};
