import { app } from './app';
import { env } from './config';
import { dynamoClient } from './infrastructure/dynamodb/client';
import { logger } from './infrastructure/logger';

const server = app.listen(env.PORT, () => {
  logger.info(`Insight service listening on port ${env.PORT}`);
});

const shutdown = () => {
  server.close(() => {
    dynamoClient.destroy();
    process.exit(0);
  });
};

process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);
