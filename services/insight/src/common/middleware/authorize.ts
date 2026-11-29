import { NextFunction, Request, Response } from 'express';
import { forbidden, unauthorized } from '../errors/AppError';
import { Role } from '../types';

export const authorize =
  (...roles: Role[]) =>
  (req: Request, _res: Response, next: NextFunction) => {
    if (!req.user) return next(unauthorized());
    if (!roles.includes(req.user.role)) return next(forbidden('Insufficient role'));
    next();
  };
