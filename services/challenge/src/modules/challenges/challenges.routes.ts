import { Router } from 'express';
import { authenticate } from '../../common/middleware/authenticate';
import { authorize } from '../../common/middleware/authorize';
import { requireInternalKey } from '../../common/middleware/internalAuth';
import { validate } from '../../common/middleware/validate';
import { asyncHandler } from '../../common/utils/asyncHandler';
import { challengesController } from './challenges.controller';
import {
  addScoreSchema,
  challengeIdParamSchema,
  createChallengeSchema,
  listChallengesQuerySchema,
  updateChallengeSchema,
} from './challenges.schema';

const idParam = validate(challengeIdParamSchema, 'params');

export const challengesRouter = Router();
challengesRouter.use(authenticate);
challengesRouter.post(
  '/',
  authorize('manager', 'admin'),
  validate(createChallengeSchema),
  asyncHandler(challengesController.create),
);
challengesRouter.get('/', validate(listChallengesQuerySchema, 'query'), asyncHandler(challengesController.list));
challengesRouter.get('/:id', idParam, asyncHandler(challengesController.get));
challengesRouter.patch(
  '/:id',
  authorize('manager', 'admin'),
  idParam,
  validate(updateChallengeSchema),
  asyncHandler(challengesController.update),
);
challengesRouter.post('/:id/join', idParam, asyncHandler(challengesController.join));
challengesRouter.delete('/:id/join', idParam, asyncHandler(challengesController.leave));
challengesRouter.get('/:id/leaderboard', idParam, asyncHandler(challengesController.leaderboard));

export const internalChallengesRouter = Router();
internalChallengesRouter.use(requireInternalKey);
internalChallengesRouter.post(
  '/challenges/:id/scores',
  idParam,
  validate(addScoreSchema),
  asyncHandler(challengesController.addScore),
);
