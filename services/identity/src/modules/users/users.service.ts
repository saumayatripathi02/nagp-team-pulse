import { notFound } from '../../common/errors/AppError';
import { Role } from '../../common/types';
import { User, usersRepository } from './users.repository';

export const toPublicUser = ({ passwordHash, ...rest }: User) => rest;

export const usersService = {
  async getById(id: string) {
    const user = await usersRepository.findById(id);
    if (!user) throw notFound('User not found');
    return toPublicUser(user);
  },
  async list() {
    return (await usersRepository.list()).map(toPublicUser);
  },
  async updateRole(id: string, role: Role) {
    const user = await usersRepository.updateRole(id, role);
    if (!user) throw notFound('User not found');
    return toPublicUser(user);
  },
};
