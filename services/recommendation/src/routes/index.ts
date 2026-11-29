import { Router } from 'express';
import { recommendationsRouter } from '../modules/recommendations/recommendations.routes';
import { healthRouter } from './health.routes';

export const router = Router();

router.use(healthRouter);
router.use('/recommendations', recommendationsRouter);
