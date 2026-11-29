import { Router } from 'express';
import { eventsRouter } from '../modules/events/events.routes';
import { streaksRouter } from '../modules/streaks/streaks.routes';
import { healthRouter } from './health.routes';

export const router = Router();

router.use(healthRouter);
router.use('/events', eventsRouter);
router.use('/streaks', streaksRouter);
