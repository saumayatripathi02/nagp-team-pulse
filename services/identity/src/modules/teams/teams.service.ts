import { conflict } from '../../common/errors/AppError';
import { teamsRepository } from './teams.repository';

export const teamsService = {
  async create(name: string) {
    try {
      return await teamsRepository.create(name);
    } catch (e: any) {
      if (e.code === '23505') throw conflict('Team name already exists');
      throw e;
    }
  },
  list: () => teamsRepository.list(),
};
