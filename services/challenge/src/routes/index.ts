import { Router } from 'express';
import { badgesRouter, internalBadgesRouter } from '../modules/badges/badges.routes';
import { challengesRouter, internalChallengesRouter } from '../modules/challenges/challenges.routes';
import { healthRouter } from './health.routes';

export const router = Router();

router.use(healthRouter);
router.use('/challenges', challengesRouter);
router.use(badgesRouter);
router.use('/internal', internalChallengesRouter);
router.use('/internal', internalBadgesRouter);
