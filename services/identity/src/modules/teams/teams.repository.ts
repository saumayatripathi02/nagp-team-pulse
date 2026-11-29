import { pool } from '../../infrastructure/database/pool';

export interface Team {
  id: string;
  name: string;
  createdAt: Date;
}

const map = (r: any): Team => ({ id: r.id, name: r.name, createdAt: r.created_at });

export const teamsRepository = {
  async create(name: string): Promise<Team> {
    const { rows } = await pool.query('INSERT INTO teams (name) VALUES ($1) RETURNING *', [name]);
    return map(rows[0]);
  },
  async findById(id: string): Promise<Team | null> {
    const { rows } = await pool.query('SELECT * FROM teams WHERE id = $1', [id]);
    return rows[0] ? map(rows[0]) : null;
  },
  async list(): Promise<Team[]> {
    const { rows } = await pool.query('SELECT * FROM teams ORDER BY name');
    return rows.map(map);
  },
};
