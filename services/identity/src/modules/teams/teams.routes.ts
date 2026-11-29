import { Router } from 'express';
import { authenticate } from '../../common/middleware/authenticate';
import { authorize } from '../../common/middleware/authorize';
import { validate } from '../../common/middleware/validate';
import { asyncHandler } from '../../common/utils/asyncHandler';
import { createTeamSchema } from './teams.schema';
import { teamsController } from './teams.controller';

export const teamsRouter = Router();

teamsRouter.use(authenticate, authorize('admin'));
teamsRouter.post('/', validate(createTeamSchema), asyncHandler(teamsController.create));
teamsRouter.get('/', asyncHandler(teamsController.list));
