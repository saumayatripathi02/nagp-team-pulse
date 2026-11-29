import { pool } from '../../infrastructure/database/pool';
import { AuthUser } from '../../common/types';
import { streaksRepository } from '../streaks/streaks.repository';
import { CreateEventInput, ListEventsQuery } from './events.schema';

export interface ActivityEvent {
  id: string;
  userId: string;
  teamId: string | null;
  habitId: string | null;
  challengeId: string | null;
  activityType: string;
  value: number;
  occurredOn: string;
  note: string | null;
  clientEventId: string | null;
  createdAt: Date;
  publishedAt: Date | null;
}

export interface StreakSnapshot {
  currentStreak: number | null;
  longestStreak: number | null;
}

const map = (r: any): ActivityEvent => ({
  id: r.id,
  userId: r.user_id,
  teamId: r.team_id,
  habitId: r.habit_id,
  challengeId: r.challenge_id,
  activityType: r.activity_type,
  value: Number(r.value),
  occurredOn: r.occurred_on,
  note: r.note,
  clientEventId: r.client_event_id,
  createdAt: r.created_at,
  publishedAt: r.published_at,
});

export const eventsRepository = {
  async today(): Promise<string> {
    const { rows } = await pool.query('SELECT CURRENT_DATE::text AS today');
    return rows[0].today;
  },

  async log(user: AuthUser, d: CreateEventInput, occurredOn: string) {
    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      const inserted = await client.query(
        `INSERT INTO activity_events
          (user_id, team_id, habit_id, challenge_id, activity_type, value, occurred_on, note, client_event_id)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)
         ON CONFLICT (user_id, client_event_id) DO NOTHING RETURNING *`,
        [
          user.id,
          user.teamId,
          d.habitId ?? null,
          d.challengeId ?? null,
          d.activityType,
          d.value,
          occurredOn,
          d.note ?? null,
          d.clientEventId ?? null,
        ],
      );

      if (inserted.rows.length === 0) {
        // Duplicate retry: return the original event untouched.
        const existing = await client.query(
          'SELECT * FROM activity_events WHERE user_id = $1 AND client_event_id = $2',
          [user.id, d.clientEventId],
        );
        await client.query('COMMIT');
        const event = map(existing.rows[0]);
        const streak = event.habitId ? await streaksRepository.get(user.id, event.habitId) : null;
        return {
          event,
          duplicate: true,
          streak: { currentStreak: streak?.currentStreak ?? null, longestStreak: streak?.longestStreak ?? null },
        };
      }

      const event = map(inserted.rows[0]);
      const streak = event.habitId ? await streaksRepository.recompute(client, user.id, event.habitId) : null;
      await client.query('COMMIT');
      return {
        event,
        duplicate: false,
        streak: { currentStreak: streak?.currentStreak ?? null, longestStreak: streak?.longestStreak ?? null },
      };
    } catch (e) {
      await client.query('ROLLBACK');
      throw e;
    } finally {
      client.release();
    }
  },

  async list(userId: string, q: ListEventsQuery): Promise<ActivityEvent[]> {
    const params: unknown[] = [userId];
    let sql = 'SELECT * FROM activity_events WHERE user_id = $1';
    if (q.habitId) {
      params.push(q.habitId);
      sql += ` AND habit_id = $${params.length}`;
    }
    if (q.activityType) {
      params.push(q.activityType);
      sql += ` AND activity_type = $${params.length}`;
    }
    if (q.from) {
      params.push(q.from);
      sql += ` AND occurred_on >= $${params.length}`;
    }
    if (q.to) {
      params.push(q.to);
      sql += ` AND occurred_on <= $${params.length}`;
    }
    params.push(q.limit);
    sql += ` ORDER BY occurred_on DESC, created_at DESC LIMIT $${params.length}`;
    const { rows } = await pool.query(sql, params);
    return rows.map(map);
  },

  async findById(id: string): Promise<ActivityEvent | null> {
    const { rows } = await pool.query('SELECT * FROM activity_events WHERE id = $1', [id]);
    return rows[0] ? map(rows[0]) : null;
  },

  async delete(event: ActivityEvent): Promise<void> {
    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      await client.query('DELETE FROM activity_events WHERE id = $1', [event.id]);
      if (event.habitId) await streaksRepository.recompute(client, event.userId, event.habitId);
      await client.query('COMMIT');
    } catch (e) {
      await client.query('ROLLBACK');
      throw e;
    } finally {
      client.release();
    }
  },

  async markPublished(id: string): Promise<void> {
    await pool.query('UPDATE activity_events SET published_at = now() WHERE id = $1', [id]);
  },

  async listUnpublished(limit = 50): Promise<Array<{ event: ActivityEvent; streak: StreakSnapshot }>> {
    const { rows } = await pool.query(
      `SELECT e.*, s.current_streak, s.longest_streak
       FROM activity_events e
       LEFT JOIN streaks s ON s.user_id = e.user_id AND s.habit_id = e.habit_id
       WHERE e.published_at IS NULL ORDER BY e.created_at LIMIT $1`,
      [limit],
    );
    return rows.map((r) => ({
      event: map(r),
      streak: { currentStreak: r.current_streak ?? null, longestStreak: r.longest_streak ?? null },
    }));
  },
};
