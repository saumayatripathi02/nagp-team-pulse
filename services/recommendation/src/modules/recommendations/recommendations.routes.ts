import { Router } from 'express';
import { z } from 'zod';
import { authenticate } from '../../common/middleware/authenticate';
import { recommendationsService } from './recommendations.service';

const querySchema = z.object({
  tzOffset: z.coerce.number().int().min(-840).max(840).default(0),
});

export const recommendationsRouter = Router();

recommendationsRouter.get('/me', authenticate, async (req, res, next) => {
  try {
    const parsed = querySchema.safeParse(req.query);
    const tzOffset = parsed.success ? parsed.data.tzOffset : 0;
    const report = await recommendationsService.forUser(req.rawToken!, tzOffset);
    res.json(report);
  } catch (err) {
    next(err);
  }
});
