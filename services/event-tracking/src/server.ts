import { app } from './app';
import { env } from './config';
import { pool } from './infrastructure/database/pool';
import { logger } from './infrastructure/logger';
import { startPublishRetryJob } from './jobs/publishRetry';

const stopRetryJob = startPublishRetryJob();

const server = app.listen(env.PORT, () => {
  logger.info(`Event tracking service listening on port ${env.PORT}`);
});

const shutdown = () => {
  stopRetryJob();
  server.close(async () => {
    await pool.end();
    process.exit(0);
  });
};

process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);
