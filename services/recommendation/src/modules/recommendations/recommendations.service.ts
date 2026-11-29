import { env } from '../../config';
import { logger } from '../../infrastructure/logger';
import {
  buildRecommendations,
  EventRecord,
  HabitRecord,
  RecommendationReport,
  StreakRecord,
} from './recommendations.engine';

async function fetchJson<T>(url: string, token: string, fallback: T): Promise<T> {
  try {
    const res = await fetch(url, {
      headers: { Authorization: `Bearer ${token}` },
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) {
      logger.warn({ url, status: res.status }, 'Upstream service returned non-OK; using fallback');
      return fallback;
    }
    return (await res.json()) as T;
  } catch (err) {
    logger.warn({ err, url }, 'Upstream service unreachable; using fallback');
    return fallback;
  }
}

export const recommendationsService = {
  async forUser(token: string, tzOffsetMinutes = 0): Promise<RecommendationReport> {
    const to = new Date().toISOString().slice(0, 10);
    const from = new Date(Date.now() - 30 * 86_400_000).toISOString().slice(0, 10);

    const eventBase = env.EVENT_SERVICE_URL.replace(/\/$/, '');
    const habitBase = env.HABIT_SERVICE_URL.replace(/\/$/, '');

    const [events, streaks, habits] = await Promise.all([
      fetchJson<EventRecord[]>(`${eventBase}/events?from=${from}&to=${to}&limit=200`, token, []),
      fetchJson<StreakRecord[]>(`${eventBase}/streaks`, token, []),
      fetchJson<HabitRecord[]>(`${habitBase}/habits`, token, []),
    ]);

    return buildRecommendations(events, streaks, habits, tzOffsetMinutes);
  },
};
