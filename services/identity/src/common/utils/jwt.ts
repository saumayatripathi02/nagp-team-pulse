import jwt, { SignOptions } from 'jsonwebtoken';
import { env } from '../../config';
import { AuthUser, Role } from '../types';

export function signToken(user: AuthUser): string {
  return jwt.sign({ role: user.role, teamId: user.teamId, name: user.name }, env.JWT_SECRET, {
    subject: user.id,
    expiresIn: env.JWT_EXPIRES_IN as SignOptions['expiresIn'],
  });
}

export function verifyToken(token: string): AuthUser {
  const p = jwt.verify(token, env.JWT_SECRET) as jwt.JwtPayload;
  return {
    id: p.sub as string,
    role: p.role as Role,
    teamId: (p.teamId as string) ?? null,
    name: (p.name as string) ?? '',
  };
}
