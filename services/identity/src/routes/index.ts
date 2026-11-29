import { Router } from 'express';
import { authRouter } from '../modules/auth/auth.routes';
import { teamsRouter } from '../modules/teams/teams.routes';
import { usersRouter } from '../modules/users/users.routes';
import { healthRouter } from './health.routes';

export const router = Router();

router.use(healthRouter);
router.use('/auth', authRouter);
router.use('/users', usersRouter);
router.use('/teams', teamsRouter);
