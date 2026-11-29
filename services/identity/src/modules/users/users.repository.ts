import { pool } from '../../infrastructure/database/pool';
import { Role } from '../../common/types';

export interface User {
  id: string;
  email: string;
  passwordHash: string;
  fullName: string;
  role: Role;
  teamId: string | null;
  isActive: boolean;
  createdAt: Date;
}

const map = (r: any): User => ({
  id: r.id,
  email: r.email,
  passwordHash: r.password_hash,
  fullName: r.full_name,
  role: r.role,
  teamId: r.team_id,
  isActive: r.is_active,
  createdAt: r.created_at,
});

export const usersRepository = {
  async create(d: { email: string; passwordHash: string; fullName: string; teamId?: string | null }) {
    const { rows } = await pool.query(
      `INSERT INTO users (email, password_hash, full_name, team_id)
       VALUES ($1, $2, $3, $4) RETURNING *`,
      [d.email, d.passwordHash, d.fullName, d.teamId ?? null],
    );
    return map(rows[0]);
  },
  async findByEmail(email: string): Promise<User | null> {
    const { rows } = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
    return rows[0] ? map(rows[0]) : null;
  },
  async findById(id: string): Promise<User | null> {
    const { rows } = await pool.query('SELECT * FROM users WHERE id = $1', [id]);
    return rows[0] ? map(rows[0]) : null;
  },
  async list(): Promise<User[]> {
    const { rows } = await pool.query('SELECT * FROM users ORDER BY created_at DESC');
    return rows.map(map);
  },
  async updateRole(id: string, role: Role): Promise<User | null> {
    const { rows } = await pool.query('UPDATE users SET role = $2 WHERE id = $1 RETURNING *', [id, role]);
    return rows[0] ? map(rows[0]) : null;
  },
};
