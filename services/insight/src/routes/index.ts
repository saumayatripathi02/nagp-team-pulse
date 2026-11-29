import { Router } from 'express';
import { insightsRouter, internalInsightsRouter } from '../modules/insights/insights.routes';
import { healthRouter } from './health.routes';

export const router = Router();

router.use(healthRouter);
router.use('/insights', insightsRouter);
router.use('/internal', internalInsightsRouter);
