import { Request, Response } from 'express';
import { notificationsService } from './notifications.service';

export const notificationsController = {
  async list(req: Request, res: Response) {
    res.json(await notificationsService.list(req.user!.id, req.query as any));
  },
  async markRead(req: Request, res: Response) {
    res.json(await notificationsService.markRead(req.user!.id, req.params.id));
  },
  async markAllRead(req: Request, res: Response) {
    res.json(await notificationsService.markAllRead(req.user!.id));
  },
  async getPreferences(req: Request, res: Response) {
    res.json(await notificationsService.getPreferences(req.user!.id));
  },
  async updatePreferences(req: Request, res: Response) {
    res.json(await notificationsService.updatePreferences(req.user!.id, req.body));
  },
  async send(req: Request, res: Response) {
    const result = await notificationsService.send(req.body);
    res.status(result.delivered ? 201 : 200).json(result);
  },
};
