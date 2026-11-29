import { Router } from 'express';
import {
  internalNotificationsRouter,
  notificationsRouter,
} from '../modules/notifications/notifications.routes';
import { healthRouter } from './health.routes';

export const router = Router();

router.use(healthRouter);
router.use('/notifications', notificationsRouter);
router.use('/internal', internalNotificationsRouter);
