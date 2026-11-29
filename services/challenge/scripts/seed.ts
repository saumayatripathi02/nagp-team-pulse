import 'dotenv/config';
import { Pool } from 'pg';

const BADGES = [
  ['STREAK_7', '7-Day Streak', 'Completed a habit 7 days in a row', 'streak_days', 7],
  ['STREAK_30', '30-Day Streak', 'Completed a habit 30 days in a row', 'streak_days', 30],
  ['TOTAL_10K', '10K Club', 'Logged 10,000 total activity value', 'total_value', 10000],
  ['CHALLENGE_FINISHER', 'Challenge Finisher', 'Completed a challenge', 'challenge_completed', 1],
] as const;

async function main() {
  const pool = new Pool({ connectionString: process.env.DATABASE_URL });
  for (const [code, name, description, ruleType, threshold] of BADGES) {
    await pool.query(
      `INSERT INTO badges (code, name, description, rule_type, rule_threshold)
       VALUES ($1,$2,$3,$4,$5) ON CONFLICT (code) DO NOTHING`,
      [code, name, description, ruleType, threshold],
    );
  }
  console.log(`Seeded ${BADGES.length} badges.`);
  await pool.end();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
