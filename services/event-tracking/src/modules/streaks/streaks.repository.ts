import { PoolClient } from 'pg';
import { pool } from '../../infrastructure/database/pool';
import { calcStreaks } from './streak.calc';

export interface Streak {
  habitId: string;
  currentStreak: number;
  longestStreak: number;
  lastCompletedOn: string;
}

// A stored streak is only "current" if the last completion was today or yesterday.
const SELECT = `SELECT habit_id, current_streak, longest_streak, last_completed_on,
                       (CURRENT_DATE - last_completed_on) AS days_since
                FROM streaks WHERE user_id = $1`;

const map = (r: any): Streak => ({
  habitId: r.habit_id,
  currentStreak: r.days_since > 1 ? 0 : r.current_streak,
  longestStreak: r.longest_streak,
  lastCompletedOn: r.last_completed_on,
});

export const streaksRepository = {
  async list(userId: string): Promise<Streak[]> {
    const { rows } = await pool.query(`${SELECT} ORDER BY last_completed_on DESC`, [userId]);
    return rows.map(map);
  },

  async get(userId: string, habitId: string): Promise<Streak | null> {
    const { rows } = await pool.query(`${SELECT} AND habit_id = $2`, [userId, habitId]);
    return rows[0] ? map(rows[0]) : null;
  },

  // Recomputes from the event history, so logging, backdating and deleting all stay consistent.
  async recompute(client: PoolClient, userId: string, habitId: string) {
    const { rows } = await client.query(
      `SELECT DISTINCT occurred_on FROM activity_events
       WHERE user_id = $1 AND habit_id = $2 ORDER BY occurred_on`,
      [userId, habitId],
    );
    const result = calcStreaks(rows.map((r) => r.occurred_on as string));
    if (!result) {
      await client.query('DELETE FROM streaks WHERE user_id = $1 AND habit_id = $2', [userId, habitId]);
      return null;
    }
    await client.query(
      `INSERT INTO streaks (user_id, habit_id, current_streak, longest_streak, last_completed_on)
       VALUES ($1,$2,$3,$4,$5)
       ON CONFLICT (user_id, habit_id) DO UPDATE
         SET current_streak = EXCLUDED.current_streak,
             longest_streak = EXCLUDED.longest_streak,
             last_completed_on = EXCLUDED.last_completed_on,
             updated_at = now()`,
      [userId, habitId, result.current, result.longest, result.lastCompletedOn],
    );
    return { currentStreak: result.current, longestStreak: result.longest };
  },
};
