import { Router } from 'express';
import { pool } from '../infrastructure/database/pool';

export const healthRouter = Router();

healthRouter.get('/health', async (_req, res) => {
  try {
    await pool.query('SELECT 1');
    res.json({ status: 'ok', service: 'notification' });
  } catch {
    res.status(503).json({ status: 'degraded', service: 'notification' });
  }
});
