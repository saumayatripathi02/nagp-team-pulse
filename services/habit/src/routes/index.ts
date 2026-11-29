import { Router } from 'express';
import { habitsRouter } from '../modules/habits/habits.routes';
import { healthRouter } from './health.routes';

export const router = Router();

router.use(healthRouter);
router.use('/habits', habitsRouter);
