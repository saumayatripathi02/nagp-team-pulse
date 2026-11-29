import { Request, Response } from 'express';
import { usersService } from './users.service';

export const usersController = {
  async me(req: Request, res: Response) {
    res.json(await usersService.getById(req.user!.id));
  },
  async list(_req: Request, res: Response) {
    res.json(await usersService.list());
  },
  async updateRole(req: Request, res: Response) {
    res.json(await usersService.updateRole(req.params.id, req.body.role));
  },
};
