import { badRequest, forbidden, notFound } from '../../common/errors/AppError';
import { AuthUser } from '../../common/types';
import { Habit, habitsRepository } from './habits.repository';
import { CreateHabitInput, ListHabitsQuery, UpdateHabitInput } from './habits.schema';

function canView(h: Habit, u: AuthUser) {
  return h.ownerId === u.id || (h.visibility === 'team' && h.teamId !== null && h.teamId === u.teamId);
}

export const habitsService = {
  async create(user: AuthUser, d: CreateHabitInput) {
    if (d.visibility === 'team' && !user.teamId) {
      throw badRequest('You must belong to a team to create a team-shared habit');
    }
    return habitsRepository.create(user.id, d.visibility === 'team' ? user.teamId : user.teamId, d);
  },

  list(user: AuthUser, q: ListHabitsQuery) {
    return habitsRepository.listVisible(user.id, user.teamId, q);
  },

  async get(user: AuthUser, id: string) {
    const habit = await habitsRepository.findById(id);
    // Same response for missing and hidden habits, so private habits can't be probed.
    if (!habit || !canView(habit, user)) throw notFound('Habit not found');
    return habit;
  },

  async update(user: AuthUser, id: string, d: UpdateHabitInput) {
    const habit = await this.get(user, id);
    if (habit.ownerId !== user.id) throw forbidden('Only the owner can modify this habit');
    if (d.visibility === 'team' && !user.teamId) {
      throw badRequest('You must belong to a team to share a habit');
    }
    return (await habitsRepository.update(id, user.teamId, d))!;
  },

  async archive(user: AuthUser, id: string) {
    const habit = await this.get(user, id);
    if (habit.ownerId !== user.id) throw forbidden('Only the owner can archive this habit');
    await habitsRepository.archive(id);
  },
};
