import { Request, Response } from 'express';
import { eventsService } from './events.service';

export const eventsController = {
  async create(req: Request, res: Response) {
    const { duplicate, body } = await eventsService.log(req.user!, req.body);
    res.status(duplicate ? 200 : 201).json(body);
  },
  async list(req: Request, res: Response) {
    res.json(await eventsService.list(req.user!, req.query as any));
  },
  async remove(req: Request, res: Response) {
    await eventsService.remove(req.user!, req.params.id);
    res.status(204).end();
  },
};
