import { Router } from 'express';
import { z } from 'zod';
import { authenticate } from '../../common/middleware/authenticate';
import { validate } from '../../common/middleware/validate';
import { asyncHandler } from '../../common/utils/asyncHandler';
import { streaksController } from './streaks.controller';

export const habitIdParamSchema = z.object({ habitId: z.string().uuid() });

export const streaksRouter = Router();
streaksRouter.use(authenticate);
streaksRouter.get('/', asyncHandler(streaksController.list));
streaksRouter.get('/:habitId', validate(habitIdParamSchema, 'params'), asyncHandler(streaksController.get));
