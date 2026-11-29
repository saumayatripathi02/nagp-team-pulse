import { Request, Response } from 'express';
import { habitsService } from './habits.service';

export const habitsController = {
  async create(req: Request, res: Response) {
    res.status(201).json(await habitsService.create(req.user!, req.body));
  },
  async list(req: Request, res: Response) {
    res.json(await habitsService.list(req.user!, req.query as any));
  },
  async get(req: Request, res: Response) {
    res.json(await habitsService.get(req.user!, req.params.id));
  },
  async update(req: Request, res: Response) {
    res.json(await habitsService.update(req.user!, req.params.id, req.body));
  },
  async archive(req: Request, res: Response) {
    await habitsService.archive(req.user!, req.params.id);
    res.status(204).end();
  },
};
