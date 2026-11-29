import { Router } from 'express';
import { authenticate } from '../../common/middleware/authenticate';
import { requireInternalKey } from '../../common/middleware/internalAuth';
import { validate } from '../../common/middleware/validate';
import { asyncHandler } from '../../common/utils/asyncHandler';
import { notificationsController } from './notifications.controller';
import {
  createNotificationSchema,
  listNotificationsQuerySchema,
  notificationIdParamSchema,
  updatePreferencesSchema,
} from './notifications.schema';

export const notificationsRouter = Router();
notificationsRouter.use(authenticate);
notificationsRouter.get('/', validate(listNotificationsQuerySchema, 'query'), asyncHandler(notificationsController.list));
notificationsRouter.post('/read-all', asyncHandler(notificationsController.markAllRead));
notificationsRouter.get('/preferences', asyncHandler(notificationsController.getPreferences));
notificationsRouter.patch(
  '/preferences',
  validate(updatePreferencesSchema),
  asyncHandler(notificationsController.updatePreferences),
);
notificationsRouter.patch(
  '/:id/read',
  validate(notificationIdParamSchema, 'params'),
  asyncHandler(notificationsController.markRead),
);

export const internalNotificationsRouter = Router();
internalNotificationsRouter.use(requireInternalKey);
internalNotificationsRouter.post(
  '/notifications',
  validate(createNotificationSchema),
  asyncHandler(notificationsController.send),
);
