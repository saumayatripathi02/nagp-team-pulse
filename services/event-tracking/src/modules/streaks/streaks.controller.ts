import { Request, Response } from 'express';
import { notFound } from '../../common/errors/AppError';
import { streaksRepository } from './streaks.repository';

export const streaksController = {
  async list(req: Request, res: Response) {
    res.json(await streaksRepository.list(req.user!.id));
  },
  async get(req: Request, res: Response) {
    const streak = await streaksRepository.get(req.user!.id, req.params.habitId);
    if (!streak) throw notFound('No streak for this habit');
    res.json(streak);
  },
};
