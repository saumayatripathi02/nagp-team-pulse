import { Router } from 'express';
import { authenticate } from '../../common/middleware/authenticate';
import { requireInternalKey } from '../../common/middleware/internalAuth';
import { validate } from '../../common/middleware/validate';
import { asyncHandler } from '../../common/utils/asyncHandler';
import { badgesController } from './badges.controller';
import { awardBadgeSchema } from './badges.schema';

// Mounted at the service root: /badges and /users/me/badges
export const badgesRouter = Router();
badgesRouter.get('/badges', authenticate, asyncHandler(badgesController.list));
badgesRouter.get('/users/me/badges', authenticate, asyncHandler(badgesController.mine));

export const internalBadgesRouter = Router();
internalBadgesRouter.use(requireInternalKey);
internalBadgesRouter.post('/badges/award', validate(awardBadgeSchema), asyncHandler(badgesController.award));
