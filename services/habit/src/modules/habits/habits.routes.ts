import { Router } from 'express';
import { authenticate } from '../../common/middleware/authenticate';
import { validate } from '../../common/middleware/validate';
import { asyncHandler } from '../../common/utils/asyncHandler';
import { habitsController } from './habits.controller';
import {
  createHabitSchema,
  habitIdParamSchema,
  listHabitsQuerySchema,
  updateHabitSchema,
} from './habits.schema';

export const habitsRouter = Router();

habitsRouter.use(authenticate);
habitsRouter.post('/', validate(createHabitSchema), asyncHandler(habitsController.create));
habitsRouter.get('/', validate(listHabitsQuerySchema, 'query'), asyncHandler(habitsController.list));
habitsRouter.get('/:id', validate(habitIdParamSchema, 'params'), asyncHandler(habitsController.get));
habitsRouter.patch(
  '/:id',
  validate(habitIdParamSchema, 'params'),
  validate(updateHabitSchema),
  asyncHandler(habitsController.update),
);
habitsRouter.delete('/:id', validate(habitIdParamSchema, 'params'), asyncHandler(habitsController.archive));
