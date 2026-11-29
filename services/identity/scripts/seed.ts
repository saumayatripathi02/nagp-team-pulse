import 'dotenv/config';
import bcrypt from 'bcryptjs';
import { Pool } from 'pg';

const PASSWORD = 'Password123!';

async function main() {
  const pool = new Pool({ connectionString: process.env.DATABASE_URL });
  const hash = await bcrypt.hash(PASSWORD, 10);

  const team = await pool.query(
    `INSERT INTO teams (name) VALUES ('Default Team')
     ON CONFLICT (name) DO UPDATE SET name = EXCLUDED.name RETURNING id`,
  );
  const teamId = team.rows[0].id;

  const users = [
    ['admin@teampulse.dev', 'Admin User', 'admin'],
    ['manager@teampulse.dev', 'Manager User', 'manager'],
    ['employee@teampulse.dev', 'Employee User', 'employee'],
  ];

  for (const [email, name, role] of users) {
    await pool.query(
      `INSERT INTO users (email, password_hash, full_name, role, team_id)
       VALUES ($1, $2, $3, $4, $5)
       ON CONFLICT (email) DO NOTHING`,
      [email, hash, name, role, teamId],
    );
  }

  console.log(`Seeded. Dev password for all users: ${PASSWORD}`);
  await pool.end();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
