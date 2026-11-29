import 'dotenv/config';
import path from 'node:path';
import runner from 'node-pg-migrate';

async function main() {
  const direction = process.argv[2] === 'down' ? 'down' : 'up';
  await runner({
    databaseUrl: process.env.DATABASE_URL as string,
    dir: path.join(__dirname, '..', 'migrations'),
    direction,
    count: direction === 'down' ? 1 : Infinity,
    migrationsTable: 'pgmigrations',
    log: (msg) => console.log(msg),
  });
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
