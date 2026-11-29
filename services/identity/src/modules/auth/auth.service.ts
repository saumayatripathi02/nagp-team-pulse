import { conflict, unauthorized } from '../../common/errors/AppError';
import { signToken } from '../../common/utils/jwt';
import { hashPassword, verifyPassword } from '../../common/utils/password';
import { usersRepository } from '../users/users.repository';
import { toPublicUser } from '../users/users.service';

const issue = (u: { id: string; role: any; teamId: string | null; fullName: string }) =>
  signToken({ id: u.id, role: u.role, teamId: u.teamId, name: u.fullName });

export const authService = {
  async register(d: { email: string; password: string; fullName: string; teamId?: string }) {
    if (await usersRepository.findByEmail(d.email)) throw conflict('Email already registered');
    const user = await usersRepository.create({
      email: d.email,
      passwordHash: await hashPassword(d.password),
      fullName: d.fullName,
      teamId: d.teamId,
    });
    return { token: issue(user), user: toPublicUser(user) };
  },

  async login(email: string, password: string) {
    const user = await usersRepository.findByEmail(email);
    if (!user || !user.isActive || !(await verifyPassword(password, user.passwordHash))) {
      throw unauthorized('Invalid email or password');
    }
    return { token: issue(user), user: toPublicUser(user) };
  },
};
