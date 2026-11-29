import { app } from './app';
import { env } from './config';
import { pool } from './infrastructure/database/pool';
import { logger } from './infrastructure/logger';

const server = app.listen(env.PORT, () => {
  logger.info(`Notification service listening on port ${env.PORT}`);
});

const shutdown = () => {
  server.close(async () => {
    await pool.end();
    process.exit(0);
  });
};

process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);
