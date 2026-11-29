import crypto from 'node:crypto';
import { NextFunction, Request, Response } from 'express';
import { env } from '../../config';
import { unauthorized } from '../errors/AppError';

// Protects service-to-service endpoints (Lambda, Event Tracking).
export function requireInternalKey(req: Request, _res: Response, next: NextFunction) {
  const provided = Buffer.from(String(req.headers['x-internal-api-key'] ?? ''));
  const expected = Buffer.from(env.INTERNAL_API_KEY);
  if (provided.length !== expected.length || !crypto.timingSafeEqual(provided, expected)) {
    return next(unauthorized('Invalid internal API key'));
  }
  next();
}
