import { Request, Response } from 'express';
import { challengesService } from './challenges.service';

export const challengesController = {
  async create(req: Request, res: Response) {
    res.status(201).json(await challengesService.create(req.user!, req.body));
  },
  async list(req: Request, res: Response) {
    res.json(await challengesService.list(req.user!, req.query as any));
  },
  async get(req: Request, res: Response) {
    res.json(await challengesService.get(req.user!, req.params.id));
  },
  async update(req: Request, res: Response) {
    res.json(await challengesService.update(req.user!, req.params.id, req.body));
  },
  async join(req: Request, res: Response) {
    res.status(201).json(await challengesService.join(req.user!, req.params.id));
  },
  async leave(req: Request, res: Response) {
    await challengesService.leave(req.user!, req.params.id);
    res.status(204).end();
  },
  async leaderboard(req: Request, res: Response) {
    res.json(await challengesService.leaderboard(req.user!, req.params.id));
  },
  async addScore(req: Request, res: Response) {
    res.json(await challengesService.addScore(req.params.id, req.body.userId, req.body.delta));
  },
};
