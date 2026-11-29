import { DescribeTableCommand } from '@aws-sdk/client-dynamodb';
import { Router } from 'express';
import { env } from '../config';
import { dynamoClient } from '../infrastructure/dynamodb/client';

export const healthRouter = Router();

healthRouter.get('/health', async (_req, res) => {
  try {
    await dynamoClient.send(new DescribeTableCommand({ TableName: env.DYNAMODB_TABLE_ANALYTICS }));
    res.json({ status: 'ok', service: 'insight' });
  } catch {
    res.status(503).json({ status: 'degraded', service: 'insight' });
  }
});
