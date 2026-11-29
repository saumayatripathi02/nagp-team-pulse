import { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '../../config';
import { unauthorized } from '../errors/AppError';

export interface AuthUser {
  id: string;
  role: 'employee' | 'manager' | 'admin';
  teamId: string | null;
  name?: string;
}

declare global {
  namespace Express {
    interface Request {
      user?: AuthUser;
      rawToken?: string;
    }
  }
}

export function authenticate(req: Request, _res: Response, next: NextFunction) {
  const header = req.headers.authorization;
  if (!header?.startsWith('Bearer ')) return next(unauthorized('Missing bearer token'));
  const token = header.slice(7);
  try {
    const payload = jwt.verify(token, env.JWT_SECRET) as {
      sub: string;
      role: AuthUser['role'];
      teamId?: string | null;
      name?: string;
    };
    req.user = { id: payload.sub, role: payload.role, teamId: payload.teamId ?? null, name: payload.name };
    req.rawToken = token;
    next();
  } catch {
    next(unauthorized('Invalid or expired token'));
  }
}
