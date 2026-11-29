import { app } from './app';
import { env } from './config';
import { logger } from './infrastructure/logger';

const server = app.listen(env.PORT, () => {
  logger.info(`Recommendation service listening on port ${env.PORT}`);
});

const shutdown = () => {
  server.close(() => process.exit(0));
};

process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);
