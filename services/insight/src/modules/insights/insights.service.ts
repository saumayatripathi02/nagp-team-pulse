import { badRequest } from '../../common/errors/AppError';
import { AuthUser } from '../../common/types';
import { AggregateRow, insightsRepository } from './insights.repository';
import { IngestEventInput, InsightQuery, TeamInsightQuery } from './insights.schema';

function resolveRange(q: InsightQuery): { from: string; to: string } {
  const now = new Date();
  const to = q.to ?? now.toISOString().slice(0, 10);
  const defaultFrom = new Date(now.getTime() - 29 * 86_400_000).toISOString().slice(0, 10);
  const from = q.from ?? defaultFrom;
  if (from > to) throw badRequest('from must be on or before to');
  return { from, to };
}

function summarize(rows: AggregateRow[], includeMembers: boolean, includeTeams: boolean) {
  let totalCompletions = 0;
  let totalValue = 0;
  const allUsers = new Set<string>();
  const allTeams = new Set<string>();

  const byDate = new Map<string, { completions: number; totalValue: number; users: Set<string>; teams: Set<string> }>();
  const byActivity = new Map<string, { completions: number; totalValue: number }>();

  for (const r of rows) {
    totalCompletions += r.count;
    totalValue += r.totalValue;
    r.activeUsers.forEach((u) => allUsers.add(u));
    r.activeTeams.forEach((t) => allTeams.add(t));

    const d = byDate.get(r.date) ?? { completions: 0, totalValue: 0, users: new Set(), teams: new Set() };
    d.completions += r.count;
    d.totalValue += r.totalValue;
    r.activeUsers.forEach((u) => d.users.add(u));
    r.activeTeams.forEach((t) => d.teams.add(t));
    byDate.set(r.date, d);

    const a = byActivity.get(r.activityType) ?? { completions: 0, totalValue: 0 };
    a.completions += r.count;
    a.totalValue += r.totalValue;
    byActivity.set(r.activityType, a);
  }

  // Strictly aggregate: never expose raw user IDs or team IDs in trends.
  const dailyTrend = Array.from(byDate.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([date, v]) => ({
      date,
      completions: v.completions,
      totalValue: v.totalValue,
      ...(includeMembers ? { activeMemberCount: v.users.size } : {}),
      ...(includeTeams ? { activeTeamCount: v.teams.size } : {}),
    }));

  const byActivityType = Array.from(byActivity.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([activityType, v]) => ({ activityType, ...v }));

  return {
    totalCompletions,
    totalValue,
    ...(includeMembers ? { activeMemberCount: allUsers.size } : {}),
    ...(includeTeams ? { activeTeamCount: allTeams.size } : {}),
    byActivityType,
    dailyTrend,
  };
}

export const insightsService = {
  async personal(user: AuthUser, q: InsightQuery) {
    const { from, to } = resolveRange(q);
    const rows = await insightsRepository.queryRange(`USER#${user.id}`, from, to, q.activityType);
    return { range: { from, to }, ...summarize(rows, false, false) };
  },

  async team(user: AuthUser, q: TeamInsightQuery) {
    const teamId = user.role === 'admin' ? (q.teamId ?? user.teamId) : user.teamId;
    if (!teamId) throw badRequest('No teamId available');
    const { from, to } = resolveRange(q);
    const rows = await insightsRepository.queryRange(`TEAM#${teamId}`, from, to, q.activityType);
    return { teamId, range: { from, to }, ...summarize(rows, true, false) };
  },

  async org(q: InsightQuery) {
    const { from, to } = resolveRange(q);
    const rows = await insightsRepository.queryRange('ORG#ALL', from, to, q.activityType);
    return { range: { from, to }, ...summarize(rows, true, true) };
  },

  async ingest(d: IngestEventInput) {
    await insightsRepository.ingest(d);
    return { ingested: true };
  },
};
