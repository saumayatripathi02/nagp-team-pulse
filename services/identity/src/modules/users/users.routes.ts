import { Router } from 'express';
import { authenticate } from '../../common/middleware/authenticate';
import { authorize } from '../../common/middleware/authorize';
import { validate } from '../../common/middleware/validate';
import { asyncHandler } from '../../common/utils/asyncHandler';
import { updateRoleSchema, userIdParamSchema } from './users.schema';
import { usersController } from './users.controller';

export const usersRouter = Router();

usersRouter.use(authenticate);
usersRouter.get('/me', asyncHandler(usersController.me));
usersRouter.get('/', authorize('admin'), asyncHandler(usersController.list));
usersRouter.patch(
  '/:id/role',
  authorize('admin'),
  validate(userIdParamSchema, 'params'),
  validate(updateRoleSchema),
  asyncHandler(usersController.updateRole),
);
