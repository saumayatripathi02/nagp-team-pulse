import { Router } from 'express';
import { authenticate } from '../../common/middleware/authenticate';
import { authorize } from '../../common/middleware/authorize';
import { requireInternalKey } from '../../common/middleware/internalAuth';
import { validate } from '../../common/middleware/validate';
import { asyncHandler } from '../../common/utils/asyncHandler';
import { insightsController } from './insights.controller';
import { ingestEventSchema, insightQuerySchema, teamInsightQuerySchema } from './insights.schema';

export const insightsRouter = Router();
insightsRouter.use(authenticate);
insightsRouter.get('/me', validate(insightQuerySchema, 'query'), asyncHandler(insightsController.personal));
insightsRouter.get(
  '/team',
  authorize('manager', 'admin'),
  validate(teamInsightQuerySchema, 'query'),
  asyncHandler(insightsController.team),
);
insightsRouter.get(
  '/org',
  authorize('admin'),
  validate(insightQuerySchema, 'query'),
  asyncHandler(insightsController.org),
);

export const internalInsightsRouter = Router();
internalInsightsRouter.use(requireInternalKey);
internalInsightsRouter.post('/insights/ingest', validate(ingestEventSchema), asyncHandler(insightsController.ingest));
