import { pool } from '../../infrastructure/database/pool';

export interface Badge {
  id: string;
  code: string;
  name: string;
  description: string | null;
  ruleType: string;
  ruleThreshold: number;
}

export interface UserBadge extends Badge {
  challengeId: string | null;
  awardedAt: Date;
}

const mapBadge = (r: any): Badge => ({
  id: r.id,
  code: r.code,
  name: r.name,
  description: r.description,
  ruleType: r.rule_type,
  ruleThreshold: r.rule_threshold,
});

export const badgesRepository = {
  async list(): Promise<Badge[]> {
    const { rows } = await pool.query('SELECT * FROM badges ORDER BY rule_type, rule_threshold');
    return rows.map(mapBadge);
  },

  async findByCode(code: string): Promise<Badge | null> {
    const { rows } = await pool.query('SELECT * FROM badges WHERE code = $1', [code]);
    return rows[0] ? mapBadge(rows[0]) : null;
  },

  async listForUser(userId: string): Promise<UserBadge[]> {
    const { rows } = await pool.query(
      `SELECT b.*, ub.challenge_id, ub.awarded_at FROM user_badges ub
       JOIN badges b ON b.id = ub.badge_id
       WHERE ub.user_id = $1 ORDER BY ub.awarded_at DESC`,
      [userId],
    );
    return rows.map((r) => ({ ...mapBadge(r), challengeId: r.challenge_id, awardedAt: r.awarded_at }));
  },

  async award(userId: string, badgeId: string, challengeId: string | null): Promise<boolean> {
    const { rowCount } = await pool.query(
      `INSERT INTO user_badges (user_id, badge_id, challenge_id)
       VALUES ($1,$2,$3) ON CONFLICT DO NOTHING`,
      [userId, badgeId, challengeId],
    );
    return (rowCount ?? 0) > 0;
  },
};
