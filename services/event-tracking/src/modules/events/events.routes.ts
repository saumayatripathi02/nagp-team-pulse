import { Router } from 'express';
import { authenticate } from '../../common/middleware/authenticate';
import { validate } from '../../common/middleware/validate';
import { asyncHandler } from '../../common/utils/asyncHandler';
import { eventsController } from './events.controller';
import { createEventSchema, eventIdParamSchema, listEventsQuerySchema } from './events.schema';

export const eventsRouter = Router();

eventsRouter.use(authenticate);
eventsRouter.post('/', validate(createEventSchema), asyncHandler(eventsController.create));
eventsRouter.get('/', validate(listEventsQuerySchema, 'query'), asyncHandler(eventsController.list));
eventsRouter.delete('/:id', validate(eventIdParamSchema, 'params'), asyncHandler(eventsController.remove));
