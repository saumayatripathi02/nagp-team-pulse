import { Request, Response } from 'express';
import { badgesService } from './badges.service';

export const badgesController = {
  async list(_req: Request, res: Response) {
    res.json(await badgesService.list());
  },
  async mine(req: Request, res: Response) {
    res.json(await badgesService.listForUser(req.user!.id));
  },
  async award(req: Request, res: Response) {
    const { userId, badgeCode, challengeId } = req.body;
    res.json(await badgesService.award(userId, badgeCode, challengeId));
  },
};
