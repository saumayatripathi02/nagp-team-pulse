import { pool } from '../../infrastructure/database/pool';
import { CreateHabitInput, ListHabitsQuery, UpdateHabitInput } from './habits.schema';

export interface Habit {
  id: string;
  ownerId: string;
  teamId: string | null;
  title: string;
  description: string | null;
  category: string;
  visibility: 'private' | 'team';
  frequency: 'daily' | 'weekly';
  targetValue: number | null;
  unit: string | null;
  daysOfWeek: number[];
  isArchived: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const map = (r: any): Habit => ({
  id: r.id,
  ownerId: r.owner_id,
  teamId: r.team_id,
  title: r.title,
  description: r.description,
  category: r.category,
  visibility: r.visibility,
  frequency: r.frequency,
  targetValue: r.target_value === null ? null : Number(r.target_value),
  unit: r.unit,
  daysOfWeek: r.days_of_week,
  isArchived: r.is_archived,
  createdAt: r.created_at,
  updatedAt: r.updated_at,
});

const COLUMNS: Record<keyof UpdateHabitInput, string> = {
  title: 'title',
  description: 'description',
  category: 'category',
  visibility: 'visibility',
  frequency: 'frequency',
  targetValue: 'target_value',
  unit: 'unit',
  daysOfWeek: 'days_of_week',
};

export const habitsRepository = {
  async create(ownerId: string, teamId: string | null, d: CreateHabitInput): Promise<Habit> {
    const { rows } = await pool.query(
      `INSERT INTO habits
        (owner_id, team_id, title, description, category, visibility, frequency, target_value, unit, days_of_week)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10) RETURNING *`,
      [
        ownerId,
        teamId,
        d.title,
        d.description ?? null,
        d.category,
        d.visibility,
        d.frequency,
        d.targetValue ?? null,
        d.unit ?? null,
        d.daysOfWeek,
      ],
    );
    return map(rows[0]);
  },

  async findById(id: string): Promise<Habit | null> {
    const { rows } = await pool.query('SELECT * FROM habits WHERE id = $1', [id]);
    return rows[0] ? map(rows[0]) : null;
  },

  // Only returns the user's own habits plus team-shared habits of their team.
  async listVisible(userId: string, teamId: string | null, q: ListHabitsQuery): Promise<Habit[]> {
    const params: unknown[] = [userId, teamId, q.archived === 'true'];
    let sql = `SELECT * FROM habits
               WHERE is_archived = $3
                 AND (owner_id = $1 OR (visibility = 'team' AND team_id = $2))`;
    if (q.category) {
      params.push(q.category);
      sql += ` AND category = $${params.length}`;
    }
    if (q.visibility) {
      params.push(q.visibility);
      sql += ` AND visibility = $${params.length}`;
    }
    sql += ' ORDER BY created_at DESC';
    const { rows } = await pool.query(sql, params);
    return rows.map(map);
  },

  async update(id: string, teamId: string | null, d: UpdateHabitInput): Promise<Habit | null> {
    const sets: string[] = [];
    const params: unknown[] = [id];
    for (const [key, value] of Object.entries(d)) {
      params.push(value);
      sets.push(`${COLUMNS[key as keyof UpdateHabitInput]} = $${params.length}`);
    }
    if (d.visibility === 'team') {
      params.push(teamId);
      sets.push(`team_id = $${params.length}`);
    }
    sets.push('updated_at = now()');
    const { rows } = await pool.query(`UPDATE habits SET ${sets.join(', ')} WHERE id = $1 RETURNING *`, params);
    return rows[0] ? map(rows[0]) : null;
  },

  async archive(id: string): Promise<void> {
    await pool.query('UPDATE habits SET is_archived = true, updated_at = now() WHERE id = $1', [id]);
  },
};
