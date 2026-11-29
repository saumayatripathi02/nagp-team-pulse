import { Pool, types } from 'pg';
import { env } from '../../config';

// Return DATE columns as plain 'YYYY-MM-DD' strings (no timezone shifts).
types.setTypeParser(1082, (v) => v);

export const pool = new Pool({ connectionString: env.DATABASE_URL });
