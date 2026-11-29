import { API_URLS, request } from './http';
import type { Category } from './habit';

export interface DailyPoint {
  date: string;
  completions: number;
  totalValue: number;
  activeMemberCount?: number;
  activeTeamCount?: number;
}

export interface ActivityBreakdown {
  activityType: string;
  completions: number;
  totalValue: number;
}

export interface InsightSummary {
  teamId?: string;
  range: { from: string; to: string };
  totalCompletions: number;
  totalValue: number;
  activeMemberCount?: number;
  activeTeamCount?: number;
  byActivityType: ActivityBreakdown[];
  dailyTrend: DailyPoint[];
}

export interface InsightParams {
  from?: string;
  to?: string;
  activityType?: Category;
}

const base = API_URLS.insight;

function qs(params?: InsightParams) {
  const q = new URLSearchParams();
  if (params?.from) q.set('from', params.from);
  if (params?.to) q.set('to', params.to);
  if (params?.activityType) q.set('activityType', params.activityType);
  const s = q.toString();
  return s ? `?${s}` : '';
}

export const insightApi = {
  personal: (token: string, params?: InsightParams) =>
    request<InsightSummary>(base, `/insights/me${qs(params)}`, { token }),
  team: (token: string, params?: InsightParams) =>
    request<InsightSummary>(base, `/insights/team${qs(params)}`, { token }),
  org: (token: string, params?: InsightParams) =>
    request<InsightSummary>(base, `/insights/org${qs(params)}`, { token }),
};
