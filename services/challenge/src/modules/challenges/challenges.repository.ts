import { pool } from '../../infrastructure/database/pool';
import { CreateChallengeInput, ListChallengesQuery, UpdateChallengeInput } from './challenges.schema';

export interface Challenge {
  id: string;
  title: string;
  description: string | null;
  activityType: string;
  metric: string;
  targetValue: number | null;
  scope: 'company' | 'team';
  teamId: string | null;
  startDate: string;
  endDate: string;
  status: 'upcoming' | 'active' | 'completed' | 'cancelled';
  createdBy: string;
  participantCount: number;
  joined: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface LeaderboardEntry {
  rank: number;
  userId: string;
  displayName: string;
  teamId: string | null;
  score: number;
}

// Status is derived from dates; only cancellation is stored. $1 = current user id.
const BASE = `
  SELECT c.*,
    CASE WHEN c.is_cancelled THEN 'cancelled'
         WHEN CURRENT_DATE < c.start_date THEN 'upcoming'
         WHEN CURRENT_DATE > c.end_date THEN 'completed'
         ELSE 'active' END AS status,
    (SELECT count(*) FROM participants p WHERE p.challenge_id = c.id)::int AS participant_count,
    EXISTS (SELECT 1 FROM participants p WHERE p.challenge_id = c.id AND p.user_id = $1) AS joined
  FROM challenges c`;

const map = (r: any): Challenge => ({
  id: r.id,
  title: r.title,
  description: r.description,
  activityType: r.activity_type,
  metric: r.metric,
  targetValue: r.target_value === null ? null : Number(r.target_value),
  scope: r.scope,
  teamId: r.team_id,
  startDate: r.start_date,
  endDate: r.end_date,
  status: r.status,
  createdBy: r.created_by,
  participantCount: r.participant_count,
  joined: r.joined,
  createdAt: r.created_at,
  updatedAt: r.updated_at,
});

const UPDATE_COLUMNS: Record<keyof UpdateChallengeInput, string> = {
  title: 'title',
  description: 'description',
  targetValue: 'target_value',
  startDate: 'start_date',
  endDate: 'end_date',
  cancelled: 'is_cancelled',
};

export const challengesRepository = {
  async create(createdBy: string, teamId: string | null, d: CreateChallengeInput): Promise<string> {
    const { rows } = await pool.query(
      `INSERT INTO challenges
        (title, description, activity_type, metric, target_value, scope, team_id, start_date, end_date, created_by)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10) RETURNING id`,
      [
        d.title,
        d.description ?? null,
        d.activityType,
        d.metric,
        d.targetValue ?? null,
        d.scope,
        d.scope === 'team' ? teamId : null,
        d.startDate,
        d.endDate,
        createdBy,
      ],
    );
    return rows[0].id;
  },

  async findById(id: string, userId: string): Promise<Challenge | null> {
    const { rows } = await pool.query(`SELECT * FROM (${BASE}) t WHERE id = $2`, [userId, id]);
    return rows[0] ? map(rows[0]) : null;
  },

  async list(userId: string, teamId: string | null, isAdmin: boolean, q: ListChallengesQuery): Promise<Challenge[]> {
    const params: unknown[] = [userId, teamId, isAdmin];
    let sql = `SELECT * FROM (${BASE}) t WHERE ($3 OR scope = 'company' OR team_id = $2)`;
    if (q.status) {
      params.push(q.status);
      sql += ` AND status = $${params.length}`;
    }
    if (q.activityType) {
      params.push(q.activityType);
      sql += ` AND activity_type = $${params.length}`;
    }
    if (q.from) {
      params.push(q.from);
      sql += ` AND end_date >= $${params.length}`;
    }
    if (q.to) {
      params.push(q.to);
      sql += ` AND start_date <= $${params.length}`;
    }
    sql += ' ORDER BY start_date DESC, created_at DESC';
    const { rows } = await pool.query(sql, params);
    return rows.map(map);
  },

  async update(id: string, d: UpdateChallengeInput): Promise<void> {
    const sets: string[] = [];
    const params: unknown[] = [id];
    for (const [key, value] of Object.entries(d)) {
      params.push(value);
      sets.push(`${UPDATE_COLUMNS[key as keyof UpdateChallengeInput]} = $${params.length}`);
    }
    sets.push('updated_at = now()');
    await pool.query(`UPDATE challenges SET ${sets.join(', ')} WHERE id = $1`, params);
  },

  async join(challengeId: string, userId: string, teamId: string | null, displayName: string): Promise<boolean> {
    const { rowCount } = await pool.query(
      `INSERT INTO participants (challenge_id, user_id, team_id, display_name)
       VALUES ($1,$2,$3,$4) ON CONFLICT DO NOTHING`,
      [challengeId, userId, teamId, displayName],
    );
    return (rowCount ?? 0) > 0;
  },

  async leave(challengeId: string, userId: string): Promise<boolean> {
    const { rowCount } = await pool.query('DELETE FROM participants WHERE challenge_id = $1 AND user_id = $2', [
      challengeId,
      userId,
    ]);
    return (rowCount ?? 0) > 0;
  },

  async leaderboard(challengeId: string): Promise<LeaderboardEntry[]> {
    const { rows } = await pool.query(
      `SELECT RANK() OVER (ORDER BY score DESC)::int AS rank, user_id, display_name, team_id, score
       FROM participants WHERE challenge_id = $1 ORDER BY score DESC, joined_at`,
      [challengeId],
    );
    return rows.map((r) => ({
      rank: r.rank,
      userId: r.user_id,
      displayName: r.display_name,
      teamId: r.team_id,
      score: Number(r.score),
    }));
  },

  async addScore(challengeId: string, userId: string, delta: number): Promise<number | null> {
    const { rows } = await pool.query(
      `UPDATE participants SET score = score + $3
       WHERE challenge_id = $1 AND user_id = $2 RETURNING score`,
      [challengeId, userId, delta],
    );
    return rows[0] ? Number(rows[0].score) : null;
  },
};
