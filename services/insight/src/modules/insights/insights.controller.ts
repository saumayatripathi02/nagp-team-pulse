import { Request, Response } from 'express';
import { insightsService } from './insights.service';

export const insightsController = {
  async personal(req: Request, res: Response) {
    res.json(await insightsService.personal(req.user!, req.query as any));
  },
  async team(req: Request, res: Response) {
    res.json(await insightsService.team(req.user!, req.query as any));
  },
  async org(req: Request, res: Response) {
    res.json(await insightsService.org(req.query as any));
  },
  async ingest(req: Request, res: Response) {
    res.status(202).json(await insightsService.ingest(req.body));
  },
};
