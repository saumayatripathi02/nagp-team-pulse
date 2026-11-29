import { Request, Response } from 'express';
import { teamsService } from './teams.service';

export const teamsController = {
  async create(req: Request, res: Response) {
    res.status(201).json(await teamsService.create(req.body.name));
  },
  async list(_req: Request, res: Response) {
    res.json(await teamsService.list());
  },
};
