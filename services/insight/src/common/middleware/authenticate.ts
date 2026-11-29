import { NextFunction, Request, Response } from 'express';
import { unauthorized } from '../errors/AppError';
import { verifyToken } from '../utils/jwt';

export function authenticate(req: Request, _res: Response, next: NextFunction) {
  const header = req.headers.authorization;
  if (!header?.startsWith('Bearer ')) return next(unauthorized('Missing bearer token'));
  try {
    req.user = verifyToken(header.slice(7));
    next();
  } catch {
    next(unauthorized('Invalid or expired token'));
  }
}
